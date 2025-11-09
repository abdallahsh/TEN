import axiosInstance from "../telegramBot/controller/lib/axios.js";
import { delay } from '../utils/common.js';

class TelegramSender {
    constructor() {
        this.MESSAGE_DELAY = 200;
        this.MAX_RETRIES = 2;
        this.RETRY_DELAY = 1000;
    }

    async sendMessage(telegramId, messageText, jobUrl, titlePrefix = '') {
        let retries = 0;
        while (retries <= this.MAX_RETRIES) {
            try {
                const response = await axiosInstance.post("sendMessage", {
                    chat_id: telegramId,
                    text: `${titlePrefix}${messageText}`,
                    parse_mode: "HTML",
                    disable_web_page_preview: true,
                    reply_markup: {
                        inline_keyboard: [[
                            { text: "View Details & Apply ➡️", url: jobUrl }
                        ]]
                    }
                });

                if (response?.data?.ok) {
                    return true;
                }
                throw new Error('Telegram API error');

            } catch (error) {
                retries++;
                if (retries <= this.MAX_RETRIES) {
                    console.log(`Retrying message send (${retries}/${this.MAX_RETRIES})...`);
                    await delay(this.RETRY_DELAY * retries);
                    continue;
                }
                console.error(`Failed to send message to ${telegramId}:`, error.message);
                throw error;
            }
        }
        return false;
    }

    async delay(ms = this.MESSAGE_DELAY) {
        return delay(ms);
    }
}

export default new TelegramSender();
