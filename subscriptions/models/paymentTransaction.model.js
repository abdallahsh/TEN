import mongoose from "mongoose";

const paymentTransactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    telegramId: {
        type: Number,
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ["vodafone_cash", "instapay"],
        required: true
    },
    transactionId: {
        type: String,
        required: true,
        trim: true
    },
    amount: {
        type: Number,
        required: true,
        default: 150 // 150 EG pounds
    },
    currency: {
        type: String,
        default: "EGP"
    },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },
    transactionData: {
        type: mongoose.Schema.Types.Mixed // Store additional transaction details
    },
    processedBy: {
        type: Number, // Admin telegram ID who processed this
        default: null
    },
    processedAt: {
        type: Date,
        default: null
    },
    notes: {
        type: String,
        trim: true
    }
}, { timestamps: true });

// Index for efficient queries
paymentTransactionSchema.index({ telegramId: 1, status: 1 });
paymentTransactionSchema.index({ userId: 1 });
paymentTransactionSchema.index({ createdAt: -1 });

const PaymentTransaction = mongoose.model("PaymentTransaction", paymentTransactionSchema);
export default PaymentTransaction;