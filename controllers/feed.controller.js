import mongoose from "mongoose";

import Feed from "../models/feed.model.js";
import User from "../models/user.model.js";

const cleanFeedData = (data) => {
  // Remove empty string values from enum fields
  const cleaned = {
    ...data,
    jobFilter: {
      ...data.jobFilter,
      experienceLevel: data.jobFilter.experienceLevel || undefined,
      projectType: data.jobFilter.projectType || undefined,
      paymentDetails: {
        ...data.jobFilter.paymentDetails,
        workType: data.jobFilter.paymentDetails.workType || undefined,
        duration: data.jobFilter.paymentDetails.duration || undefined
      }
    }
  };

  // Remove undefined values
  Object.keys(cleaned.jobFilter).forEach(key => {
    if (cleaned.jobFilter[key] === undefined) {
      delete cleaned.jobFilter[key];
    }
  });

  return cleaned;
};

// Create a new feed
export const createFeed = async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const cleanedData = cleanFeedData(req.body);
        const { title, telegramId, jobFilter, strictMode, titlePrefix, webhookUrl, aiEnabled } = cleanedData;

        // Validation with user-friendly messages
        if (!title?.trim()) {
            return res.status(400).json({
                message: 'Please enter a feed title'
            });
        }
        if (!telegramId) {
            return res.status(400).json({
                message: 'Telegram ID is missing. Please try again or contact support'
            });
        }

        // User lookup with friendly error
        let user = null;
        let retries = 3;
        while (retries > 0 && !user) {
            user = await User.findOne({ telegramId });
            if (!user) {
                await new Promise(r => setTimeout(r, 1000));
                retries--;
            }
        }

        if (!user) {
            try {
                user = await User.create({
                    telegramId,
                    name: `User_${telegramId}`,
                    subscriptionCategory: 'Basic'
                });
            } catch (userError) {
                return res.status(400).json({
                    message: 'Unable to create user profile. Please try again later'
                });
            }
        }

        // Feed creation with validation
        const feedData = {
            title: title.trim(),
            titlePrefix: titlePrefix?.trim() || "🔥",
            webhookUrl: webhookUrl?.trim(),
            aiEnabled: Boolean(aiEnabled),
            user: user._id,
            strictMode: Boolean(strictMode),
            jobFilter: jobFilter
        };

        const feed = await Feed.create([feedData], { session });
        await session.commitTransaction();
        
        res.status(201).json({
            message: "Feed created successfully",
            feed: feed[0]
        });

    } catch (error) {
        await session.abortTransaction();
        console.error('Feed creation error:', error);
        
        // User-friendly error messages for common cases
        let errorMessage = 'Unable to create feed. Please try again';

        if (error.name === 'ValidationError') {
            if (error.errors?.webhookUrl) {
                errorMessage = 'Please enter a valid webhook URL starting with http:// or https://';
            } else if (error.errors?.['jobFilter.requiredSkills']) {
                errorMessage = 'Please select at least one required skill';
            } else {
                errorMessage = 'Please check the form for errors and try again';
            }
        }

        res.status(400).json({
            message: errorMessage
        });
    } finally {
        session.endSession();
    }
};

// Get all feeds
export const getFeeds = async (req, res, next) => {
    try {
        const feeds = await Feed.find().populate("user", "name");

        res.status(200).json({ feeds });

    } catch (error) {
        next(error);
    }
};

// Get a feed by ID

