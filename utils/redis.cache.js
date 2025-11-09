import Redis from 'ioredis';

class RedisCache {
    constructor() {
        this.client = new Redis({
            host: process.env.REDIS_HOST || 'localhost',
            port: process.env.REDIS_PORT || 6379,
            username: process.env.REDIS_USERNAME,
            password: process.env.REDIS_PASSWORD,
            retryStrategy(times) {
                const delay = Math.min(times * 50, 2000);
                return delay;
            }
        });

        this.client.on('error', (error) => {
            console.error('Redis connection error:', error);
        });

        this.client.on('connect', () => {
            console.log('✅ Redis connected successfully');
        });
    }

    async set(key, value, ttl = 300) {
        try {
            const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
            if (ttl > 0) {
                await this.client.set(key, stringValue, 'EX', ttl);
            } else {
                await this.client.set(key, stringValue);
            }
            return true;
        } catch (error) {
            console.error('Cache set error:', error);
            return false;
        }
    }

    async get(key) {
        try {
            const data = await this.client.get(key);
            if (!data) return null;

            try {
                return JSON.parse(data);
            } catch (e) {
                // If parsing fails, return the raw string
                return data;
            }
        } catch (error) {
            console.error('Cache get error:', error);
            return null;
        }
    }

    async del(key) {
        try {
            await this.client.del(key);
            return true;
        } catch (error) {
            console.error('Cache delete error:', error);
            return false;
        }
    }

    async keys(pattern) {
        try {
            //delay to ensure Redis is ready
            await new Promise(resolve => setTimeout(resolve, 3000));
            console.log('Searching for Redis keys with pattern:', pattern);
            const keys = await this.client.keys(pattern);
            console.log('Found Redis keys:', keys);
            return keys || [];
        } catch (error) {
            console.error('Cache keys error:', error);
            return [];
        }
    }

    async scan(pattern, count = 100) {
        try {
            console.log('Scanning Redis with pattern:', pattern);
            let cursor = '0';
            const keys = [];
            
            do {
                const [newCursor, matchedKeys] = await this.client.scan(
                    cursor,
                    'MATCH',
                    pattern,
                    'COUNT',
                    count
                );
                cursor = newCursor;
                keys.push(...matchedKeys);
            } while (cursor !== '0');

            console.log('Found Redis keys via scan:', keys);
            return keys;
        } catch (error) {
            console.error('Cache scan error:', error);
            return [];
        }
    }

    async clear() {
        try {
            const keys = await this.keys('*');
            if (keys.length > 0) {
                await this.client.del(keys);
            }
            return true;
        } catch (error) {
            console.error('Cache clear error:', error);
            return false;
        }
    }
}

export const cache = new RedisCache();

// Specialized cache for AI analysis
export const aiCache = {
    async get(key) {
        try {
            const data = await cache.get(`ai:${key}`);
            if (data) {
                console.log('🔄 Using cached AI analysis');
                return data;
            }
            return null;
        } catch (error) {
            console.error('❌ AI cache get error:', error);
            return null;
        }
    },

    async set(key, value) {
        try {
            await cache.set(`ai:${key}`, value, 1800); // 30 min TTL
            console.log('💾 Cached new AI analysis');
            return true;
        } catch (error) {
            console.error('❌ AI cache set error:', error);
            return false;
        }
    },

    async clear() {
        try {
            const keys = await cache.keys('ai:*');
            if (keys.length) {
                await cache.del(keys);
                console.log('🗑️ Cleared AI analysis cache');
            }
        } catch (error) {
            console.error('❌ AI cache clear error:', error);
        }
    }
};

// Feed cache management
export const feedCache = {
    async getActiveFeeds() {
        return cache.get('active_feeds');
    },
    async setActiveFeeds(feeds) {
        return cache.set('active_feeds', feeds, 300); // 5 min TTL
    }
};
