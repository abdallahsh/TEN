import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    telegramId: {
        type: Number,
        required: [true, "Telegram ID is required"],
        unique: true
    },
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true
    },
    country: {
        type: String,
        trim: true,
        default: null // Will be detected later or set manually
    },
    phoneNumber: {
        type: String,
        trim: true
    },
    subscriptionStatus: {
        type: String,
        enum: ["trial", "paid"],
        default: "trial"
    },
    endDate: {
        type: Date,
        default: null // Trial users have no expiration
    },
    lastPaymentDate: {
        type: Date
    },
    bonus: {
        type: Number,
        default: 0,
        min: 0
    },
    subscriptionHistory: [{
        type: {
            type: String,
            enum: ["trial", "paid"],
            required: true
        },
        startDate: {
            type: Date,
            required: true
        },
        endDate: {
            type: Date
        },
        paymentAmount: {
            type: Number,
            min: 0
        },
        paymentDate: {
            type: Date
        },
        paymentMethod: {
            type: String,
            enum: ["lemon_squeezy", "Vodafone_cash", "instaPay"]

        }
    }],
    bonusHistory: [{
        type: {
            type: String,
            enum: ["review_bonus", "referral_bonus", "other"],
            required: true
        },
        description: {
            type: String,
            required: true
        },
        daysGranted: {
            type: Number,
            min: 0
        },
        grantedDate: {
            type: Date,
            default: Date.now
        },
        reviewUrl: String, // For review bonuses
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        }
    }]
}, { timestamps: true });

// Add method to extend subscription
userSchema.methods.extendSubscription = async function(paymentAmount = 4.99) {
    const currentDate = new Date();
    
    // If subscription is active paid, add 30 days to current end date
    // Otherwise (trial or expired), start from current date
    const newEndDate = this.subscriptionStatus === 'paid' && this.endDate && this.endDate > currentDate
        ? new Date(this.endDate.getTime() + 30 * 24 * 60 * 60 * 1000)
        : new Date(currentDate.getTime() + 30 * 24 * 60 * 60 * 1000);

    // Add to subscription history
    this.subscriptionHistory.push({
        type: 'paid',
        startDate: currentDate,
        endDate: newEndDate,
        paymentAmount: paymentAmount,
        paymentDate: currentDate
    });

    this.subscriptionStatus = "paid";
    this.endDate = newEndDate;
    this.lastPaymentDate = currentDate;
    
    await this.save();
    return this;
};

// Add method to claim bonus
userSchema.methods.claimReviewBonus = async function(reviewUrl = null) {
    const currentDate = new Date();
    
    // Check if user already has a pending or approved review bonus
    const existingBonus = this.bonusHistory.find(b => 
        b.type === 'review_bonus' && (b.status === 'pending' || b.status === 'approved')
    );
    
    if (existingBonus) {
        throw new Error('You already have a pending or approved review bonus');
    }

    // Add bonus to history
    this.bonusHistory.push({
        type: 'review_bonus',
        description: 'Trustpilot review bonus - 10 days premium',
        daysGranted: 10,
        grantedDate: currentDate,
        reviewUrl: reviewUrl,
        status: 'pending'
    });

    await this.save();
    return this;
};

// Add method to approve bonus (admin function)
userSchema.methods.approveReviewBonus = async function(bonusId) {
    const bonus = this.bonusHistory.id(bonusId);
    if (!bonus || bonus.type !== 'review_bonus') {
        throw new Error('Bonus not found or not a review bonus');
    }

    if (bonus.status !== 'pending') {
        throw new Error('Bonus is not in pending status');
    }

    const currentDate = new Date();
    const bonusEndDate = new Date(currentDate.getTime() + bonus.daysGranted * 24 * 60 * 60 * 1000);

    // Extend subscription
    const newEndDate = this.subscriptionStatus === 'paid' && this.endDate && this.endDate > currentDate
        ? new Date(this.endDate.getTime() + bonus.daysGranted * 24 * 60 * 60 * 1000)
        : new Date(currentDate.getTime() + bonus.daysGranted * 24 * 60 * 60 * 1000);

    // Add to subscription history
    this.subscriptionHistory.push({
        type: 'paid',
        startDate: currentDate,
        endDate: bonusEndDate,
        paymentAmount: 0, // Bonus is free
        paymentDate: currentDate,
        paymentMethod: 'bonus'
    });

    this.subscriptionStatus = "paid";
    this.endDate = newEndDate;
    bonus.status = 'approved';
    this.bonus += bonus.daysGranted; // Track total bonus days earned

    await this.save();
    return { user: this, bonusEndDate };
};

const User = mongoose.model("User", userSchema);
export default User;
