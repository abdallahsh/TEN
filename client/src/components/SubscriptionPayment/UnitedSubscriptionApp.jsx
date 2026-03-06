/**
 * UnitedSubscriptionApp
 * 
 * Main orchestrator for the Telegram Mini App payment flow.
 * Manages the 3-step payment process and enforces Telegram-only execution.
 * 
 * Flow:
 * Step 1: User selects payment method (Vodafone Cash or InstaPay)
 * Step 2: Display payment details (QR code, account number, instructions)
 * Step 3: User enters transaction ID for verification
 * Step 4: Success confirmation
 * 
 * Security:
 * - Only runs inside Telegram WebApp (enforced at startup)
 * - Calls Telegram.WebApp.ready() to signal app initialization
 * - Uses Telegram user ID for identity verification
 */

import React, { useState, useEffect } from 'react';
import { Box, VStack, Text, useToast } from '@chakra-ui/react';
import { AnimatePresence, motion } from 'framer-motion';

// Import step components
import ProgressIndicator from './components/ProgressIndicator';
import PaymentMethodStep from './components/PaymentMethodStep';
import PaymentDetailsStep from './components/PaymentDetailsStep';
import TransactionConfirmStep from './components/TransactionConfirmStep';
import SuccessStep from './components/SuccessStep';

const MotionBox = motion(Box);

/**
 * PAYMENT FLOW STEPS CONFIGURATION
 * Define the payment process stages with metadata
 */
const PAYMENT_STEPS = [
  { id: 1, title: 'Choose Payment Method', icon: '💳' },
  { id: 2, title: 'Make Payment', icon: '📱' },
  { id: 3, title: 'Enter Transaction Details', icon: '📝' }
];

