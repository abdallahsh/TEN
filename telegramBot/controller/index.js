import { handleMessage, handleCallbackQuery } from "./lib/Telegram.js";
import axiosInstance from "./lib/axios.js";

async function handler(req) {
    try {
        const { body } = req;
        if (!body) {
            console.log("No request body received");
            return { statusCode: 200, body: 'OK' };
        }

        // Handle callback queries
        if (body.callback_query) {
            await handleCallbackQuery(body.callback_query);
            return { statusCode: 200, body: 'OK' };
        }

        // Handle regular messages
        const message = body.message || body.web_app_data;
        if (!message) {
            console.log("No valid message object found in request:", JSON.stringify(body));
            return { statusCode: 200, body: 'OK' };
        }

        await handleMessage(message);
        return { statusCode: 200, body: 'OK' };
    } catch (error) {
        console.error("Error in webhook handler:", error);
        return { statusCode: 500, body: 'Error processing update' };
    }
}

export { handler };