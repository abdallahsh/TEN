import mongoose from "mongoose";
import User from "../models/user.model.js";

// Register a new user when they start the bot
export const createUser = async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { telegramId, name, phoneNumber, subscribtionCategory } = req.body;

        // Check if user already exists
        let user = await User.findOne({ telegramId });

        if (user) {
            return res.status(400).json({ message: "User already exists" });
        }

        if (!user) {
            // Create a new user with subscription history
            const userData = {
                telegramId,
                name,
                phoneNumber,
                subscribtionCategory,
                subscriptionHistory: [{
                    type: 'trial',
                    startDate: new Date()
                }]
            };
            user = await User.create([userData], { session });
        }

        await session.commitTransaction();
        session.endSession();

        res.status(201).json({ message: "User registered successfully", user });

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        next(error);
    }
};

// Handle user interactions like "/subscriptions"
export const getUser = async (req, res, next) => {
    try {
        const { telegramId, command } = req.body;

        // Find the user by Telegram ID
        const user = await User.findOne({ telegramId });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        let responseMessage = "";

        switch (command) {
            case "/subscriptions":
                responseMessage = "Here are your subscriptions...";
                break;
            case "/profile":
                responseMessage = `Your profile:\nName: ${user.name}\nID: ${user.telegramId}`;
                break;
            default:
                responseMessage = "Unknown command!";
        }

        res.status(200).json({ message: responseMessage });

    } catch (error) {
        next(error);
    }
};
