import { SubscriptionService } from "../services/subscriptionService.js";
import PaymentTransaction from "../models/paymentTransaction.model.js";
import User from "../../models/user.model.js";

export class SubscriptionController {
    // Handle subscription command
    static async handleSubscription(messageObj) {
        try {
            return await SubscriptionService.handleSubscriptionCommand(messageObj);
        } catch (error) {
            console.error("Error handling subscription:", error);
            const { sendTelegramMessage } = await import("../../utils/messageUtils.js");
            return sendTelegramMessage(
                messageObj.chat.id,
                "Sorry, an error occurred while processing your subscription request. Please try again later."
            );
        }
    }

    // Handle payment method selection
    static async handlePaymentMethod(messageObj, paymentMethod) {
        try {
            return await SubscriptionService.startLocalPayment(messageObj.chat.id, paymentMethod);
        } catch (error) {
            console.error("Error handling payment method:", error);
            const { sendTelegramMessage } = await import("../../utils/messageUtils.js");
            return sendTelegramMessage(
                messageObj.chat.id,
                "Sorry, an error occurred while processing your payment request. Please try again."
            );
        }
    }

    // Process payment transaction submission
    static async processPaymentTransaction(req, res) {
        try {
            const { telegramId, paymentMethod, transactionId, transactionData, amount, months } = req.body;

            console.log("[SubscriptionController] Processing payment transaction:", {
                telegramId,
                paymentMethod,
                transactionId,
                amount,
                months
            });

            if (!telegramId || !paymentMethod || !transactionId) {
                console.error("[SubscriptionController] Missing required fields");
                return res.status(400).json({
                    success: false,
                    message: "Missing required fields: telegramId, paymentMethod, transactionId"
                });
            }

            console.log("[SubscriptionController] Calling SubscriptionService.processPaymentTransaction");

            const transaction = await SubscriptionService.processPaymentTransaction(
                telegramId,
                paymentMethod,
                transactionId,
                transactionData,
                amount,
                months
            );

            console.log("[SubscriptionController] Transaction created successfully:", transaction._id);

            res.json({
                success: true,
                message: "Payment transaction submitted successfully",
                transaction: {
                    id: transaction._id,
                    status: transaction.status,
                    createdAt: transaction.createdAt
                }
            });
        } catch (error) {
            console.error("Error processing payment transaction:", error);
            res.status(500).json({
                success: false,
                message: "Failed to process payment transaction",
                error: error.message
            });
        }
    }

    // Handle admin approval/rejection
    static async handleAdminAction(req, res) {
        try {
            const { action, transactionId, reason } = req.body;
            const adminId = req.body.adminId || 994779202; // Default admin ID

            if (!action || !transactionId) {
                return res.status(400).json({
                    success: false,
                    message: "Missing required fields: action, transactionId"
                });
            }

            let result;
            if (action === 'approve') {
                result = await SubscriptionService.approvePayment(transactionId, adminId);
            } else if (action === 'reject') {
                result = await SubscriptionService.rejectPayment(transactionId, adminId, reason);
            } else {
                return res.status(400).json({
                    success: false,
                    message: "Invalid action. Must be 'approve' or 'reject'"
                });
            }

            res.json({
                success: true,
                message: `Payment ${action}d successfully`,
                transaction: result
            });
        } catch (error) {
            console.error("Error handling admin action:", error);
            res.status(500).json({
                success: false,
                message: "Failed to process admin action",
                error: error.message
            });
        }
    }

    // Get user subscription status
    static async getSubscriptionStatus(req, res) {
        try {
            console.log('Getting subscription status for:', req.params.telegramId);
            const { telegramId } = req.params;

            if (!telegramId) {
                return res.status(400).json({
                    success: false,
                    message: "Telegram ID is required"
                });
            }

            const status = await SubscriptionService.getSubscriptionStatus(parseInt(telegramId));
            console.log('Subscription status retrieved:', status);

            res.json({
                success: true,
                data: status
            });
        } catch (error) {
            console.error("Error getting subscription status:", error);
            res.status(500).json({
                success: false,
                message: "Failed to get subscription status",
                error: error.message
            });
        }
    }

    // Get pending transactions for admin
    static async getPendingTransactions(req, res) {
        try {
            const transactions = await PaymentTransaction.find({ status: 'pending' })
                .populate('userId', 'name telegramId')
                .sort({ createdAt: -1 })
                .limit(50);

            res.json({
                success: true,
                data: transactions
            });
        } catch (error) {
            console.error("Error getting pending transactions:", error);
            res.status(500).json({
                success: false,
                message: "Failed to get pending transactions",
                error: error.message
            });
        }
    }

    // Update user country (called from miniapp)
    static async updateUserCountry(req, res) {
        try {
            const { telegramId, country } = req.body;

            if (!telegramId || !country) {
                return res.status(400).json({
                    success: false,
                    message: "Telegram ID and country are required"
                });
            }

            const user = await User.findOne({ telegramId });
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }

            user.country = country;
            await user.save();

            res.json({
                success: true,
                message: "User country updated successfully"
            });
        } catch (error) {
            console.error("Error updating user country:", error);
            res.status(500).json({
                success: false,
                message: "Failed to update user country",
                error: error.message
            });
        }
    }
}
