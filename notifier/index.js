import { cache } from '../utils/redis.cache.js';
import messageFormatter from './message.formatter.js';
import telegramSender from './telegram.sender.js';
import { delay } from '../utils/common.js';

class NotificationService {
    constructor() {
        this.BATCH_SIZE = 50;          // higher batch size
        this.MESSAGE_DELAY = 200;      // delay between individual sends
        this.CONCURRENCY = 10;         // number of simultaneous sends
        this.BATCH_DELAY = 200;        // brief pause between message objects
        this.isProcessing = false;
    }

    async start() {
        if (this.isProcessing) return;
        console.log('🔄 Starting notification service...');
        this.isProcessing = true;
        this.processMessages();
    }

    async processMessages() {
        while (this.isProcessing) {
            try {
                const messages = await this.getPendingMessages();
                if (!messages?.length) {
                    await delay(1000);
                    continue;
                }

                console.log(`Processing ${messages.length} messages...`);
                await this.processBatch(messages);

            } catch (error) {
                console.error('Message processing error:', error);
                await delay(5000);
            }
        }
    }

    async getPendingMessages() {
        try {
            const pattern = 'job:*';
            const keys = await cache.keys(pattern);
            const batch = [];

            for (const key of keys.slice(0, this.BATCH_SIZE)) {
                // Remove Redis prefix from key before getting
                const cleanKey = key.replace(cache.client.options.keyPrefix, '');
                const data = await cache.get(cleanKey);
                if (data?.job && data?.matches?.length) {
                    batch.push({ key: cleanKey, ...data });
                }
            }

            return batch;
        } catch (error) {
            console.error('Failed to get pending messages:', error);
            return [];
        }
    }

    async processBatch(messages) {
        const limit = this.CONCURRENCY;

        for (const message of messages) {
            try {
                const { key, job, aiReport, matches } = message;
                const formattedMessage = messageFormatter.formatJobMessage(job, aiReport);

                // send in waves of `limit` recipients
                for (let i = 0; i < matches.length; i += limit) {
                    const slice = matches.slice(i, i + limit);
                    const sendPromises = slice.map(async (match) => {
                        try {
                            await delay(this.MESSAGE_DELAY);
                            await telegramSender.sendMessage(
                                match.telegramId,
                                formattedMessage,
                                job.url || job.jobLink,
                                match.feed?.titlePrefix
                            );
                            return true;
                        } catch (error) {
                            console.error(`Failed to send to ${match.telegramId}:`, error.message);
                            return false;
                        }
                    });
                    await Promise.allSettled(sendPromises);
                }

                // Remove message from cache regardless of send success
                await cache.del(key);
                console.log(`✅ Processed message ${key}`);

            } catch (error) {
                console.error('Failed to process message:', error);
                await cache.del(message.key);
            }

            await delay(this.BATCH_DELAY);
        }
    }

    stop() {
        this.isProcessing = false;
        console.log('Notification service stopped');
    }
}

export const notificationService = new NotificationService();
