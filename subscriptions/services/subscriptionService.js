import User from "../../models/user.model.js";
import PaymentTransaction from "../models/paymentTransaction.model.js";
import { sendTelegramMessage } from "../../telegramBot/utils/messageUtils.js";

export class SubscriptionService {
    // Check if user is from Egypt (now handled in miniapp)
    static async isEgyptianUser(telegramId) {
        const user = await User.findOne({ telegramId });

        if (!user) return false;

        // Check explicit country setting
        if (user.country === 'Egypt' || user.country === 'EG') return true;

        // Check phone number for Egyptian prefixes
        if (user.phoneNumber) {
            const egyptianPrefixes = ['+20', '20', '010', '011', '012', '015'];
            const phoneStr = user.phoneNumber.toString();
            if (egyptianPrefixes.some(prefix => phoneStr.startsWith(prefix))) {
                return true;
            }
        }

        return false;
    }

    // Get subscription status for user
    static async getSubscriptionStatus(telegramId) {
        const user = await User.findOne({ telegramId });
        if (!user) {
            // Return default user object for new users
            return {
                user: {
                    telegramId,
                    subscriptionStatus: 'trial',
                    endDate: null,
                    trialDaysLeft: 7
                },
                hasPendingTransaction: false,
                pendingTransaction: null
            };
        }

        // Check if user has pending transactions
        const pendingTransaction = await PaymentTransaction.findOne({
            telegramId,
            status: 'pending'
        }).sort({ createdAt: -1 });

        return {
            user,
            hasPendingTransaction: !!pendingTransaction,
            pendingTransaction
        };
    }

    // Handle subscription command - now always opens miniapp
    static async handleSubscriptionCommand(messageObj) {
        const telegramId = messageObj.chat.id;

        try {
            const { user, hasPendingTransaction, pendingTransaction } = await this.getSubscriptionStatus(telegramId);

            // If user has pending transaction, show pending message
            if (hasPendingTransaction) {
                const pendingMessage = `⏳ **Payment Pending Verification**\n\nYour ${pendingTransaction.paymentMethod.toUpperCase()} payment is being reviewed by our team.\n\nTransaction ID: \`${pendingTransaction.transactionId}\`\nAmount: ${pendingTransaction.amount} EGP\n\nWe'll notify you once the payment is approved. This usually takes 5-15 minutes.`;
                
                const pendingKeyboard = {
                    inline_keyboard: [
                        [{
                            text: "📊 View Status",
                            web_app: { url: `${process.env.MINI_APP_URL}/subscription` }
                        }],
                        [{ text: "🔄 Refresh", callback_data: "check_subscription" }]
                    ]
                };
                
                return sendTelegramMessage(telegramId, pendingMessage, pendingKeyboard);
            }

            // Always open miniapp for subscription management
            const miniAppUrl = `${process.env.MINI_APP_URL}/subscription`;

            let message;
            switch (user.subscriptionStatus) {
                case "trial":
                    message = "🎉 **Manage Your Subscription**\n\nClick below to access your subscription options and upgrade to premium.";
                    break;
                case "paid":
                    message = `✅ **Your Subscription**\n\nValid until: ${user.endDate.toLocaleDateString()}\n\nClick below to manage your subscription.`;
                    break;
                case "expired":
                    message = "❌ **Subscription Expired**\n\nClick below to renew your subscription and continue using premium features.";
                    break;
            }

            const keyboard = {
                inline_keyboard: [
                    [{
                        text: "💳 Manage Subscription",
                        web_app: { url: miniAppUrl }
                    }],
                    [{ text: "🔄 Check Status", callback_data: "check_subscription" }]
                ]
            };

            return sendTelegramMessage(telegramId, message, keyboard);
        } catch (error) {
            // If user doesn't exist, create them first or show welcome message
            if (error.message === "User not found") {
                const miniAppUrl = `${process.env.MINI_APP_URL}/subscription`;
                const message = "🎉 **Welcome to UpGenie!**\n\nClick below to manage your subscription and start using premium features.";

                const keyboard = {
                    inline_keyboard: [
                        [{
                            text: "💳 Manage Subscription",
                            web_app: { url: miniAppUrl }
                        }]
                    ]
                };

                return sendTelegramMessage(telegramId, message, keyboard);
            }
            throw error;
        }
    }

