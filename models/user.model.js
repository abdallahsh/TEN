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
    subscriptionStatus: {
        type: String,
        enum: ["trial", "paid", "expired"],
        default: "trial"
    },
    endDate: {
        type: Date,
        default: function() {
            return new Date(Date.now() + 10 * 24 * 60 * 60 * 1000); // 10 days for trial
        }
    },
    lastPaymentDate: {
        type: Date
    }
}, { timestamps: true });

// Add method to extend subscription
userSchema.methods.extendSubscription = async function() {
    const currentDate = new Date();
    
    // If subscription is expired or trial, start from current date
    // If subscription is active, add 30 days to current end date
    const newEndDate = this.subscriptionStatus === 'paid' && this.endDate > currentDate
        ? new Date(this.endDate.getTime() + 30 * 24 * 60 * 60 * 1000)
        : new Date(currentDate.getTime() + 30 * 24 * 60 * 60 * 1000);

    this.subscriptionStatus = "paid";
    this.endDate = newEndDate;
    this.lastPaymentDate = currentDate;
    
    await this.save();
    return this;
};

const User = mongoose.model("User", userSchema);
export default User;
