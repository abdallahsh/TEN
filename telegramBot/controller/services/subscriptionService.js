import User from "../../../models/user.model.js";
import { MESSAGES, KEYBOARDS } from "../../config/messages.js";
import { sendTelegramMessage } from "../../utils/messageUtils.js";

export const handleSubscription = async (messageObj) => {
    try {
        const user = await User.findOne({ telegramId: messageObj.chat.id });
        if (!user) {
            throw new Error("User not found");
        }

        let message;
        switch (user.subscriptionStatus) {
            case "trial": {
                const daysLeft = Math.ceil((user.endDate - new Date()) / (1000 * 60 * 60 * 24));
                message = MESSAGES.SUBSCRIPTION.TRIAL(daysLeft);
                break;
            }
            case "paid":
                message = MESSAGES.SUBSCRIPTION.PAID(user.endDate);
                break;
            case "expired":
                message = MESSAGES.SUBSCRIPTION.EXPIRED;
                break;
        }

        // Pass the telegramId to generate the correct keyboard
        return sendTelegramMessage(
            messageObj.chat.id, 
            message, 
            KEYBOARDS.SUBSCRIPTION(messageObj.chat.id)
        );
    } catch (error) {
        console.error("Subscription check error:", error);
        throw error;
    }
};
