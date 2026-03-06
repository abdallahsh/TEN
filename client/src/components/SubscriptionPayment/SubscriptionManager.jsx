import React, { useState, useEffect } from 'react';
import { Box, VStack, HStack, Text, Button, Progress, useToast, Spinner, Alert, AlertIcon, Divider } from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCreditCard, FaGlobe, FaRocket, FaCheck, FaInfo } from 'react-icons/fa';

// Animations
const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

const MotionBox = motion(Box);
const MotionText = motion(Text);

const SubscriptionManager = () => {
  const [userStatus, setUserStatus] = useState(null);
  const [isEgyptian, setIsEgyptian] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState('');
  const [isInTelegram, setIsInTelegram] = useState(false);
  const toast = useToast();

  // Helper function to safely get Telegram user data
  const getTelegramUser = () => {
    try {
      const webApp = window.Telegram?.WebApp;
      if (!webApp) return null;

      const user = webApp.initDataUnsafe?.user;
      return user || null;
    } catch (error) {
      console.warn('Error accessing Telegram user data:', error);
      return null;
    }
  };

  // Initialize Telegram Web App and subscription manager
  useEffect(() => {
    const initSubscriptionManager = async () => {
      try {
        const webApp = window.Telegram?.WebApp;

        // Check if we're in Telegram
        if (!webApp) {
          console.log('Not running in Telegram Web App');
          setIsInTelegram(false);
          setLoading(false);
          return;
        }

        setIsInTelegram(true);

        // Wait for Telegram Web App to be ready
        if (typeof webApp.ready === 'function') {
          webApp.ready();
        }

        // Wait a bit for initDataUnsafe to be populated
        await new Promise(resolve => setTimeout(resolve, 100));

        const user = getTelegramUser();
        if (!user || !user.id) {
          console.log('Telegram user data not available yet, retrying...');
          // Retry after a short delay
          setTimeout(() => initSubscriptionManager(), 500);
          return;
        }

        const userId = user.id;
        console.log('Initializing subscription manager for user:', userId);

        // Detect if user is Egyptian based on language
        const userLanguage = user.language_code;
        const isEgyptianUser = userLanguage === 'EG' ||
                              userLanguage === 'ar' ||
                              user.country_code === 'EG';

        setIsEgyptian(isEgyptianUser);

        // Save detected country to database
        if (isEgyptianUser) {
          try {
            await fetch('/api/subscriptions/update-country', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                telegramId: userId,
                country: 'EG'
              })
            });
          } catch (error) {
            console.warn('Failed to update user country:', error);
          }
        }

        // Get user subscription status
        const response = await fetch(`/api/subscriptions/status/${userId}`);
        const result = await response.json();

        if (result.success) {
          setUserStatus(result.data);
        } else {
          console.error('Failed to get subscription status:', result.message);
          toast({
            title: 'Error',
            description: 'Failed to load subscription information',
            status: 'error',
            duration: 5000,
          });
        }
      } catch (error) {
        console.error('Error initializing subscription manager:', error);
        toast({
          title: 'Error',
          description: 'Failed to load subscription information',
          status: 'error',
          duration: 5000,
        });
      } finally {
        setLoading(false);
      }
    };

    initSubscriptionManager();
  }, [toast]);

  const handlePaymentMethodSelect = (method) => {
    setSelectedMethod(method);
    const user = getTelegramUser();
    if (user && user.id) {
      // Open the payment miniapp with the selected method
      const miniAppUrl = `${window.location.origin}/newfeed/subscription-payment?method=${method}&userId=${user.id}`;
      window.open(miniAppUrl);
    } else {
      toast({
        title: 'Error',
        description: 'Unable to process payment. Please refresh and try again.',
        status: 'error',
        duration: 5000,
      });
    }
  };

  const handleLemonSqueezyPayment = () => {
    const user = getTelegramUser();
    if (user && user.id) {
      const lemonSqueezyUrl = `${process.env.LEMON_SQUEEZY_CHECKOUT_URL}?checkout[custom][telegram_id]=${user.id}`;
      window.open(lemonSqueezyUrl, '_blank');
    } else {
      toast({
        title: 'Error',
        description: 'Unable to process payment. Please refresh and try again.',
        status: 'error',
        duration: 5000,
      });
    }
  };

  // Show fallback UI if not in Telegram
  if (!isInTelegram && !loading) {
    return (
      <Box minH="100vh" display="flex" alignItems="center" justifyContent="center" p={4}>
        <VStack spacing={6} textAlign="center">
          <MotionBox
            fontSize="6xl"
            animation="bounce 2s infinite"
          >
            🤖
          </MotionBox>
          <VStack spacing={2}>
            <Text fontSize="2xl" fontWeight="bold">
              Telegram Required
            </Text>
            <Text fontSize="lg" color="gray.600">
              This subscription page must be opened from within the Telegram app.
            </Text>
            <Text fontSize="md" color="gray.500">
              Please use the /subscription command in our Telegram bot.
            </Text>
          </VStack>
          <Button
            colorScheme="blue"
            onClick={() => window.open('https://web.telegram.org/k/#@upgenie_bot', '_blank')}
          >
            Open in Telegram
          </Button>
        </VStack>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box minH="100vh" display="flex" alignItems="center" justifyContent="center">
        <VStack spacing={4}>
          <Spinner size="xl" color="blue.500" />
          <Text>Loading your subscription...</Text>
        </VStack>
      </Box>
    );
  }

  if (!userStatus) {
    return (
      <Box minH="100vh" p={4} display="flex" alignItems="center" justifyContent="center">
        <Alert status="error">
          <AlertIcon />
          Failed to load subscription information. Please try again.
        </Alert>
      </Box>
    );
  }

  const { user, hasPendingTransaction, pendingTransaction } = userStatus;

  // Show pending transaction status
  if (hasPendingTransaction) {
    return (
      <Box minH="100vh" bg="gray.50" p={4}>
        <MotionBox
          maxW="md"
          mx="auto"
          bg="white"
          borderRadius="xl"
          boxShadow="xl"
          p={6}
          mt={8}
          {...fadeIn}
        >
          <VStack spacing={6} textAlign="center">
            <MotionBox
              fontSize="4xl"
              animation="pulse 2s infinite"
            >
              ⏳
            </MotionBox>

            <VStack spacing={2}>
              <Text fontSize="2xl" fontWeight="bold">
                Payment Under Review
              </Text>
              <Text fontSize="lg" color="gray.600">
                Your {pendingTransaction.paymentMethod.toUpperCase()} payment is being verified
              </Text>
            </VStack>

            <Box
              p={4}
              borderWidth={2}
              borderRadius="lg"
              borderColor="blue.200"
              bg="blue.50"
              w="100%"
            >
              <VStack spacing={2} align="start">
                <HStack>
                  <Text fontWeight="bold">Transaction ID:</Text>
                  <Text fontFamily="mono">{pendingTransaction.transactionId}</Text>
                </HStack>
                <HStack>
                  <Text fontWeight="bold">Amount:</Text>
                  <Text>{pendingTransaction.amount} EGP</Text>
                </HStack>
                <HStack>
                  <Text fontWeight="bold">Submitted:</Text>
                  <Text>{new Date(pendingTransaction.createdAt).toLocaleString()}</Text>
                </HStack>
              </VStack>
            </Box>

            <Text fontSize="sm" color="gray.500">
              Our team will review your payment within 5-15 minutes.
              You'll receive a notification once approved.
            </Text>

            <Button
              colorScheme="blue"
              onClick={() => window.Telegram?.WebApp?.close()}
            >
              Close & Check Later
            </Button>
          </VStack>
        </MotionBox>
      </Box>
    );
  }

  // Show current subscription status and upgrade options
  return (
    <Box minH="100vh" bg="gray.50" p={4}>
      <MotionBox
        maxW="md"
        mx="auto"
        bg="white"
        borderRadius="xl"
        boxShadow="xl"
        p={6}
        mt={8}
        {...fadeIn}
      >
        <VStack spacing={6}>
          {/* Header */}
          <VStack spacing={2} textAlign="center">
            <Text fontSize="2xl" fontWeight="bold">
              💳 Subscription Manager
            </Text>
            
          </VStack>

          {/* Current Status */}
          <Box
            p={4}
            borderWidth={2}
            borderRadius="lg"
            borderColor={
              user.subscriptionStatus === 'paid' ? 'green.200' :
              user.subscriptionStatus === 'trial' ? 'blue.200' : 'red.200'
            }
            bg={
              user.subscriptionStatus === 'paid' ? 'green.50' :
              user.subscriptionStatus === 'trial' ? 'blue.50' : 'red.50'
            }
            w="100%"
          >
            <VStack spacing={2} align="start">
              <HStack>
                <Text fontWeight="bold">Status:</Text>
                <Text color={
                  user.subscriptionStatus === 'paid' ? 'green.600' :
                  user.subscriptionStatus === 'trial' ? 'blue.600' : 'red.600'
                }>
                  {user.subscriptionStatus === 'paid' ? '✅ Active' :
                   user.subscriptionStatus === 'trial' ? '🎉 Trial' : '❌ Expired'}
                </Text>
              </HStack>

              {user.endDate && (
                <HStack>
                  <Text fontWeight="bold">
                    {user.subscriptionStatus === 'paid' ? 'Valid until:' : 'Trial ends:'}
                  </Text>
                  <Text>{new Date(user.endDate).toLocaleDateString()}</Text>
                </HStack>
              )}
            </VStack>
          </Box>

          {/* Extension feature for paid users */}
          {user.subscriptionStatus === 'paid' && (
            <Box
              mt={6}
              p={6}
              borderWidth={2}
              borderRadius="lg"
              borderColor="blue.300"
              bg="blue.50"
              w="100%"
            >
              <VStack align="start" spacing={4}>
                <VStack align="start" spacing={2} w="100%">
                  <Text fontSize="lg" fontWeight="bold">Extend Your Subscription</Text>
                  <Text fontSize="sm" color="gray.600">
                    Select months below. Get <Text as="span" fontWeight="bold" color="green.600">20% discount</Text> when subscribing for 5+ months at once!
                  </Text>
                </VStack>
                <ExtendSubscriptionSection user={user} />
              </VStack>
            </Box>
          )}

          {/* Payment Options for Trial/Expired Users */}
          {(user.subscriptionStatus === 'trial' || user.subscriptionStatus === 'expired') && (
            <VStack spacing={4} w="100%">
              <Text fontSize="lg" fontWeight="bold" textAlign="center">
                Choose Your Payment Method
              </Text>

              {isEgyptian ? (
                // Egyptian payment options
                <VStack spacing={3} w="100%">
                  <MotionBox
                    w="100%"
                    p={4}
                    borderWidth={2}
                    borderRadius="lg"
                    borderColor="orange.200"
                    bg="orange.50"
                    cursor="pointer"
                    onClick={() => handlePaymentMethodSelect('vodafone_cash')}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <HStack spacing={4}>
                      <Text fontSize="2xl">📱</Text>
                      <VStack align="start" spacing={1} flex={1}>
                        <Text fontSize="lg" fontWeight="bold">Vodafone Cash</Text>
                        <Text fontSize="sm" color="gray.600">Pay using Vodafone Cash mobile wallet</Text>
                        <Text fontSize="sm" fontWeight="bold" color="orange.600">150 EGP for full access</Text>
                      </VStack>
                      <FaRocket color="#ED8936" />
                    </HStack>
                  </MotionBox>

                  <MotionBox
                    w="100%"
                    p={4}
                    borderWidth={2}
                    borderRadius="lg"
                    borderColor="purple.200"
                    bg="purple.50"
                    cursor="pointer"
                    onClick={() => handlePaymentMethodSelect('instapay')}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <HStack spacing={4}>
                      <Text fontSize="2xl">🏦</Text>
                      <VStack align="start" spacing={1} flex={1}>
                        <Text fontSize="lg" fontWeight="bold">InstaPay</Text>
                        <Text fontSize="sm" color="gray.600">Pay using InstaPay banking service</Text>
                        <Text fontSize="sm" fontWeight="bold" color="purple.600">150 EGP for full access</Text> 
                      </VStack>
                      <FaRocket color="#805AD5" />
                    </HStack>
                  </MotionBox>
                </VStack>
              ) : (
                // International payment options
                <VStack spacing={3} w="100%">
                  <MotionBox
                    w="100%"
                    p={4}
                    borderWidth={2}
                    borderRadius="lg"
                    borderColor="green.200"
                    bg="green.50"
                    cursor="pointer"
                    onClick={handleLemonSqueezyPayment}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <HStack spacing={4}>
                      <Text fontSize="2xl">💳</Text>
                      <VStack align="start" spacing={1} flex={1}>
                        <Text fontSize="lg" fontWeight="bold">Lemon Squeezy</Text>
                        <Text fontSize="sm" color="gray.600">International payment processor</Text>
                        <Text fontSize="sm" fontWeight="bold" color="green.600">$4.99 for full access</Text>
                      </VStack>
                      <FaGlobe color="#38A169" />
                    </HStack>
                  </MotionBox>
                </VStack>
              )}
            </VStack>
          )}

          {/* Close button */}
          <Button
            colorScheme="gray"
            onClick={() => window.Telegram?.WebApp?.close()}
            w="100%"
            mt={4}
          >
            Close
          </Button>
        </VStack>
      </MotionBox>
    </Box>
  );
};

