import cron from "node-cron";
import User from "../models/user.model.js";
import { sendTelegramMessage } from "../telegramBot/utils/messageUtils.js";
import { MESSAGES, KEYBOARDS } from "../telegramBot/messages.js";

class SubscriptionWorkflow {
    constructor() {
        // Run subscription checks every 12 hours
        this.cronJob = cron.schedule("0 */12 * * *", this.processSubscriptions.bind(this));
    }

    async processSubscriptions() {
        const now = new Date();
        console.log(`Processing subscriptions at ${now.toISOString()}`);

        try {
            // Process expired subscriptions
            await this.handleExpiredSubscriptions(now);
            
            // Notify users about upcoming expiration
            await this.sendExpirationNotices(now);

        } catch (error) {
            console.error('Error in subscription workflow:', error);
        }
    }

    async handleExpiredSubscriptions(now) {
        // Update expired users
        const expiredUsers = await User.find({
            endDate: { $lt: now },
            subscriptionStatus: { $ne: "expired" }
        });

        for (const user of expiredUsers) {
            // Update user status
            user.subscriptionStatus = "expired";
            await user.save();

            // Update all user's feeds subscription status
            await Feed.updateMany(
                { user: user._id },
                { isSubscriping: false }
            );

            // Send notification
            await sendTelegramMessage(
                user.telegramId,
                MESSAGES.SUBSCRIPTION.EXPIRED,
                KEYBOARDS.SUBSCRIPTION
            );
        }
    }

    async sendExpirationNotices(now) {
        // Calculate notification thresholds
        const threeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
        const oneDay = new Date(now.getTime() + 24 * 60 * 60 * 1000);

        const usersToNotify = await User.find({
            endDate: { 
                $gt: now,
                $lt: threeDays 
            },
            subscriptionStatus: { $in: ["trial", "paid"] }
        });

        for (const user of usersToNotify) {
            const daysLeft = Math.ceil((user.endDate - now) / (1000 * 60 * 60 * 24));
            const message = user.subscriptionStatus === 'trial'
                ? `${MESSAGES.SUBSCRIPTION.TRIAL(daysLeft)}\n\nAfter trial ends, you can subscribe for 30 days at $6.99/month.`
                : `${MESSAGES.SUBSCRIPTION.PAID(user.endDate)}\n\nDon't forget to renew your subscription to keep your feeds active!`;

            await sendTelegramMessage(
                user.telegramId,
                message,
                KEYBOARDS.SUBSCRIPTION
            );
        }
    }

    start() {
        console.log('Starting subscription workflow...');
        this.cronJob.start();
    }

    stop() {
        console.log('Stopping subscription workflow...');
        this.cronJob.stop();
    }
}

export const subscriptionWorkflow = new SubscriptionWorkflow();

