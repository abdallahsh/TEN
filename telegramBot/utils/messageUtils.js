import axiosInstance from "../controller/lib/axios.js";

export const sendTelegramMessage = async (chatId, text, replyMarkup = {}) => {
  try {
    return await axiosInstance.post("sendMessage", {
      chat_id: chatId,
      text,
      reply_markup: JSON.stringify(replyMarkup),
    });
  } catch (error) {
    console.error("Error sending message:", error.response?.data || error.message);
  }
};
