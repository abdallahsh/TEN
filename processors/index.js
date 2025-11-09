import { JobProcessor } from './job/processor.js';
import { cache } from '../utils/redis.cache.js';
import logger from '../utils/logger.js';
import { updateSkillsFromJobsFile } from './job/utils/skillsManager.js';

class ProcessorService {
    constructor() {
        this.processor = new JobProcessor();
        this.isRunning = false;
        this.BATCH_SIZE = 5;
        this.POLLING_INTERVAL = 10000;
        this.PATTERN = 'genie:scraped:uid:*'; // Pattern to match scraped jobs
        this.processedCount = 0;
        this.lastKey = null;
    }

    async start() {
        if (this.isRunning) return;
        this.isRunning = true;
        logger.info('ProcessorService started', { 
            pid: process.pid,
            timestamp: new Date().toISOString()
        });
        await this.processLoop();
    }

    async processLoop() {
        while (this.isRunning) {
            try {
                await this.processor.processScrapedJobs();
                await new Promise(r => setTimeout(r, this.POLLING_INTERVAL));
            } catch (error) {
                logger.error('Processing cycle failed', {
                    error: error.message,
                    stack: error.stack,
                    timestamp: new Date().toISOString()
                });
                await new Promise(r => setTimeout(r, 5000));
            }
        }
    }

    async getNewScrapedJobs() {
        try {
            //delay to avoid overwhelming Redis
            await new Promise(r => setTimeout(r, this.POLLING_INTERVAL));
            const allKeys = await cache.keys(this.PATTERN);
            if (!allKeys?.length) return [];

            // Sort keys by job ID to process oldest first
            return allKeys.sort((a, b) => {
                const jobIdA = a.split(':').pop() || '0';
                const jobIdB = b.split(':').pop() || '0';
                return jobIdA.localeCompare(jobIdB);
            });
        } catch (error) {
            logger.error('Failed to get scraped jobs:', error);
            return [];
        }
    }

    async processBatch(keys) {
        for (let i = 0; i < keys.length && this.isRunning; i += this.BATCH_SIZE) {
            const batch = keys.slice(i, i + this.BATCH_SIZE);
            const jobs = [];

            // Get jobs from cache
            for (const key of batch) {
                try {
                    const jobData = await cache.get(key);
                    if (jobData) {
                        jobs.push({ key, job: jobData });
                        logger.debug(`📥 Retrieved job from cache: ${jobData.title || jobData.jobId}`);
                    }
                } catch (err) {
                    logger.error(`Failed to get job from cache: ${key}`, err);
                }
            }

            if (jobs.length > 0) {
                logger.info(`⚡ Processing batch of ${jobs.length} jobs...`);
                
                const results = await Promise.allSettled(
                    jobs.map(({ key, job }) => this.processJob(key, job))
                );

                const succeeded = results.filter(r => r.status === 'fulfilled' && r.value).length;
                this.processedCount += succeeded;
                logger.info(`✅ Batch complete - Processed: ${succeeded}/${jobs.length} (Total: ${this.processedCount})`);

                // Small delay between batches to prevent overload
                await new Promise(r => setTimeout(r, 200));
            }
        }
    }

    async processJob(key, job) {
        try {
            const processed = await this.processor.processJob(job);
            if (processed) {
                await cache.del(key);
                return true;
            }
            return false;
        } catch (error) {
            logger.error('Job processing failed', {
                jobId: job.jobId,
                error: error.message,
                stack: error.stack,
                timestamp: new Date().toISOString()
            });
            return false;
        }
    }

    stop() {
        this.isRunning = false;
        logger.info('ProcessorService stopped', {
            processedTotal: this.processedCount,
            timestamp: new Date().toISOString()
        });
    }
}

export const processorService = new ProcessorService();
