import User from "../models/user.model.js";

export const generateCheckoutUrl = (telegramId) => {
    const baseUrl = process.env.LEMON_SQUEEZY_CHECKOUT_URL;
    return `${baseUrl}?checkout[custom][telegram_id]=${telegramId}`;
};

export const handleSubscriptionWebhook = async (payload) => {
    try {
        const { event_name, data } = payload;
        if (event_name !== 'order_created') return;

        const telegramId = data.custom_data?.telegram_id;
        if (!telegramId) throw new Error('No Telegram ID in webhook data');

        const user = await User.findOne({ telegramId: parseInt(telegramId) });
        if (!user) throw new Error('User not found');

        // Extract payment amount from the order data
        const paymentAmount = data.total / 100; // Lemon Squeezy amounts are in cents

        await user.extendSubscription(paymentAmount);
        return user;
    } catch (error) {
        console.error('Subscription webhook error:', error);
        throw error;
    }
};
