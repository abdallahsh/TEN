export class ScrapedJobsQueue {
    constructor() {
        this.queue = [];
        this.processing = new Set();
    }

    addBatch(jobs) {
        this.queue.push(...jobs);
    }

    getBatch(size = 5) {
        if (this.queue.length === 0) return null;
        
        // Get jobs that aren't being processed
        const available = this.queue.filter(job => !this.processing.has(job.jobLink));
        if (available.length === 0) return null;

        const batch = available.slice(0, size);
        
        // Mark as processing
        batch.forEach(job => this.processing.add(job.jobLink));
        
        return batch;
    }

    markProcessed(jobLinks) {
        jobLinks.forEach(link => {
            this.processing.delete(link);
            this.queue = this.queue.filter(job => job.jobLink !== link);
        });
    }

    size() {
        return this.queue.length;
    }

    clear() {
        this.queue = [];
        this.processing.clear();
    }
}
