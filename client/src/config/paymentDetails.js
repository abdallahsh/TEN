/**
 * Payment Details Configuration
 * Centralized configuration for payment methods and QR codes
 */

const PAYMENT_DETAILS = {
  vodafone_cash: {
    // Use relative path that works from public folder
    qrCode: '/assets/images/Vodafone_qr.jpg',
    accountNumber: 'http://vf.eg/vfcash?id=mt&qrId=eEauTy',
    accountName: 'UpGenie Services',
    instructions: 'Open Vodafone Cash app, scan QR or send to this number',
    displayNumber: '',
    methodLabel: 'Vodafone Cash',
    icon: '📱',
    color: 'orange',
    currency: 'EGP'
  },
  instapay: {
    // Use relative path that works from public folder
    qrCode: '/assets/images/InstaPay_qr.jpg',
    accountNumber: 'https://ipn.eg/S/m.allama/instapay/2RxD6h',
    accountName: 'UpGenie Services',
    instructions: 'Use InstaPay app or website to transfer funds',
    displayNumber: 'InstaPay Link',
    methodLabel: 'InstaPay',
    icon: '🏦',
    color: 'purple',
    currency: 'EGP'
  }
};

/**
 * Get payment details for a specific method
 * @param {string} method - Payment method ID (vodafone_cash or instapay)
 * @returns {object} Payment details
 */
export const getPaymentDetails = (method) => {
  if (!PAYMENT_DETAILS[method]) {
    throw new Error(`Invalid payment method: ${method}`);
  }
  return PAYMENT_DETAILS[method];
};

/**
 * Get all available payment methods
 * @returns {array} Array of payment method objects
 */
export const getPaymentMethods = () => {
  return Object.entries(PAYMENT_DETAILS).map(([id, details]) => ({
    id,
    ...details
  }));
};

/**
 * Validate QR code image exists
 * Note: This is a client-side check and may not work in all environments
 * @param {string} imagePath - Path to the image
 * @returns {Promise<boolean>}
 */
export const validateQRCodeImage = async (imagePath) => {
  try {
    const response = await fetch(imagePath, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    console.error(`Failed to validate QR code image: ${imagePath}`, error);
    return false;
  }
};

export default PAYMENT_DETAILS;
