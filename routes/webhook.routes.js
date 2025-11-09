import express from 'express';
import User from '../models/user.model.js';
import { sendTelegramMessage } from '../telegramBot/utils/messageUtils.js';
import { MESSAGES, KEYBOARDS } from '../telegramBot/config/messages.js';

const router = express.Router();

router.post('/lemon-squeezy', async (req, res) => {
    try {
        const { meta, data } = req.body;
        
        // Only process order_created events
        if (meta.event_name !== 'order_created') {
            return res.json({ success: true, message: 'Event ignored' });
        }

        // Verify payment status
        if (data.attributes.status !== 'paid') {
            return res.json({ success: true, message: 'Order not paid' });
        }

        const telegramId = meta.custom_data?.telegram_id;
        if (!telegramId) {
            throw new Error('No Telegram ID in webhook data');
        }

        // Find and update user
        const user = await User.findOne({ telegramId: parseInt(telegramId) });
        if (!user) {
            throw new Error('User not found');
        }

        // Update user subscription
        await user.extendSubscription();

        // Send confirmation message to user
        await sendTelegramMessage(
            telegramId,
            `✅ Thank you for subscribing to UpGenie Premium!
            
Your subscription has been activated and will expire on ${user.endDate.toLocaleDateString()}.`,
            KEYBOARDS.SUBSCRIPTION(telegramId)
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(400).json({ 
            success: false, 
            error: error.message 
        });
    }
});

export default router;
