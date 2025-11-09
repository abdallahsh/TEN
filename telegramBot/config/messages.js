export const MESSAGES = {
    HELP: `💬 Live support
Ask for help in the chat: @upgenie_demo
Message the creator: @help4yo

⚙️ Available commands
– /newfeed - create a new feed
– /feeds - manage your feeds
– /subscription - subscribe or check your subscription status

✅ Subscribe to changelog
https://t.me/+N1emwsPZ7soxOGQ0
Follow this channel to see the latest changes, discuss the updates and share your feedback: @upgenie_demo`,

    SUBSCRIPTION: {
        TRIAL: (daysLeft) => `🎉 You are in trial period
${daysLeft} days remaining in your free trial.

You can use all features during this period. After trial ends, you'll need to subscribe to continue using the bot.`,

        PAID: (endDate) => `✅ You have an active subscription
Your subscription will renew on ${endDate.toLocaleDateString()}.

Thank you for supporting us!`,

        EXPIRED: `❌ Your free trial has expired

To continue using the bot, you need to subscribe for $4.99/month. Click the button below to subscribe.

If you need help, use /help command to get support.

After you subscribe, click the "Check Subscription" button below to check your subscription status.`
    },

    FEED: {
        formatFeedMessage: (feed) => {
            const created = new Date(feed.createdAt).toLocaleDateString();
            return `${feed.titlePrefix} ${feed.title}
${feed.strictMode ? '🎯 Strict Mode' : '📊 Normal Mode'} ${feed.aiEnabled ? '🤖 AI Enabled' : ''}

Filter Settings:
\`\`\`
${JSON.stringify(feed.jobFilter, null, 2)}
\`\`\`

Created: ${created}`;
        },
        NO_FEEDS: "You don't have any feeds yet. Use /newfeed to create one.",
        FEED_CREATED: "✅ Feed created successfully!"
    }
};

export const KEYBOARDS = {
    SUBSCRIPTION: (telegramId) => ({
        inline_keyboard: [
            [{ 
                text: "💳 Subscribe for $4.99/month", 
                url: `${process.env.LEMON_SQUEEZY_CHECKOUT_URL}?checkout[custom][telegram_id]=${telegramId}` 
            }],
            [{ 
                text: "🔄 Check Subscription", 
                callback_data: "check_subscription" 
            }]
        ]
    }),
    FEED_ACTIONS: (feed) => ({
        inline_keyboard: [[
            { 
                text: feed.isActive ? '⏸️ Pause' : '▶️ Resume',
                callback_data: `t${feed._id.toString().slice(-6)}`
            },
            { 
                text: '✏️ Edit',
                web_app: { 
                    url: `${process.env.MINI_APP_URL}?mode=edit&feedData=${encodeURIComponent(JSON.stringify({
                        _id: feed._id,
                        title: feed.title,
                        titlePrefix: feed.titlePrefix,
                        strictMode: feed.strictMode,
                        aiEnabled: feed.aiEnabled,
                        jobFilter: feed.jobFilter,
                        webhookUrl: feed.webhookUrl
                    }))}`
                }
            },
            { 
                text: '🗑️ Delete',
                callback_data: `d${feed._id.toString().slice(-6)}`
            }
        ]]
    })
};
