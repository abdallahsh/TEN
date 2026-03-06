import mongoose from "mongoose";

const feedSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Feed title is required"],
        trim: true,
        minLength: [3, "Title must be at least 3 characters"],
        maxLength: [100, "Title must not exceed 100 characters"]
    },
    titlePrefix: {
        type: String,
        default: "🔔", // Default emoji prefix
        trim: true,
        maxLength: 50
    },
    isActive: {  // Using boolean for faster queries
        type: Boolean,
        default: true
    },
    isSubscribing : { 
        type: Boolean,
        default: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    // Feed Configuration
    strictMode: {
        type: Boolean,
        default: false
    },
    jobFilter: {
        type: Object,
        default: {} // All filter fields will be optional
    },

    aiEnabled: {
        type: Boolean,
        default: false,
        description: "Enable AI analysis for jobs in this feed"
    }

}, { timestamps: true });

// Add compound index for active and subscribing feeds
feedSchema.index({ isActive: 1, isSubscribing: 1 });

const Feed = mongoose.model("Feed", feedSchema);
export default Feed;


