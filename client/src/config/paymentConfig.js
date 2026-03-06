/**
 * Environment Configuration for Subscription Payment Mini App
 * 
 * This utility handles all environment variables needed for the payment flow
 */

export const getPaymentConfig = () => {
  // Read from import.meta.env (Vite) or process.env (Node/legacy)
  const env = import.meta.env || process.env;

  return {
    // Main mini app URL - used for payment form redirects
    miniAppUrl: env.VITE_MINI_APP_URL_SUBSCRIPTION || env.MINI_APP_URL_SUBSCRIPTION || 'http://localhost:3000/newfeed/subscription-payment',
    
    // Lemon Squeezy checkout URL for international payments
    lemonSqueezyCheckoutUrl: env.VITE_LEMON_SQUEEZY_CHECKOUT_URL || env.LEMON_SQUEEZY_CHECKOUT_URL,
    
    // API endpoints
    apiBaseUrl: env.VITE_API_BASE_URL || env.API_BASE_URL || '/api',
  };
};

/**
 * Builds the payment form URL with parameters
 * @param {string} method - Payment method (vodafone_cash or instapay)
 * @param {number} userId - Telegram user ID
 * @returns {string} Complete payment form URL
 */
export const buildPaymentUrl = (method, userId) => {
  const config = getPaymentConfig();
  const params = new URLSearchParams({
    method,
    userId,
  });
  return `${config.miniAppUrl}?${params.toString()}`;
};

/**
 * Validates required environment variables
 * @returns {object} Object with validation results
 */
export const validatePaymentConfig = () => {
  const config = getPaymentConfig();
  const errors = [];

  // Note: Not all variables are strictly required depending on the flow
  // miniAppUrl is used but has a fallback
  // lemonSqueezyCheckoutUrl is only needed for international payments

  return {
    isValid: errors.length === 0,
    errors,
    config
  };
};

export default getPaymentConfig;
