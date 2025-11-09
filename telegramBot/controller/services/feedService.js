import mongoose from "mongoose";
import Feed from "../../../models/feed.model.js";
import User from "../../../models/user.model.js";

// Create a new feed
const createNewFeed = async ({ title, user, jobFilter }) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // Check if user exists
        const userExists = await User.findById(user);
        if (!userExists) {
            throw new Error("User not found");
        }

        // Create a new feed
        const feed = await Feed.create([{ title, user, jobFilter }], { session });

        await session.commitTransaction();
        session.endSession();

        return feed;

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};

// Get all user's feeds
const getUserFeeds = async (userId) => {
    try {
        // Check if user exists
        const userExists = await User.findOne({ telegramId: userId });

        if (!userExists) {
            throw new Error("User not found");
        }
        return await Feed.find({ user: userExists._id });
    } catch (error) {
        throw error;
    }
};

// Add new utility function to get full feed ID
const getFeedById = async (shortId) => {
    try {
        // Find all feeds and filter by ID suffix
        const feeds = await Feed.find();
        const feed = feeds.find(f => f._id.toString().endsWith(shortId));
        
        if (!feed) {
            throw new Error("Feed not found");
        }
        return feed;
    } catch (error) {
        throw error;
    }
};

// Update feed function
const updateFeed = async (feedId, updateData, telegramId) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const user = await User.findOne({ telegramId });
        if (!user) throw new Error('User not found');

        const feed = await Feed.findById(feedId);
        if (!feed) throw new Error('Feed not found');

        Object.assign(feed, updateData);
        const updatedFeed = await feed.save({ session });
        
        await session.commitTransaction();
        return updatedFeed;

    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};

// Update toggle function to use getFeedById
const toggleFeedStatus = async (shortId) => {
    try {
        const feed = await getFeedById(shortId);
        feed.isActive = !feed.isActive;
        await feed.save();
        return feed;
    } catch (error) {
        throw error;
    }
};

// Update delete function to use getFeedById
const deleteFeed = async (shortId) => {
    try {
        const feed = await getFeedById(shortId);
        await Feed.findByIdAndDelete(feed._id);
        return feed;
    } catch (error) {
        throw error;
    }
};

// Single export statement for all functions
export {
    createNewFeed,
    getUserFeeds,
    getFeedById,
    updateFeed,
    toggleFeedStatus,
    deleteFeed
};