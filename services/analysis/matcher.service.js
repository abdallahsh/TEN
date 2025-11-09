import aiService from './ai.service.js';
import messageCache from '../message/cache.service.js';
import monitor from '../../utils/monitor.util.js';
import { createHash } from '../../utils/hash.util.js';

class AnalysisMatcher {
    async processJobMatches(job, feeds) {
        const startTime = Date.now();
        const matchedUsers = new Map(); // telegramId -> bestFeed

        try {
            // Group feeds by user and find best match
            feeds.forEach(feed => {
                if (!this.matchJobWithFeed(job, feed)) return;
                const userId = feed.user.telegramId;
                if (!matchedUsers.has(userId) || this.isBetterFeed(feed, matchedUsers.get(userId))) {
                    matchedUsers.set(userId, feed);
                }
            });

            if (matchedUsers.size > 0) {
                const aiReport = await aiService.analyzeJob(job);
                const messageKey = createHash(job.url);
                const messageData = {
                    content: this.formatMessage(job, aiReport),
                    recipients: Array.from(matchedUsers.entries()).map(([id, feed]) => ({
                        id,
                        prefix: feed.titlePrefix || "✨"
                    }))
                };

                await messageCache.cacheMessage(messageKey, messageData);
                monitor.increment('matched_jobs');
            }

            monitor.timing('job_processing', Date.now() - startTime);
        } catch (error) {
            monitor.error('match_error', error);
        }
    }

    matchJobWithFeed(job, feed) {
        // ...existing matching logic from matcher.service.js...
    }

    isBetterFeed(newFeed, currentFeed) {
        if (newFeed.strictMode && !currentFeed.strictMode) return true;
        if (newFeed.updatedAt > currentFeed.updatedAt) return true;
        return false;
    }

    formatMessage(job, aiReport) {
        // ...existing message formatting logic from message.manager.js...
    }
}

export default new AnalysisMatcher();
