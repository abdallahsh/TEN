import { ScrapedJobsQueue } from '../utils/scraped.queue.js';
import { JobProcessor } from '../processors/job/processor.js';
import { delay } from '../utils/common.js';

class ProcessorService {
    constructor() {
        this.scrapedQueue = new ScrapedJobsQueue();
        this.jobProcessor = new JobProcessor();
        this.isProcessing = false;
        this.BATCH_SIZE = 5;
        this.PROCESS_DELAY = 2000;
    }

    async start() {
        if (this.isProcessing) return;
        console.log('🔄 Starting job processor service...');
        this.isProcessing = true;
        this.processLoop();
    }

    async processLoop() {
        while (this.isProcessing) {
            try {
                const batch = this.scrapedQueue.getBatch(this.BATCH_SIZE);
                
                if (batch && batch.length > 0) {
                    console.log(`Processing batch of ${batch.length} jobs...`);
                    await Promise.allSettled(
                        batch.map(job => this.jobProcessor.processJob(job))
                    );
                    
                    // Mark these jobs as processed
                    const jobLinks = batch.map(job => job.jobLink || job.url);
                    this.scrapedQueue.markProcessed(jobLinks);
                }

                await delay(this.PROCESS_DELAY);
            } catch (error) {
                console.error('Processor error:', error);
                await delay(5000); // Longer delay on error
            }
        }
    }

    stop() {
        this.isProcessing = false;
        console.log('Job processor service stopped');
    }

    addJobs(jobs) {
        this.scrapedQueue.addBatch(jobs);
        console.log(`Added ${jobs.length} jobs to processing queue`);
    }
}

export const processorService = new ProcessorService();
