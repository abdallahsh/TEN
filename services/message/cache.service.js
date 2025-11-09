import { redisClient } from '../../utils/redis.client.js';
import { createHash } from '../../utils/hash.util.js';
import monitor from '../../utils/monitor.util.js';

class MessageCache {
    async cacheMessage(messageBody, aiReport, recipients) {
        try {
            const messageHash = createHash(messageBody + aiReport);
            const key = `msg:${messageHash}`;

            await redisClient.hset(key, {
                content: messageBody,
                aiReport: aiReport || '',
                recipients: JSON.stringify(recipients),
                createdAt: Date.now()
            });

            monitor.gauge('pending_messages', await this.getPendingCount());
            return messageHash;
        } catch (error) {
            monitor.error('cache_message', error);
            throw error;
        }
    }

    async getPendingMessages(limit = 30) {
        const keys = await redisClient.keys('msg:*');
        const messages = [];

        for (const key of keys.slice(0, limit)) {
            const data = await redisClient.hgetall(key);
            if (data?.content && data?.recipients) {
                messages.push({
                    key,
                    content: data.content,
                    aiReport: data.aiReport,
                    recipients: JSON.parse(data.recipients)
                });
            }
        }

        return messages;
    }

    async removeSentMessage(messageHash) {
        await redisClient.del(`msg:${messageHash}`);
        monitor.gauge('pending_messages', await this.getPendingCount());
    }

    async getPendingCount() {
        return (await redisClient.keys('msg:*')).length;
    }
}

export default new MessageCache();
