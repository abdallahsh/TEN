import express from "express";
import { SubscriptionController } from "../controllers/subscriptionController.js";

const router = express.Router();

// Process payment transaction
router.post('/process-payment', SubscriptionController.processPaymentTransaction);

// Admin actions (approve/reject payments)
router.post('/admin-action', SubscriptionController.handleAdminAction);

// Get subscription status
router.get('/status/:telegramId', SubscriptionController.getSubscriptionStatus);

// Get pending transactions (admin)
router.get('/pending-transactions', SubscriptionController.getPendingTransactions);

// Update user country (from miniapp)
router.post('/update-country', SubscriptionController.updateUserCountry);

export default router;