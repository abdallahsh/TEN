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

        // Check feed limits based on subscription status
        const feedCount = await Feed.countDocuments({ user: user._id });
        const now = new Date();
        if (user.endDate && user.endDate < now) {
            return res.status(400).json({ message: 'Your subscription has expired. Please renew to create feeds.' });
        } else if (feedCount >= 5) {
            return res.status(400).json({ message: 'You have reached the maximum number of feeds (5). Please delete some feeds to create new ones.' });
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

// Activate a feed (for expired paid users to switch active feed)
export const activateFeed = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { telegramId } = req.body;

        if (!telegramId) {
            return res.status(400).json({
                message: 'Telegram ID is missing'
            });
        }

        // Find the user
        const user = await User.findOne({ telegramId });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if user can activate feeds (expired paid user)
        const now = new Date();
        const canActivate = user.subscriptionStatus === 'paid' && user.endDate && user.endDate < now;
        if (!canActivate) {
            return res.status(403).json({
                message: 'Only expired paid users can activate feeds'
            });
        }

        // Find the feed
        const feed = await Feed.findOne({ _id: id, user: user._id });
        if (!feed) {
            return res.status(404).json({ message: "Feed not found" });
        }

        // Deactivate all user's feeds, then activate this one
        await Feed.updateMany({ user: user._id }, { isSubscribing: false });
        await Feed.updateOne({ _id: id }, { isSubscribing: true });

        res.status(200).json({
            message: "Feed activated successfully",
            feed: { ...feed.toObject(), isSubscribing: true }
        });

    } catch (error) {
        next(error);
    }
};

// Get a feed by ID

