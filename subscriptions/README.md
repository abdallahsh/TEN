# Subscriptions Module

This module handles subscription payments for the UpGenie Telegram bot, with special support for Egyptian users who can pay using local payment methods.

## Features

### For International Users
- Lemon Squeezy integration (existing functionality)

### For Egyptian Users
- **Vodafone Cash**: Mobile wallet payment
- **InstaPay**: Banking service payment
- **Mini-app Interface**: Step-by-step payment wizard with gamification
- **Admin Approval System**: Manual verification of payments

## Architecture

### Folder Structure
```
subscriptions/
├── models/
│   └── paymentTransaction.model.js    # Payment transaction schema
├── services/
│   └── subscriptionService.js         # Business logic for subscriptions
├── controllers/
│   └── subscriptionController.js      # API endpoints
├── routes/
│   └── subscriptionRoutes.js          # Express routes
├── miniapp/                          # (Moved to client components)
└── index.js                          # Module exports
```

### Database Models

#### PaymentTransaction
- Tracks all local payment attempts
- Stores transaction IDs, amounts, and verification status
- Links to user accounts

#### User Model Updates
- Added `country` field for location detection
- Enhanced phone number validation for Egyptian numbers

## Payment Flow

### Egyptian User Journey
1. User types `/subscription`
2. Bot detects Egyptian user (via phone number or manual setting)
3. Shows payment method options: Lemon Squeezy, Vodafone Cash, InstaPay
4. User selects local payment method
5. Mini-app opens with 3-step wizard:
   - **Step 1**: Confirm payment method selection
   - **Step 2**: Display QR code and account details for transfer
   - **Step 3**: Enter transaction ID/reference number
6. Payment submitted for admin verification
7. Admin receives notification with approve/reject buttons
8. User gets confirmation or rejection message

### Admin Workflow
1. Receives Telegram message with payment details
2. Clicks "Approve" or "Reject" inline buttons
3. Approved payments activate 30-day premium subscription
4. Rejected payments notify user with retry options

## API Endpoints

### POST `/api/subscriptions/process-payment`
Process a payment transaction submission.

**Request Body:**
```json
{
  "telegramId": 123456789,
  "paymentMethod": "vodafone_cash|instapay",
  "transactionId": "TXN123456",
  "transactionData": {}
}
```

### POST `/api/subscriptions/admin-action`
Admin approve/reject payment.

**Request Body:**
```json
{
  "action": "approve|reject",
  "transactionId": "transaction_id",
  "reason": "optional rejection reason"
}
```

### GET `/api/subscriptions/status/:telegramId`
Get user subscription status.

### GET `/api/subscriptions/pending-transactions`
Get all pending transactions (admin).

## Mini-App Features

### UI Components
- **Progress Indicator**: Visual step tracker
- **Gamification**: Animations, stars, rocket icons
- **Responsive Design**: Works on mobile Telegram clients
- **Step-by-Step Wizard**: Clear navigation between steps

### Animations
- Fade-in transitions between steps
- Bounce effects for interactive elements
- Glow effects for active steps
- Smooth progress bar updates

## Configuration

### Environment Variables
```env
MINI_APP_URL=https://your-domain.com
LEMON_SQUEEZY_CHECKOUT_URL=https://checkout.lemonsqueezy.com/...
```

### Payment Details (To Be Updated)
Currently uses placeholder QR codes and account numbers. Update in `subscriptionService.js`:

```javascript
const paymentDetails = {
  vodafone_cash: {
    qrCode: 'https://real-qr-code-url',
    accountNumber: '01234567890',
    accountName: 'Your Company Name'
  },
  instapay: {
    qrCode: 'https://real-qr-code-url',
    accountNumber: '1234567890123456',
    accountName: 'Your Company Name'
  }
};
```

## Country Detection

Currently detects Egyptian users by:
1. Explicit `country` field in user model
2. Egyptian phone number prefixes: `+20`, `010`, `011`, `012`, `015`

To enhance detection, consider:
- IP geolocation
- Telegram user language
- User timezone
- Manual user setting

## Security Considerations

1. **Transaction Validation**: Admin manually verifies all transactions
2. **User Authentication**: Uses Telegram Web App user data
3. **Rate Limiting**: Consider implementing rate limits on payment submissions
4. **Audit Trail**: All transactions logged with admin actions

## Future Enhancements

1. **Automated Verification**: Integration with payment provider APIs
2. **Multi-language Support**: Arabic interface for Egyptian users
3. **Payment Reminders**: Automated follow-ups for pending payments
4. **Analytics**: Payment success rates and user behavior tracking
5. **Bulk Operations**: Admin tools for handling multiple payments

## Testing

### Manual Testing Steps
1. Set user as Egyptian (update user document)
2. Send `/subscription` command
3. Test each payment method selection
4. Complete mini-app flow
5. Verify admin notification
6. Test approve/reject actions

### Unit Tests
Consider adding tests for:
- Payment transaction creation
- Subscription status updates
- Admin action processing
- Country detection logic