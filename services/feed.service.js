import Feed from "../models/feed.model.js";
import { cache } from "../utils/redis.cache.js";

export class FeedService {
    constructor() {
        this.defaultProjection = {
            title: 1,
            titlePrefix: 1,
            jobFilter: 1,
            strictMode: 1,
            aiEnabled: 1,
            user: 1,
            isActive: 1,
            isSubscribing: 1
        };
    }

    async getActiveFeeds() {
        try {
            const cachedFeeds = await cache.get('active_feeds');
            if (cachedFeeds) {
                return cachedFeeds;
            }

            const feeds = await Feed.find(
                { isActive: true },
                this.defaultProjection
            )
            .populate({
                path: 'user',
                select: 'telegramId -_id'
            })
            .lean()
            .hint({ isActive: 1, isSubscribing: 1 });

            if (feeds?.length > 0) {
                await cache.set('active_feeds', feeds, 300); // 5 min TTL
            }

            return feeds;
        } catch (error) {
            console.error('❌ Error fetching active feeds:', error);
            throw error;
        }
    }
}

export default new FeedService();