    // Handle subscription for Egyptian users
    static async handleEgyptianSubscription(user, messageObj) {
        const telegramId = messageObj.chat.id;
        let message;
        let keyboard;

        switch (user.subscriptionStatus) {
            case "trial": {
                // Handle trial users - if no endDate, assume unlimited trial
                let trialMessage = "🎉 You are in trial period\nYou can use all features during your trial period.";
                if (user.endDate) {
                    const daysLeft = Math.ceil((user.endDate - new Date()) / (1000 * 60 * 60 * 24));
                    if (daysLeft > 0) {
                        trialMessage = `🎉 You are in trial period\n${daysLeft} days remaining in your free trial.`;
                    } else {
                        trialMessage = "🎉 You are in trial period\nYour trial has expired, but you can still upgrade to premium.";
                    }
                }
                message = `${trialMessage}\n\nChoose your preferred payment method to upgrade to premium:`;

                keyboard = {
                    inline_keyboard: [
                        [{ text: "📱 Vodafone Cash", callback_data: "payment_vodafone" }],
                        [{ text: "🏦 InstaPay", callback_data: "payment_instapay" }],
                        [{ text: "🔄 Check Status", callback_data: "check_subscription" }]
                    ]
                };
                break;
            }
            case "paid":
                message = `✅ You have an active subscription\nYour subscription will renew on ${user.endDate.toLocaleDateString()}.\n\nThank you for supporting us!`;
                keyboard = {
                    inline_keyboard: [
                        [{ text: "🔄 Check Status", callback_data: "check_subscription" }]
                    ]
                };
                break;
            case "expired":
                message = `❌ Your subscription has expired\n\nYour feeds will continue to be saved but won't receive new job notifications until you reactivate your subscription.\n\nChoose your preferred payment method:`;
                keyboard = {
                    inline_keyboard: [
                        [{ text: "📱 Vodafone Cash", callback_data: "payment_vodafone" }],
                        [{ text: "🏦 InstaPay", callback_data: "payment_instapay" }]
                    ]
                };
                break;
        }

        return sendTelegramMessage(telegramId, message, keyboard);
    }

    // Handle subscription for international users (existing logic)
    static async handleInternationalSubscription(user, messageObj) {
        const telegramId = messageObj.chat.id;
        let message;

        switch (user.subscriptionStatus) {
            case "trial": {
                // Handle trial users - if no endDate, assume unlimited trial
                if (!user.endDate) {
                    message = `🎉 You are in trial period\nYou can use all features during your trial period. After trial ends, you'll need to subscribe to continue using the bot.`;
                } else {
                    const daysLeft = Math.ceil((user.endDate - new Date()) / (1000 * 60 * 60 * 24));
                    if (daysLeft > 0) {
                        message = `🎉 You are in trial period\n${daysLeft} days remaining in your free trial.\n\nYou can use all features during this period. After trial ends, you'll need to subscribe to continue using the bot.`;
                    } else {
                        message = `❌ Your trial has expired\n\nYour feeds will continue to be saved but won't receive new job notifications until you reactivate your subscription.\n\nSubscribe for $4.99 to get 30 days of full access. Click the button below to subscribe.`;
                    }
                }
                break;
            }
            case "paid":
                message = `✅ You have an active subscription\nYour subscription will renew on ${user.endDate.toLocaleDateString()}.\n\nThank you for supporting us!`;
                break;
            case "expired":
                message = `❌ Your subscription has expired\n\nYour feeds will continue to be saved but won't receive new job notifications until you reactivate your subscription.\n\nSubscribe for $4.99 to get 30 days of full access. Click the button below to subscribe.`;
                break;
        }

        const keyboard = {
            inline_keyboard: [
                [{ text: "💳 Subscribe for $4.99/month", url: `${process.env.LEMON_SQUEEZY_CHECKOUT_URL}?checkout[custom][telegram_id]=${telegramId}` }],
                [{ text: "🔄 Check Subscription", callback_data: "check_subscription" }]
            ]
        };

        return sendTelegramMessage(telegramId, message, keyboard);
    }

    // Start payment process for Vodafone Cash or InstaPay
    static async startLocalPayment(telegramId, paymentMethod) {
        const miniAppUrl = `${process.env.MINI_APP_URL}/subscription-payment?method=${paymentMethod}`;

        const message = `💳 **${paymentMethod.toUpperCase()} Payment**\n\nClick below to complete your payment of 150 EGP for 30 days of premium access.`;

        const keyboard = {
            inline_keyboard: [
                [{
                    text: `📱 Open ${paymentMethod.toUpperCase()} Payment`,
                    web_app: { url: miniAppUrl }
                }],
                [{ text: "⬅️ Back to Payment Options", callback_data: "back_to_subscription" }]
            ]
        };

        return sendTelegramMessage(telegramId, message, keyboard);
    }

    // Process payment transaction submission
    static async processPaymentTransaction(telegramId, paymentMethod, transactionId, transactionData = {}, amount = 150, months = 1) {
        try {
            // Create payment transaction record
            const transaction = new PaymentTransaction({
                telegramId,
                paymentMethod,
                transactionId,
                amount: amount || 150,
                currency: "EGP",
                transactionData,
                status: "pending"
            });

            // Get user
            const user = await User.findOne({ telegramId });
            if (user) {
                transaction.userId = user._id;
            }

            await transaction.save();

            // Send confirmation message to user with status check button
            const finalAmount = amount || 150;
            const monthsInfo = months && months > 1 ? `Duration: ${months} months\n` : '';
            const confirmMessage = `✅ Payment Submitted!\n\nYour payment has been submitted for verification.\n\nTransaction ID: \`${transactionId}\`\nAmount: ${finalAmount} EGP\n${monthsInfo}\nReview time: 5-15 minutes`;

            const confirmKeyboard = {
                inline_keyboard: [
                    [{ text: "🔄 Check Status", callback_data: "check_subscription" }]
                ]
            };

            await sendTelegramMessage(telegramId, confirmMessage, confirmKeyboard);

            // Send notification to admin
            await this.notifyAdmin(transaction);

            return transaction;
        } catch (error) {
            console.error("Error processing payment transaction:", error);
            throw error;
        }
    }

