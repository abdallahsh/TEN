# Payment Mini App Environment Variables

## Configuration Guide

This file documents all environment variables used by the Subscription Payment Mini App.

### Required Variables

#### `VITE_MINI_APP_URL_SUBSCRIPTION` (Vite) or `MINI_APP_URL_SUBSCRIPTION` (Node)
- **Description**: The base URL for the subscription payment mini app
- **Example**: `http://localhost:3000/newfeed/subscription-payment`
- **Used For**: Building payment form URLs, redirects
- **Default Fallback**: `http://localhost:3000/newfeed/subscription-payment`

### Optional Variables

#### `VITE_LEMON_SQUEEZY_CHECKOUT_URL` (Vite) or `LEMON_SQUEEZY_CHECKOUT_URL` (Node)
- **Description**: Lemon Squeezy checkout URL for international payments
- **Example**: `https://checkout.lemonsqueezy.com/...`
- **Used For**: International payment processing (non-Egyptian users)
- **Default Fallback**: None (feature requires explicit configuration)

#### `VITE_API_BASE_URL` (Vite) or `API_BASE_URL` (Node)
- **Description**: Base URL for API endpoints
- **Example**: `http://localhost:3000/api`
- **Used For**: API calls to payment endpoints
- **Default Fallback**: `/api`

## Setup Instructions

### For Vite Projects (.env.local)

```env
# Payment Mini App Configuration
VITE_MINI_APP_URL_SUBSCRIPTION=http://localhost:3000/newfeed/subscription-payment

# International Payments (Optional)
VITE_LEMON_SQUEEZY_CHECKOUT_URL=https://checkout.lemonsqueezy.com/...

# API Configuration
VITE_API_BASE_URL=http://localhost:3000/api
```

### For Node/Backend (.env or .env.local)

```env
# Payment Mini App Configuration
MINI_APP_URL_SUBSCRIPTION=http://localhost:3000/newfeed/subscription-payment

# International Payments (Optional)
LEMON_SQUEEZY_CHECKOUT_URL=https://checkout.lemonsqueezy.com/...

# API Configuration
API_BASE_URL=http://localhost:3000/api
```

## Usage in Components

### In React Components

```jsx
import { getPaymentConfig, buildPaymentUrl } from '@/config/paymentConfig';

// Get all payment configuration
const config = getPaymentConfig();

// Build a payment URL
const paymentUrl = buildPaymentUrl('vodafone_cash', userId);
```

### In Network Requests

```jsx
import { getPaymentConfig } from '@/config/paymentConfig';

const config = getPaymentConfig();
const response = await fetch(`${config.apiBaseUrl}/subscriptions/process-payment`, {
  method: 'POST',
  body: JSON.stringify(data)
});
```

## Environment-Specific Configurations

### Development
```env
VITE_MINI_APP_URL_SUBSCRIPTION=http://localhost:3000/newfeed/subscription-payment
VITE_API_BASE_URL=http://localhost:3000/api
```

### Production
```env
VITE_MINI_APP_URL_SUBSCRIPTION=https://yourdomain.com/newfeed/subscription-payment
VITE_LEMON_SQUEEZY_CHECKOUT_URL=https://checkout.lemonsqueezy.com/your-url
VITE_API_BASE_URL=https://yourdomain.com/api
```

## Important Notes

1. **Vite Prefix**: In Vite projects, environment variables must be prefixed with `VITE_` to be exposed to the client
2. **Node Projects**: Server-side variables don't require a prefix but must be explicitly exported
3. **Security**: Never expose sensitive tokens in client-side environment variables
4. **Fallbacks**: All configuration has sensible fallbacks for development
5. **Type Safety**: Use the provided utility functions for type-safe access

## Troubleshooting

### Environment variables not loading?
1. Check file name matches `.env.local` or `.env.development`
2. Ensure `VITE_` prefix for Vite projects
3. Restart dev server after changing env vars
4. Check browser DevTools > Console for errors

### Payment URLs not working?
1. Verify `MINI_APP_URL_SUBSCRIPTION` is correct
2. Check network tab in DevTools for actual URLs being called
3. Ensure API endpoint is accessible
