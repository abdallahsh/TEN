import { analyzeJobWithAI } from './analyzer.js';
import matcher from './matcher.js';
import { cache } from '../../utils/redis.cache.js';
import feedService from '../../services/feed.service.js';
import { updateSkillsList } from './utils/skillsManager.js';
import logger from '../../utils/logger.js';

export class JobProcessor {
    constructor() {
        this.CACHE_TTL = 1800; // 30 minutes
        this.BATCH_SIZE = 5;
        this.BATCH_DELAY_MS = 30000; // 1 second delay between batches
        this.processedJobs = new Set();
    }

    async processScrapedJobs() {
        try {
            logger.debug('Checking for new jobs...');
            const keys = await cache.keys('genie:scraped:uid:*');
            
            if (!keys?.length) {
                logger.debug('No scraped jobs to process');
                //delay for a while before checking again
                await new Promise(r => setTimeout(r, this.BATCH_DELAY_MS));
                return;
            }

            logger.info(`Found ${keys.length} scraped jobs to process`);
            
            // Process in batches
            for (let i = 0; i < keys.length; i += this.BATCH_SIZE) {
                const batch = keys.slice(i, i + this.BATCH_SIZE);
                
                // First, fetch and validate all jobs in the batch
                const validJobs = [];
                for (const key of batch) {
                    try {
                        logger.debug(`Fetching job data for key: ${key}`);
                        const rawData = await cache.get(key);
                        
                        if (!rawData) {
                            logger.warn(`No data found for key: ${key}`);
                            continue;
                        }

                        const job = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
                        
                        if (!this.validateJobData(job)) {
                            logger.error(`Invalid job data structure for key: ${key}`);
                            continue;
                        }

                        logger.debug(`Successfully retrieved job: ${job.title || job.jobId}`);
                        validJobs.push({ key, job });
                    } catch (err) {
                        logger.error(`Failed to process key ${key}:`, err);
                    }
                }

                if (validJobs.length > 0) {
                    logger.info(`Processing batch of ${validJobs.length} jobs`);
                    
                    // Process all valid jobs in parallel
                    const results = await Promise.allSettled(
                        validJobs.map(({ key, job }) => this.processJob(key, job))
                    );

                    // Log results
                    const succeeded = results.filter(r => r.status === 'fulfilled' && r.value === true).length;
                    logger.info(`Successfully processed ${succeeded}/${validJobs.length} jobs in batch`);
                }

                // Delay between batches to prevent system overload
                logger.debug(`Waiting ${this.BATCH_DELAY_MS}ms before processing next batch...`);
                await new Promise(r => setTimeout(r, this.BATCH_DELAY_MS));
            }
        } catch (error) {
            logger.error('Failed to process scraped jobs:', error);
        }
    }

    validateJobData(job) {
        return (
            job &&
            typeof job === 'object' &&
            typeof job.jobId === 'string' &&
            typeof job.title === 'string' &&
            typeof job.url === 'string' &&
            Array.isArray(job.skills)
        );
    }

    async processJob(key, job) {
        const startTime = Date.now();
        try {
            if (!job || typeof job !== 'object') {
                logger.error('Invalid job data received');
                return false;
            }

            const jobId = job.jobId;
            if (!jobId || this.processedJobs.has(jobId)) {
                logger.debug(`Skipping already processed job: ${jobId}`);
                return false;
            }

            logger.info(`Processing job: ${job.title} (${jobId})`);

            // Get and validate active feeds
            const feeds = await feedService.getActiveFeeds();
            if (!Array.isArray(feeds) || feeds.length === 0) {
                logger.debug('No active feeds found');
                return false;
            }

            // Find matches
            const matchedFeeds = matcher.findBestMatches(job, feeds);
            if (matchedFeeds.size === 0) {
                logger.debug(`No matches found for job: ${job.title}`);
                return false;
            }

            // Get AI analysis if needed
            const needsAiAnalysis = Array.from(matchedFeeds.values())
                .some(feed => feed.aiEnabled && feed.isSubscriping);
            
            let aiReport = null;
            if (needsAiAnalysis) {
                logger.info(`Getting AI analysis for job: ${jobId}`);
                aiReport = await analyzeJobWithAI(job);
            }

            // Cache processed job data with proper prefix
            const cacheData = {
                job,
                aiReport,
                matches: Array.from(matchedFeeds.entries()).map(([userId, feed]) => ({
                    telegramId: userId,
                    feed: {
                        id: feed.id,
                        titlePrefix: feed.titlePrefix,
                        aiEnabled: feed.aiEnabled,
                        isSubscriping: feed.isSubscriping
                    }
                })),
                processedAt: new Date().toISOString()
            };

            await cache.set(`job:processed:${jobId}`, cacheData, this.CACHE_TTL);
            this.processedJobs.add(jobId);

            // Update skills list in background
            if (Array.isArray(job.skills) && job.skills.length > 0) {
                updateSkillsList([job]).catch(error => 
                    logger.error('Failed to update skills:', error)
                );
            }

            // Delete the original job from Redis
            await cache.del(key);

            logger.info(`✅ Successfully processed job ${job.title} in ${Date.now() - startTime}ms`);
            return true;

        } catch (error) {
            logger.error('Job processing failed', {
                jobId: job?.jobId,
                error: error.message,
                stack: error.stack,
                timestamp: new Date().toISOString()
            });
            return false;
        }
    }

    findMatches(job, feeds) {
        const matchedFeeds = new Map();
        let needsAiAnalysis = false;

        feeds.forEach(feed => {
            if (!feed.user?.telegramId) return;
            
            if (matchJobWithFeed(job, feed)) {
                const userId = feed.user.telegramId;
                if (!matchedFeeds.has(userId) || this.isBetterFeed(feed, matchedFeeds.get(userId))) {
                    matchedFeeds.set(userId, feed);
                    needsAiAnalysis = needsAiAnalysis || feed.aiEnabled;
                }
            }
        });

        return { matchedFeeds, needsAiAnalysis };
    }

    async cacheJobData(jobId, job, aiReport, matchedFeeds) {
        const cacheData = {
            job,
            aiReport,
            matches: Array.from(matchedFeeds.entries()).map(([userId, feed]) => ({
                telegramId: userId,
                feed: {
                    id: feed.id,
                    titlePrefix: feed.titlePrefix,
                    aiEnabled: feed.aiEnabled,
                    strictMode: feed.strictMode
                }
            }))
        };

        await cache.set(`job:${jobId}`, cacheData, this.CACHE_TTL);
        console.log(`Cached job ${jobId} with ${matchedFeeds.size} matches`);
    }

    isBetterFeed(newFeed, currentFeed) {
        if (newFeed.strictMode && !currentFeed.strictMode) return true;
        if (newFeed.aiEnabled && !currentFeed.aiEnabled) return true;
        if (newFeed.updatedAt > currentFeed.updatedAt) return true;
        return false;
    }

    async cleanup() {
        this.processedJobs.clear();
        logger.info('Processor cleanup complete');
    }

    clearProcessedJobs() {
        this.processedJobs.clear();
    }
}