    // Send notification to admin
    static async notifyAdmin(transaction) {
        const adminId = 994779202; // Your admin Telegram ID

        const adminMessage = `💰 **New Payment Transaction**\n\n👤 User ID: \`${transaction.telegramId}\`\n💳 Method: ${transaction.paymentMethod.toUpperCase()}\n🆔 Transaction ID: \`${transaction.transactionId}\`\n💵 Amount: ${transaction.amount} EGP\n⏰ Submitted: ${transaction.createdAt.toLocaleString()}\n\nPlease verify this payment and take appropriate action.`;

        const adminKeyboard = {
            inline_keyboard: [
                [
                    { text: "✅ Approve", callback_data: `approve_${transaction._id}` },
                    { text: "❌ Reject", callback_data: `reject_${transaction._id}` }
                ]
            ]
        };

        return sendTelegramMessage(adminId, adminMessage, adminKeyboard);
    }

    // Approve payment transaction
    static async approvePayment(transactionId, adminId) {
        try {
            const transaction = await PaymentTransaction.findById(transactionId);
            if (!transaction) {
                throw new Error("Transaction not found");
            }

            if (transaction.status !== 'pending') {
                throw new Error("Transaction is not in pending status");
            }

            // Update transaction
            transaction.status = 'approved';
            transaction.processedBy = adminId;
            transaction.processedAt = new Date();
            await transaction.save();

            // Update user subscription - use transaction amount
            const user = await User.findOne({ telegramId: transaction.telegramId });
            if (user) {
                await user.extendSubscription(transaction.amount); // Extend using actual amount paid

                // Update subscription history with payment method
                const lastHistoryEntry = user.subscriptionHistory[user.subscriptionHistory.length - 1];
                if (lastHistoryEntry) {
                    lastHistoryEntry.paymentMethod = transaction.paymentMethod;
                    await user.save();
                }
            }

            // Send success message to user
            const successMessage = `🎉 Payment Approved!\n\nYour subscription is now active.\n\nValid until: ${user.endDate.toLocaleDateString()}\n\nUse /feeds to manage your job feeds.`;

            const successKeyboard = {
                inline_keyboard: [
                    [{ text: "📰 View My Feeds", callback_data: "view_feeds" }]
                ]
            };

            await sendTelegramMessage(transaction.telegramId, successMessage, successKeyboard);

            // Confirm to admin
            const adminConfirmMessage = `✅ **Payment Approved**\n\nUser ${transaction.telegramId} subscription has been activated.\nTransaction ID: \`${transaction.transactionId}\``;

            await sendTelegramMessage(adminId, adminConfirmMessage);

            return transaction;
        } catch (error) {
            console.error("Error approving payment:", error);
            throw error;
        }
    }

    // Reject payment transaction
    static async rejectPayment(transactionId, adminId, reason = "") {
        try {
            const transaction = await PaymentTransaction.findById(transactionId);
            if (!transaction) {
                throw new Error("Transaction not found");
            }

            if (transaction.status !== 'pending') {
                throw new Error("Transaction is not in pending status");
            }

            // Update transaction
            transaction.status = 'rejected';
            transaction.processedBy = adminId;
            transaction.processedAt = new Date();
            transaction.notes = reason;
            await transaction.save();

            // Send rejection message to user
            const rejectMessage = `❌ Payment Rejected\n\nYour payment could not be verified.${reason ? `\n\nReason: ${reason}` : ''}\n\nPlease try again or contact our support team for assistance.`;

            const retryKeyboard = {
                inline_keyboard: [
                    [{ text: "💳 Retry Payment", callback_data: "start_payment" }],
                    [{ text: "❓ Contact Support", callback_data: "help" }]
                ]
            };

            await sendTelegramMessage(transaction.telegramId, rejectMessage, retryKeyboard);

            // Confirm to admin
            const adminConfirmMessage = `❌ **Payment Rejected**\n\nUser ${transaction.telegramId} payment has been rejected.\nTransaction ID: \`${transaction.transactionId}\`\n${reason ? `Reason: ${reason}` : ''}`;

            await sendTelegramMessage(adminId, adminConfirmMessage);

            return transaction;
        } catch (error) {
            console.error("Error rejecting payment:", error);
            throw error;
        }
    }
}

export const handleSubscription = async (messageObj) => {
    return await SubscriptionService.handleSubscriptionCommand(messageObj);
};