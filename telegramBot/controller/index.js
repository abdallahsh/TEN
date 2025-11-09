import { handleMessage, handleCallbackQuery } from "./lib/Telegram.js";
import axiosInstance from "./lib/axios.js";

async function handler(req) {
    try {
        const { body } = req;
        if (!body) {
            console.log("No request body received");
            return;
        }

        // Handle callback queries
        if (body.callback_query) {
            return await handleCallbackQuery(body.callback_query);
        }

        // Handle regular messages
        const message = body.message || body.web_app_data;
        if (!message) {
            console.log("No valid message object found in request:", JSON.stringify(body));
            return;
        }

        await handleMessage(message);
    } catch (error) {
        console.error("Error in webhook handler:", error);
        return { statusCode: 500, body: 'Error processing update' };
    }
}

export { handler };