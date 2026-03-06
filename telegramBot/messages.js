export const MESSAGES = {
    HELP: `💬 Live support
Ask for help in the chat: https://t.me/depi2024
Message the creator: @help4yo

⚙️ Available commands
– /newfeed - create a new feed
– /feeds - manage your feeds
– /subscription - subscribe or check your subscription status
- /wallet - view your wallet balance and transaction history

✅ Subscribe to changelog
https://t.me/+N1emwsPZ7soxOGQ0
Follow this channel to see the latest changes, discuss the updates and share your feedback: @help4yo`,

    WELCOME: `👋 Welcome to UpGenie – Your Smart Upwork Job Assistant!
In the past 24 hours, we’ve delivered 7,680+ real-time job notifications to our users.

🚀 With UpGenie, you get:
🔔 Instant alerts for new Upwork jobs based on your filters
🤖 AI-powered analysis of job posts and client profiles
💡 Smart insights to help you bid better and win more

🆓 Enjoy unlimited free usage with 5 job notifications per day. Upgrade to premium for unlimited notifications and create up to 5 feeds.

How to use:
1️⃣ Use /newfeed to create your personalized feed
2️⃣ Start receiving fresh jobs instantly — no old listings
3️⃣ Use /feeds to view, edit, or delete feeds
4️⃣ Use /subscription to manage your plan
5️⃣ Use /wallet to view your wallet balance and transaction history
6️⃣ Need help? Use /help anytime
    

📢 Stay updated: https://t.me/+N1emwsPZ7soxOGQ0
💬 Support chat: https://t.me/depi2024
👨‍💻 Contact admin: [@help4yo]

✨ Let UpGenie help you land your next big gig!`,

    FEED: {
        NO_FEEDS: "You don't have any feeds yet. Use /newfeed to create one.",

        formatFeedMessage: (feed) => {
            const status = feed.isActive ? '🟢 Active' : '⏸️ Paused';
            const created = new Date(feed.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            });

            const hourlyBudget = feed.jobFilter?.budget?.hourlyRate?.max > 0
                ? `$${feed.jobFilter.budget.hourlyRate.min} – $${feed.jobFilter.budget.hourlyRate.max}/hr`
                : 'Any';
            const fixedBudget = feed.jobFilter?.budget?.fixedPrice?.max > 0
                ? `$${feed.jobFilter.budget.fixedPrice.min} – $${feed.jobFilter.budget.fixedPrice.max}`
                : 'Any';

            const experience = feed.jobFilter?.experienceLevel || 'Any';
            const hours = feed.jobFilter?.hoursPerWeek || 'Any';
            const requiredSkills = feed.jobFilter?.requiredSkills?.join(', ') || 'Any';
            const excludedSkills = feed.jobFilter?.excludedSkills?.length
                ? `\n- ❌ Excluded: ${feed.jobFilter.excludedSkills.join(', ')}`
                : '';

            const includeKeywords = feed.jobFilter?.includeKeywords?.length
                ? `\n- ✅ Include: ${feed.jobFilter.includeKeywords.join(', ')}`
                : '';
            const excludeKeywords = feed.jobFilter?.excludeKeywords?.length
                ? `\n- ❌ Exclude: ${feed.jobFilter.excludeKeywords.join(', ')}`
                : '';

            const client = feed.jobFilter?.clientPreferences || {};

            return `${feed.titlePrefix} ${feed.title}

${status}${feed.aiEnabled ? ' | 🤖 AI Enabled' : ''}

🔍 Filter Settings

💰 Budget
- Hourly: "${hourlyBudget}"
- Fixed: "${fixedBudget}"

👨‍💻 Workload
- Experience: "${experience}"
- Hours/Week: "${hours}"

🔑 Skills
- Required: ${requiredSkills}${excludedSkills}

� Keywords${includeKeywords}${excludeKeywords}

�👥 Client Requirements
- Payment Verified: ${client.paymentVerified ? '✅' : '❌'}
- Min Rating: "${client.minRating || 'Any'}"
- Min Spent: "$${client.minTotalSpent || 0}"
- Hire Rate: "${client.minHireRate || 0}%"

📅 Created: "${created}"`;
        }
    },

    SUBSCRIPTION: {
        TRIAL: () => `🆓 Free Plan
You're on our free plan with 5 job notifications per day.

Upgrade to premium for unlimited notifications and keep getting the best opportunities.`,

        PAID: (endDate) => `✅ Active Subscription
Your current subscription ends on ${endDate.toLocaleDateString()}.

Remember to renew before expiration to maintain uninterrupted service.`,

        EXPIRED: `❌ Subscription Expired

Your feeds will continue to be saved but won't receive new job notifications until you reactivate your subscription.

Subscribe for $4.99 to get 30 days of full access. Click the button below to subscribe.`
    },
    WALLET: {
        NOT_SUBSCRIBED: `🔒 Wallet Beta - Subscription Required\n\nThe UpGenie Wallet is currently in a closed beta. Please subscribe first to join the wallet waiting list. Use /subscription to subscribe or check your plan.`,
        COMING_SOON: `💼 UpGenie Wallet - Coming Soon\n\nThanks for your interest! The UpGenie Wallet (for buying connects) is coming soon. Stay tuned — we'll notify subscribed users when the beta opens.`
    }
};

export const KEYBOARDS = {
    FEED_ACTIONS: (feed) => {
        const safeStringify = (obj) => {
            return JSON.stringify(obj, (key, value) => {
                if (value instanceof Date) {
                    return value.toISOString();
                }
                return value;
            });
        };

        const editData = {
            _id: feed._id,
            title: feed.title,
            titlePrefix: feed.titlePrefix || '🔔',
            strictMode: Boolean(feed.strictMode),
            aiEnabled: Boolean(feed.aiEnabled),
            webhookUrl: feed.webhookUrl || '',
            jobFilter: feed.jobFilter
        };

        const encodedData = encodeURIComponent(safeStringify(editData));
        const editUrl = `${process.env.MINI_APP_URL}?mode=edit&feedData=${encodedData}`;

        return {
            inline_keyboard: [[
                {
                    text: feed.isActive ? '⏸️ Pause' : '▶️ Resume',
                    callback_data: `t${feed._id.toString().slice(-6)}`
                },
                {
                    text: '✏️ Edit',
                    web_app: { url: editUrl } // Changed back to web_app for Telegram mini app
                },
                {
                    text: '🗑️ Delete',
                    callback_data: `d${feed._id.toString().slice(-6)}`
                }
            ]]
        };
    },

    SUBSCRIPTION: (telegramId) => ({
        inline_keyboard: [
            [{
                text: "🔧 Manage Subscription",
                callback_data: "back_to_subscription"
            }],
            [{
                text: "🔄 Check Subscription",
                callback_data: "check_subscription"
            }]
        ]
    }),
    
};
