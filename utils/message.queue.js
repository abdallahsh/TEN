export class MessageQueue {
    constructor() {
        this.queue = [];
        this.processing = false;
        this.BATCH_SIZE = 25;       // Increased batch size
        this.BATCH_DELAY = 2000;    // 2 seconds between batches
        this.MESSAGE_DELAY = 1000;   // 1 seconds between messages
        this.ERROR_DELAY = 60000;   // 1 minute pause on error
        this.MAX_CONCURRENT = 3;    // Process 3 messages in parallel
        this.errorCount = 0;
        this.MAX_ERRORS = 3;
        this.lastMessageTime = 0;
    }

    async add(message) {
        return new Promise((resolve, reject) => {
            this.queue.push({ message, resolve, reject });
            if (!this.processing) {
                this.process();
            }
        });
    }

    async process() {
        if (this.processing || this.queue.length === 0) return;
        this.processing = true;

        while (this.queue.length > 0) {
            const batch = this.queue.splice(0, this.BATCH_SIZE);
            
            try {
                await this.processBatch(batch);
                this.errorCount = 0; // Reset error count on success
                
                // Add delay between batches if more messages exist
                if (this.queue.length > 0) {
                    console.log(`Waiting ${this.BATCH_DELAY/1000}s before next batch...`);
                    await new Promise(resolve => setTimeout(resolve, this.BATCH_DELAY));
                }
            } catch (error) {
                this.errorCount++;
                console.error(`Batch processing error (${this.errorCount}/${this.MAX_ERRORS}):`, error);
                
                // Put failed messages back in queue
                this.queue.unshift(...batch);
                
                if (this.errorCount >= this.MAX_ERRORS) {
                    console.log(`Too many errors, pausing for ${this.ERROR_DELAY/1000}s...`);
                    await new Promise(resolve => setTimeout(resolve, this.ERROR_DELAY));
                    this.errorCount = 0;
                }
            }
        }

        this.processing = false;
    }

    async processBatch(batch) {
        // Process messages in parallel with rate limiting
        const chunks = this.chunkArray(batch, this.MAX_CONCURRENT);
        
        for (const chunk of chunks) {
            await Promise.all(chunk.map(async (item) => {
                try {
                    // Ensure minimum delay between messages
                    const now = Date.now();
                    const timeSinceLastMessage = now - this.lastMessageTime;
                    if (timeSinceLastMessage < this.MESSAGE_DELAY) {
                        await new Promise(resolve => 
                            setTimeout(resolve, this.MESSAGE_DELAY - timeSinceLastMessage)
                        );
                    }

                    const result = await item.message();
                    this.lastMessageTime = Date.now();
                    item.resolve(result);
                } catch (error) {
                    console.error('Message send failed:', error);
                    item.reject(error);
                    if (this.isRateLimitError(error)) {
                        throw error;
                    }
                }
            }));
        }
    }

    chunkArray(array, size) {
        const chunks = [];
        for (let i = 0; i < array.length; i += size) {
            chunks.push(array.slice(i, i + size));
        }
        return chunks;
    }

    isRateLimitError(error) {
        return error.message?.includes('Too Many Requests') || 
               error.message?.includes('flood') ||
               error.message?.includes('retry after');
    }

    size() {
        return this.queue.length;
    }

    clear() {
        this.queue = [];
        this.processing = false;
        this.errorCount = 0;
    }
}

export const messageQueue = new MessageQueue();
