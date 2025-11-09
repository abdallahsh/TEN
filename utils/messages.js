export const MESSAGES = {
    TRIAL_ENDING: "Your free trial will end in 3 days. Subscribe now to continue using our service!",
    SUBSCRIPTION_ENDING: "Your subscription will end in 3 days. Please renew to maintain uninterrupted service."
};

export async function sendUserMessage(telegramId, message) {
    try {
        // TODO: Implement your Telegram bot message sending logic here
        console.log(`Sending to ${telegramId}: ${message}`);
    } catch (error) {
        console.error('Error sending message:', error);
    }
}
