import matcherService from '../../services/matcher.service.js';

class JobMatcher {
    matchJobWithFeed(job, feed) {
        try {
            return matcherService.matchJobWithFeed(job, feed);
        } catch (error) {
            console.error('Match error:', error.message);
            return false;
        }
    }

    findBestMatches(job, feeds = []) {
        const matchedUsers = new Map();

        if (!Array.isArray(feeds)) {
            console.error('Invalid feeds provided:', typeof feeds);
            return matchedUsers;
        }

        feeds.forEach(feed => {
            try {
                if (!feed?.user?.telegramId) return;
                
                if (this.matchJobWithFeed(job, feed)) {
                    const userId = feed.user.telegramId;
                    if (!matchedUsers.has(userId) || this.isBetterFeed(feed, matchedUsers.get(userId))) {
                        matchedUsers.set(userId, feed);
                    }
                }
            } catch (error) {
                console.error(`Error processing feed for job ${job.id}:`, error);
            }
        });

        return matchedUsers;
    }

    isBetterFeed(newFeed, currentFeed) {
        if (newFeed.strictMode && !currentFeed.strictMode) return true;
        if (newFeed.aiEnabled && !currentFeed.aiEnabled) return true;
        if (newFeed.updatedAt > currentFeed.updatedAt) return true;
        return false;
    }
}

export default new JobMatcher();
