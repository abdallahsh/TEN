import { cache as redisCache } from '../../utils/redis.cache.js';

class ProcessorCache {
    constructor() {
        this.TTL = {
            AI_ANALYSIS: 3600,    // 1 hour
            JOB_DATA: 1800,       // 30 minutes
            FEEDS: 300            // 5 minutes
        };
    }

    async get(key) {
        return redisCache.get(key);
    }

    async set(key, value, ttl = this.TTL.JOB_DATA) {
        return redisCache.set(key, value, ttl);
    }

    async del(key) {
        return redisCache.del(key);
    }

    async keys(pattern) {
        return redisCache.keys(pattern);
    }

    async clear() {
        const keys = await this.keys('job:*');
        if (keys.length > 0) {
            await Promise.all(keys.map(key => this.del(key)));
        }
    }
}

export const cache = new ProcessorCache();
