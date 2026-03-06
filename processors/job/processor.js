import { analyzeJobWithAI } from './analyzer.js';
import matcher from './matcher.js';
import { cache } from '../../utils/redis.cache.js';
import feedService from '../../services/feed.service.js';
import { updateSkillsList } from './utils/skillsManager.js';
import logger from '../../utils/logger.js';
import User from '../../models/user.model.js';
import { sendTelegramMessage } from '../../telegramBot/utils/messageUtils.js';
import { KEYBOARDS } from '../../telegramBot/messages.js';

export class JobProcessor {
    constructor() {
        this.CACHE_TTL = 1800; // 30 seconds = 1800s (30 min)
        this.BATCH_SIZE = 20;              // process more jobs at once
        this.CONCURRENCY = 10;            // max parallel jobs
        this.BATCH_DELAY_MS = 500;        // small pause between batches
    }

    // scans redis for scraped jobs and processes them with concurrency
    async processScrapedJobs() {
        try {
            logger.debug('Checking for new jobs...');
            const keys = await cache.keys('genie:scraped:uid:*');

            if (!keys?.length) {
                logger.debug('No scraped jobs to process');
                await this.delay(this.BATCH_DELAY_MS);
                return;
            }

            logger.info(`Found ${keys.length} scraped jobs`);

            // fetch and validate all jobs in one go (still paced by batch size)
            const validJobs = await this.fetchValidJobs(keys);
            if (!validJobs.length) {
                return;
            }

            let running = [];
            for (const { redisKey, job } of validJobs) {
                running.push(this.processJob(redisKey, job));
                if (running.length >= this.CONCURRENCY) {
                    await Promise.allSettled(running);
                    running = [];
                    await this.delay(this.BATCH_DELAY_MS);
                }
            }

            if (running.length) {
                await Promise.allSettled(running);
            }
        } catch (error) {
            logger.error('processScrapedJobs failed:', error);
        }
    }

    async fetchValidJobs(batchKeys) {
        const jobs = [];

        for (const redisKey of batchKeys) {
            try {
                const raw = await cache.get(redisKey);
                if (!raw) continue;

                const job = typeof raw === 'string' ? JSON.parse(raw) : raw;

                if (!this.validateJobData(job)) {
                    logger.warn(`Invalid job structure for ${redisKey}`);
                    continue;
                }

                jobs.push({ redisKey, job });
            } catch (err) {
                logger.error(`Failed parsing job ${redisKey}`, err);
            }
        }

        return jobs;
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

    async processJob(redisKey, job) {
        const startTime = Date.now();

        try {
            const jobId = job.jobId;
            if (!jobId) return false;

            // if we already processed this job recently, drop it
            const existing = await cache.get(`job:processed:${jobId}`);
            if (existing) {
                logger.debug(`Job ${jobId} already processed, skipping`);
                await cache.del(redisKey);
                return false;
            }

            logger.info(`Processing job: ${job.title} (${jobId})`);

            const feeds = await feedService.getActiveFeeds();
            if (!feeds?.length) {
                logger.debug('No active feeds available');
                return false;
            }

            const matchedFeeds = matcher.findBestMatches(job, feeds);
            if (!matchedFeeds.size) return false;

            const filteredMatches = await this.filterBySubscription(matchedFeeds);
            if (!filteredMatches.size) return false;

            // always run AI for jobs that will be sent to at least one user
            let aiReport = await analyzeJobWithAI(job);

            await cache.set(
                `job:processed:${jobId}`,
                {
                    job,
                    aiReport,
                    matches: [...filteredMatches.entries()].map(
                        ([telegramId, feed]) => ({
                            telegramId,
                            feed: {
                                id: feed.id,
                                titlePrefix: feed.titlePrefix,
                                aiEnabled: feed.aiEnabled,
                                isSubscribing: feed.isSubscribing
                            }
                        })
                    ),
                    processedAt: new Date().toISOString()
                },
                this.CACHE_TTL
            );

            if (job.skills?.length) {
                updateSkillsList([job]).catch(err =>
                    logger.error('Skill update failed:', err)
                );
            }

            await cache.del(redisKey);

            logger.info(
                `✅ Job ${job.title} processed in ${Date.now() - startTime}ms`
            );

            return true;

        } catch (error) {
            logger.error('processJob failed', {
                jobId: job?.jobId,
                error: error.message
            });
            return false;
        }
    }

    async filterBySubscription(matchedFeeds) {
        // if the environment variable SKIP_SUBSCRIPTION_FILTER is truthy, bypass
        if (process.env.SKIP_SUBSCRIPTION_FILTER === 'true') {
            logger.info(`⏭️  subscription filter skipped (env flag)`);
            return new Map(matchedFeeds);
        }

        const filtered = new Map();
        const entries = [...matchedFeeds.entries()];
        const telegramIds = entries.map(([id]) => Number(id));

        // load all users in a single query
        const usersArr = await User.find({ telegramId: { $in: telegramIds } });
        const userMap = new Map(usersArr.map(u => [String(u.telegramId), u]));

        const results = { paid: 0, trial_allowed: 0, trial_exceeded: 0, missing: 0 };

        for (let i = 0; i < entries.length; i++) {
            const [telegramId, feed] = entries[i];
            const user = userMap.get(String(telegramId));
            
            if (!user) {
                results.missing++;
                continue;
            }

            if (user.subscriptionStatus === 'paid') {
                // paid users always get notifications (no expiry check)
                filtered.set(telegramId, feed);
                results.paid++;
                continue;
            }

            if (user.subscriptionStatus === 'trial') {
                // Calculate seconds until next midnight UTC for proper daily reset
                const now = new Date();
                const tomorrow = new Date(now);
                tomorrow.setUTCHours(24, 0, 0, 0);
                const secondsUntilMidnight = Math.floor((tomorrow - now) / 1000);

                const today = now.toISOString().split('T')[0];
                const dailyKey = `daily_jobs:${telegramId}:${today}`;
                const count = parseInt(await cache.get(dailyKey)) || 0;

                if (count < 5) {
                    filtered.set(telegramId, feed);
                    await cache.set(dailyKey, count + 1, secondsUntilMidnight);
                    results.trial_allowed++;
                } else {
                    results.trial_exceeded++;
                    // only send limit warning once per day
                    if (count === 5) {
                        await sendTelegramMessage(
                            user.telegramId,
                            `🎯 You've reached your daily limit of 5 free job notifications!\n\nUpgrade to premium for unlimited notifications.\n\nClick /subscription to upgrade.`,
                            KEYBOARDS.SUBSCRIPTION(user.telegramId)
                        );
                    }
                    await cache.set(dailyKey, count + 1, secondsUntilMidnight);
                }
            }
        }

        const summary = `${results.paid} paid + ${results.trial_allowed} trial (${results.trial_exceeded} exceeded)`;
        logger.debug(`subscription filter: ${filtered.size}/${entries.length} eligible (${summary})`);;
        
        return filtered;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    clearProcessedJobs() {
        logger.info('Clearing in-memory job state');
    }
}