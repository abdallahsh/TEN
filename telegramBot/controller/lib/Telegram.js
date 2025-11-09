import { sendTelegramMessage } from "../../utils/messageUtils.js";
import { registerUser, getUserSubscriptionStatus } from "../services/userService.js"; 
import * as feedService from "../services/feedService.js";
import { MESSAGES, KEYBOARDS } from "../../messages.js";
import { handleSubscription } from "../services/subscriptionService.js";
import axiosInstance from "./axios.js";

async function handleMessage(messageObj) {
  try {
    if (!messageObj?.chat?.id) {
      console.log("Invalid message object:", JSON.stringify(messageObj));
      return;
    }

    // Validate message object
    if (!messageObj) {
      console.log("Received null or undefined message object");
      return;
    }

    // Handle web app data if present
    if (messageObj.web_app_data) {
      console.log("[Telegram] Processing web app data:", messageObj.web_app_data);
      try {
        const data = JSON.parse(messageObj.web_app_data.data);
        console.log("[Telegram] Parsed web app data:", JSON.stringify(data, null, 2));
        let result;

        if (data.mode === 'edit' && data._id) {
          console.log("[Telegram] Updating feed:", {
            feedId: data._id,
            telegramId: messageObj.chat.id
          });
          
          try {
            result = await feedService.updateFeed(
              data._id,
              {
                title: data.title,
                titlePrefix: data.titlePrefix,
                strictMode: data.strictMode,
                aiEnabled: data.aiEnabled,
                webhookUrl: data.webhookUrl,
                jobFilter: data.jobFilter
              },
              messageObj.chat.id
            );
          } catch (updateError) {
            console.error("[Telegram] Feed update failed:", {
              error: updateError.message,
              stack: updateError.stack,
              feedId: data._id,
              telegramId: messageObj.chat.id
            });
            throw updateError;
          }
          await sendTelegramMessage(
            messageObj.chat.id, 
            `✅ Feed "${result.title}" updated successfully!`
          );
        } else {
          result = await feedService.createNewFeed({
            ...data,
            user: messageObj.chat.id
          });
          await sendTelegramMessage(
            messageObj.chat.id, 
            `✅ Feed "${result.title}" created successfully!`
          );
        }

        // Refresh feeds list
        const feeds = await feedService.getUserFeeds(messageObj.chat.id);
        for (const feed of feeds) {
          await sendTelegramMessage(
            messageObj.chat.id,
            MESSAGES.FEED.formatFeedMessage(feed),
            KEYBOARDS.FEED_ACTIONS(feed)
          );
        }

        return;
      } catch (error) {
        console.error("[Telegram] Web app data processing error:", {
          error: error.message,
          stack: error.stack,
          chatId: messageObj.chat.id,
          data: messageObj.web_app_data
        });
        return sendTelegramMessage(
          messageObj.chat.id, 
          `❌ Failed to ${data?.mode === 'edit' ? 'update' : 'create'} feed: ${error.message}`
        );
      }
    }

    // Safe access to message properties
    const messageText = messageObj?.text ?? "";
    const chatId = messageObj?.chat?.id;

    if (!chatId) {
      console.log("No chat ID found in message:", messageObj);
      return;
    }

    if (messageText.charAt(0) === "/") {
      const [command] = messageText.substr(1).split(" ");
      
      switch (command) {
        case "start":
          try {
            // Prepare user data for registration
            const userData = {
              telegramId: messageObj.chat.id,
              name: `${messageObj.chat.first_name || ""} ${messageObj.chat.last_name || ""}`.trim() || `user-${messageObj.chat.id}`,
              subscriptionCategory: "Basic", // default category
            };
            // Instead of using axios to call your backend, call your local service
            await registerUser(userData);
          } catch (error) {
            console.error("Error creating user:", error.message);
          }

          return sendTelegramMessage(messageObj.chat.id, MESSAGES.WELCOME);
        case "newfeed": {
          // Make sure to use MINI_APP_URL from env instead of constructing it
          const miniAppUrl = process.env.MINI_APP_URL;
          const replyMarkup = {
            inline_keyboard: [
              [
                {
                  text: "📝 Create New Feed",
                  web_app: { url: miniAppUrl },
                },
              ],
            ],
          };
          return sendTelegramMessage(
            messageObj.chat.id, 
            "Click below to create a new feed. You can customize all job filtering options. 🎯",
            replyMarkup
          );
        }
        case "feeds": {
          const feeds = await feedService.getUserFeeds(messageObj.chat.id);
          if (feeds.length === 0) {
            return sendTelegramMessage(messageObj.chat.id, MESSAGES.FEED.NO_FEEDS);
          }
          
          // Send individual message for each feed
          for (const feed of feeds) {
            await sendTelegramMessage(
              messageObj.chat.id,
              MESSAGES.FEED.formatFeedMessage(feed),
              KEYBOARDS.FEED_ACTIONS(feed)
            );
          }
          return;
        }
        case "help":
          return sendTelegramMessage(messageObj.chat.id, MESSAGES.HELP);
        
        case "subscription":
          return handleSubscription(messageObj);

        default:
          return sendTelegramMessage(messageObj.chat.id, "Unknown command. Try /help for more information.");
      }
    } else {
      return sendTelegramMessage(messageObj.chat.id, "I didn't understand that. Use /help for assistance.");
    }
  } catch (error) {
    console.error("Error handling message:", error);
    // Try to send error message if possible
    if (messageObj?.chat?.id) {
      await sendTelegramMessage(messageObj.chat.id, "Sorry, an error occurred while processing your message.");
    }
  }
}

export { handleMessage };

export async function handleCallbackQuery(callbackQuery) {
  const chatId = callbackQuery.message.chat.id;
  const data = callbackQuery.data;

  try {
    // Acknowledge the callback query first to remove loading state
    await axiosInstance.post("answerCallbackQuery", {
      callback_query_id: callbackQuery.id
    });

    if (data === 'check_subscription') {
      const subInfo = await getUserSubscriptionStatus(chatId);
      let message = '';

      switch (subInfo.status) {
        case 'trial':
          message = MESSAGES.SUBSCRIPTION.TRIAL(subInfo.daysLeft);
          break;
        case 'paid':
          message = MESSAGES.SUBSCRIPTION.PAID(subInfo.endDate);
          break;
        case 'expired':
          message = MESSAGES.SUBSCRIPTION.EXPIRED;
          break;
        default:
          message = '❌ Unknown subscription status. Please contact support.';
      }

      // Pass chatId to generate keyboard with correct telegramId
      await sendTelegramMessage(chatId, message, KEYBOARDS.SUBSCRIPTION(chatId));
      return;
    }

    const action = data.charAt(0);
    const feedId = data.slice(1);

    switch (action) {
      case 't': // toggle
        const updatedFeed = await feedService.toggleFeedStatus(feedId);
        await sendTelegramMessage(
          chatId,
          `Feed "${updatedFeed.title}" ${updatedFeed.isActive ? '▶️ resumed' : '⏸️ paused'} successfully!`
        );
        break;

      case 'd': // delete
        const deletedFeed = await feedService.deleteFeed(feedId);
        await sendTelegramMessage(
          chatId,
          `Feed "${deletedFeed.title}" 🗑️ deleted successfully!`
        );
        break;

      default:
        await sendTelegramMessage(chatId, '❌ Invalid action');
    }
  } catch (error) {
    console.error('Error handling callback query:', error);
    await sendTelegramMessage(
      chatId, 
      '❌ Sorry, something went wrong. Please try again or use /help for support.'
    );
  }
}

