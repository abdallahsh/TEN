// services/userService.js
import mongoose from "mongoose";
import User from "../../../models/user.model.js";

export const registerUser = async ({ telegramId, name, subscriptionCategory = "Basic" }) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
        // Check if the user already exists
      let user = await User.findOne({ telegramId });
      if (user) {
        // Optionally, update user details or simply return the existing user.
        return user;
      }
      // Create a new user
      user = await User.create({ telegramId, name, subscriptionCategory });
      await session.commitTransaction();
      session.endSession();

    return user;

  } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  
};

export const getUserSubscriptionStatus = async (telegramId) => {
    try {
        const user = await User.findOne({ telegramId });
        if (!user) {
            throw new Error("User not found");
        }
        
        const daysLeft = user.endDate ? Math.ceil((user.endDate - new Date()) / (1000 * 60 * 60 * 24)) : 0;
        
        return {
            status: user.subscriptionStatus,
            endDate: user.endDate,
            daysLeft
        };
    } catch (error) {
        console.error('Error getting subscription status:', error);
        throw error;
    }
};

// Handle user interactions  "subscriptions"
//