const UnitedSubscriptionApp = () => {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  
  // Current step in the payment flow (1-4)
  const [currentStep, setCurrentStep] = useState(1);
  
  // Selected payment method ('vodafone_cash' or 'instapay')
  const [selectedMethod, setSelectedMethod] = useState('');
  // Transaction ID entered by user
  const [transactionId, setTransactionId] = useState('');
  // Flag for submission in progress (disables buttons)
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Telegram WebApp availability check
  const [isTelegram, setIsTelegram] = useState(true);
  // Extension months and amount (if present)
  const [months, setMonths] = useState(1);
  const [amount, setAmount] = useState(null);
  const [isExtension, setIsExtension] = useState(false);
  // Toast notifications from Chakra UI
  const toast = useToast();

  // ============================================
  // INITIALIZATION EFFECTS
  // ============================================
  
  /**
   * EFFECT: Initialize Telegram environment and URL parameters
   * Runs once on component mount
   * 
   * Checks:
   * 1. Telegram WebApp availability (security gate)
   * 2. URL parameters for pre-selected payment method
   * 3. Initializes WebApp ready signal
   */
  useEffect(() => {
    // Check if running inside Telegram WebApp
    const isWebApp = window.Telegram && window.Telegram.WebApp;
    setIsTelegram(!!isWebApp);
    
    // Signal Telegram that the app is ready
    if (isWebApp) {
      window.Telegram.WebApp.ready();
    }
    
    // Check for pre-selected payment method and extension params in URL params
    // Example: ?method=vodafone_cash&months=3&amount=360&extend=1
    const urlParams = new URLSearchParams(window.location.search);
    const method = urlParams.get('method');
    const monthsParam = urlParams.get('months');
    const amountParam = urlParams.get('amount');
    const extendParam = urlParams.get('extend');
    
    if (monthsParam) setMonths(Number(monthsParam));
    if (amountParam) setAmount(Number(amountParam));
    if (extendParam) setIsExtension(true);
    
    // Only auto-select method if it's not an extension flow
    // Extension users need to choose their preferred payment method first
    if (method && !extendParam) {
      setSelectedMethod(method);
      setCurrentStep(2); // Skip to payment details step
    }
  }, []);


  // ============================================
  // EVENT HANDLERS
  // ============================================

  /**
   * Handler: Payment method selected
   * 
   * Called when user selects Vodafone Cash or InstaPay
   * Transitions to step 2 (payment details)
   */
  const handleMethodSelect = (method) => {
    console.log('Payment method selected:', method);
    setSelectedMethod(method);
    setCurrentStep(2);
  };

  /**
   * Handler: Payment completed locally
   * 
   * Called when user clicks "I've Completed the Payment" button
   * Transitions to step 3 (transaction verification)
   */
  const handlePaymentComplete = () => {
    console.log('User confirmed payment completion');
    setCurrentStep(3);
  };

  /**
   * Handler: Submit transaction for verification
   * 
   * API Flow:
   * 1. Validates transaction ID is not empty
   * 2. Retrieves Telegram user ID from WebApp context
   * 3. Sends payment data to backend
   * 4. Backend triggers admin notification
   * 5. On success: shows success step + notification
   * 6. On error: shows error toast and stays on step 3
   * 
   * Error Handling:
   * - Shows user-friendly error messages
   * - Logs detailed errors to console for debugging
   */
  const handleSubmitTransaction = async () => {
    // ========== VALIDATION ==========
    if (!transactionId.trim()) {
      toast({
        title: 'Transaction ID Required',
        description: 'Please enter your transaction ID or reference number.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // ========== GET TELEGRAM USER DATA ==========
      const webApp = window.Telegram?.WebApp;
      const userId = webApp?.initDataUnsafe?.user?.id;

      if (!userId) {
        throw new Error('Unable to get user information from Telegram');
      }

      console.log('Submitting payment for Telegram user:', userId);

      // ========== SEND TO BACKEND ==========
      // Backend endpoint: POST /api/subscriptions/process-payment
      // This will:
      // - Create PaymentTransaction record in DB
      // - Send admin notification with approve/reject buttons
      // - Send confirmation to user
      const response = await fetch('/api/subscriptions/process-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          telegramId: userId,
          paymentMethod: selectedMethod,
          transactionId: transactionId.trim(),
          months: months,
          amount: amount,
          isExtension: isExtension,
          transactionData: {
            submittedAt: new Date().toISOString(),
            userAgent: navigator.userAgent
          }
        })
      });

      const result = await response.json();

      // ========== HANDLE SUCCESS ==========
      if (result.success) {
        console.log('Payment submitted successfully:', result);
        
        setCurrentStep(4); // Show success screen
        
        toast({
          title: 'Payment Submitted!',
          description: 'Your payment has been submitted for verification.',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
      } else {
        // ========== HANDLE API ERROR ==========
        throw new Error(result.message || 'Failed to submit payment');
      }
    } catch (error) {
      // ========== HANDLE EXCEPTION ==========
      console.error('Payment submission error:', error);
      
      toast({
        title: 'Submission Failed',
        description: error.message || 'Failed to submit payment. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      
      // Stay on step 3 - user can retry
    } finally {
      setIsSubmitting(false);
    }
  };


  // ============================================
  // RENDER LOGIC
  // ============================================

  /**
   * Renders the appropriate step component based on currentStep
   * 
   * Step 1: PaymentMethodStep - Choose Vodafone Cash or InstaPay
   * Step 2: PaymentDetailsStep - Show QR code and account details
   * Step 3: TransactionConfirmStep - Enter transaction ID
   * Step 4: SuccessStep - Confirmation and close button
   */
  const renderContent = () => {
    switch (currentStep) {
      case 1:
        return <PaymentMethodStep onMethodSelect={handleMethodSelect} />;
      case 2:
        return (
          <PaymentDetailsStep
            selectedMethod={selectedMethod}
            onPaymentComplete={handlePaymentComplete}
            months={months}
            amount={amount}
          />
        );
      case 3:
        return (
          <TransactionConfirmStep
            selectedMethod={selectedMethod}
            transactionId={transactionId}
            onTransactionIdChange={setTransactionId}
            onSubmit={handleSubmitTransaction}
            isSubmitting={isSubmitting}
            months={months}
            amount={amount}
          />
        );
      case 4:
        return <SuccessStep />;
      default:
        return null;
    }
  };

  // ============================================
  // SECURITY CHECK: TELEGRAM-ONLY
  // ============================================
  
  /**
   * If app is accessed outside Telegram, show error message
   * This is a critical security check - payment must only work in Telegram
   */
  if (!isTelegram) {
    return (
      <Box 
        minH="100vh" 
        display="flex" 
        alignItems="center" 
        justifyContent="center" 
        bg="gray.50"
      >
        <Box 
          maxW="md" 
          w="100%" 
          bg="white" 
          borderRadius="xl" 
          boxShadow="xl" 
          p={8} 
          textAlign="center"
        >
          <Text fontSize="2xl" fontWeight="bold" color="red.500" mb={4}>
            Please open this app from Telegram
          </Text>
          <Text fontSize="md" color="gray.700">
            This payment system is only available inside the official Telegram app. 
            For your security, please return to Telegram and open the bot to continue.
          </Text>
        </Box>
      </Box>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================
  
  return (
    <Box
      minH="100vh"
      bg="gray.50"
      p={4}
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
    >
      {/* Main card container */}
      <Box
        maxW="md"
        w="100%"
        bg="white"
        borderRadius="xl"
        boxShadow="xl"
        p={6}
        position="relative"
        overflow="hidden"
      >
        {/* Decorative background element */}
        <Box
          position="absolute"
          top="-50px"
          right="-50px"
          w="100px"
          h="100px"
          borderRadius="full"
          bg="blue.100"
          opacity={0.3}
        />

        <VStack spacing={6} w="100%">
          {/* Step progress indicator */}
          <ProgressIndicator currentStep={currentStep} steps={PAYMENT_STEPS} />

          {/* Animated step content */}
          <AnimatePresence mode="wait">
            <MotionBox
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              w="100%"
            >
              {renderContent()}
            </MotionBox>
          </AnimatePresence>
        </VStack>
      </Box>
    </Box>
  );
};

export default UnitedSubscriptionApp;