export default SubscriptionManager;

// --- ExtendSubscriptionSection: Paid user extension logic ---
function ExtendSubscriptionSection({ user }) {
  const [months, setMonths] = useState(1);
  const [isExtending, setIsExtending] = useState(false);
  const toast = useToast();

  // Calculate price and discount
  const basePrice = 150; // EGP per month
  const discount = months >= 5 ? 0.2 : 0;
  const total = Math.round(basePrice * months * (1 - discount) * 100) / 100;

  const handleExtend = () => {
    setIsExtending(true);
    const params = new URLSearchParams({
      months: months,
      amount: total,
      extend: '1',
    });
    window.open(`/newfeed/subscription-payment?${params.toString()}`);
    setTimeout(() => setIsExtending(false), 1000);
  };

  return (
    <VStack align="stretch" spacing={4} w="100%">
      <VStack align="start" spacing={2} w="100%">
        <HStack justify="space-between" w="100%">
          <Text fontWeight="bold">Select Duration</Text>
          <Text fontSize="lg" fontWeight="bold" color="blue.600">{months} {months === 1 ? 'month' : 'months'}</Text>
        </HStack>
        <input
          type="range"
          min={1}
          max={24}
          value={months}
          onChange={e => setMonths(Number(e.target.value))}
          disabled={isExtending}
          style={{
            width: '100%',
            height: '8px',
            borderRadius: '5px',
            background: '#CBD5E0',
            outline: 'none',
            cursor: isExtending ? 'not-allowed' : 'pointer'
          }}
        />
        <HStack justify="space-between" w="100%" fontSize="sm" color="gray.600">
          <Text>1 month</Text>
          <Text>24 months</Text>
        </HStack>
      </VStack>

      <Box p={3} borderRadius="md" bg={discount > 0 ? 'green.50' : 'gray.50'} borderLeft="4px" borderColor={discount > 0 ? 'green.500' : 'gray.300'}>
        <VStack align="start" spacing={1}>
          <HStack justify="space-between" w="100%">
            <Text fontSize="sm" color="gray.600">Subtotal ({months}m × 150 EGP)</Text>
            <Text fontSize="sm" fontWeight="bold">{basePrice * months} EGP</Text>
          </HStack>
          {discount > 0 && (
            <HStack justify="space-between" w="100%">
              <Text fontSize="sm" color="green.600" fontWeight="bold">Discount (20%)</Text>
              <Text fontSize="sm" color="green.600" fontWeight="bold">-{Math.round(basePrice * months * discount)} EGP</Text>
            </HStack>
          )}
          <Divider />
          <HStack justify="space-between" w="100%">
            <Text fontWeight="bold">Total</Text>
            <Text fontSize="lg" fontWeight="bold" color="blue.600">{total} EGP</Text>
          </HStack>
        </VStack>
      </Box>

      <Button
        colorScheme="blue"
        size="lg"
        onClick={handleExtend}
        isLoading={isExtending}
        loadingText="Redirecting..."
        w="100%"
      >
        Proceed to Payment ({total} EGP)
      </Button>
    </VStack>
  );
}