import { sendTelegramMessage } from "../../utils/messageUtils.js";
import { registerUser, getUserSubscriptionStatus } from "../services/userService.js"; 
import * as feedService from "../services/feedService.js";
import { MESSAGES, KEYBOARDS } from "../../messages.js";
import { handleSubscription } from "../../../subscriptions/services/subscriptionService.js";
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

        case "wallet": {
          try {
            const subscription = await getUserSubscriptionStatus(messageObj.chat.id);

            // subscription is an object: { status: 'trial'|'paid', endDate, daysLeft }
            const isSubscribed = Boolean(
              subscription && (
                String(subscription.status).toLowerCase() === 'paid' ||
                (typeof subscription.daysLeft === 'number' && subscription.daysLeft > 0)
              )
            );

            if (!isSubscribed) {
              await sendTelegramMessage(
                messageObj.chat.id,
                MESSAGES.WALLET.NOT_SUBSCRIBED,
                KEYBOARDS.SUBSCRIPTION(messageObj.chat.id)
              );
            } else {
              await sendTelegramMessage(messageObj.chat.id, MESSAGES.WALLET.COMING_SOON);
            }
          } catch (err) {
            console.error('Error handling /wallet command:', err);
            await sendTelegramMessage(messageObj.chat.id, '❌ Sorry, could not check subscription status. Try again later.');
          }

          return;
        }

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

    // Handle subscription-related callbacks
    if (data === 'check_subscription' || data === 'back_to_subscription') {
      await handleSubscription({ chat: { id: chatId } });
      return;
    }

    // Handle retry payment - open payment miniapp
    if (data === 'start_payment') {
      const miniAppUrl = process.env.MINI_APP_URL + '/subscription';
      const message = `💳 *Start New Payment*\n\nClick below to proceed with payment.`;
      const keyboard = {
        inline_keyboard: [
          [{
            text: "📱 Open Payment",
            web_app: { url: miniAppUrl }
          }]
        ]
      };
      await sendTelegramMessage(chatId, message, keyboard);
      return;
    }

    // Handle contact support - start support conversation
    if (data === 'help') {
      const message = `📞 *Contact Support* \n\nPlease use /help for support. \n\nPlease describe your issue and send it as a message. Our team will get back to you shortly.`;
      // Store in memory/temp that user is in support mode (in real app, use session/state management)
      // For now, we'll just ask user to reply
      await sendTelegramMessage(chatId, message);
      return;
    }

    // Handle admin approval/rejection
    if (data.startsWith('approve_')) {
      const transactionId = data.split('_')[1];
      const { SubscriptionService } = await import("../../../subscriptions/services/subscriptionService.js");

      try {
        await SubscriptionService.approvePayment(transactionId, chatId);
      } catch (error) {
        console.error("Error approving payment:", error);
        await sendTelegramMessage(chatId, `❌ Failed to approve payment: ${error.message}`);
      }
      return;
    }

    // Handle reason selection and execute rejection (CHECK THIS FIRST - must come before 'reject_' check)
    if (data.startsWith('reject_reason_')) {
      const parts = data.split('_');
      const transactionId = parts[2];
      const reasonCode = parts[3];
      const { SubscriptionService } = await import("../../../subscriptions/services/subscriptionService.js");

      // Map reason codes to readable messages
      const reasonMap = {
        'notfound': 'NO Transaction with this ID',
        'incomplete': 'Not Complete amount transferred',
        'duplicate': 'Duplicate payment detected',
        'invalid': 'Invalid account or recipient'
      };
      const reason = reasonMap[reasonCode] || 'Payment verification failed';

      try {
        await SubscriptionService.rejectPayment(transactionId, chatId, reason);
        await sendTelegramMessage(chatId, `✅ Payment rejected with reason: ${reason}`);
      } catch (error) {
        console.error("Error rejecting payment:", error);
        await sendTelegramMessage(chatId, `❌ Failed to reject payment: ${error.message}`);
      }
      return;
    }

    // Handle reject button - show reason options
    if (data.startsWith('reject_')) {
      const transactionId = data.split('_')[1];
      const message = `❌ **Reject Payment**\n\nPlease select a rejection reason:\n\nTransaction ID: \`${transactionId}\``;
      const keyboard = {
        inline_keyboard: [
          [{ text: "No Transaction with this ID", callback_data: `reject_reason_${transactionId}_notfound` }],
          [{ text: "Amount Not Transferred", callback_data: `reject_reason_${transactionId}_incomplete` }],
          [{ text: "Duplicate Payment", callback_data: `reject_reason_${transactionId}_duplicate` }],
          [{ text: "Invalid Account", callback_data: `reject_reason_${transactionId}_invalid` }]
        ]
      };
      await sendTelegramMessage(chatId, message, keyboard);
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

