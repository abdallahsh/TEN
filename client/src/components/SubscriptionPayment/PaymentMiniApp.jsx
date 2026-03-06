import React, { useState, useEffect } from 'react';
import { Box, VStack, HStack, Text, Button, Input, Image, Progress, useToast } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheck, FaCreditCard, FaQrcode, FaIdCard, FaRocket, FaStar, FaGift } from 'react-icons/fa';

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-10px); }
  60% { transform: translateY(-5px); }
`;

const glow = keyframes`
  0%, 100% { box-shadow: 0 0 5px rgba(66, 153, 225, 0.5); }
  50% { box-shadow: 0 0 20px rgba(66, 153, 225, 0.8), 0 0 30px rgba(66, 153, 225, 0.4); }
`;

const MotionBox = motion(Box);
const MotionText = motion(Text);

const PaymentMiniApp = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedMethod, setSelectedMethod] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();
  const [slideValue, setSlideValue] = useState(0);
  const [confirmed, setConfirmed] = useState(false);

  // Get payment method from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const method = urlParams.get('method');
    if (method) {
      setSelectedMethod(method);
      setCurrentStep(2); // Skip to step 2 if method is pre-selected
    }
  }, []);

  const steps = [
    { id: 1, title: 'Choose Payment Method', icon: FaCreditCard },
    { id: 2, title: 'Make Payment', icon: FaQrcode },
    { id: 3, title: 'Enter Transaction Details', icon: FaIdCard }
  ];

  const paymentMethods = [
    {
      id: 'vodafone_cash',
      name: 'Vodafone Cash',
      icon: '📱',
      description: 'Pay using Vodafone Cash mobile wallet'
    },
    {
      id: 'instapay',
      name: 'InstaPay',
      icon: '🏦',
      description: 'Pay using InstaPay banking service'
    }
  ];

  //the QR codes and account details are now fetched from the config file based on the selected method, instead of being hardcoded in the component
  const paymentDetails = {
    vodafone_cash: {
      qrCode: 'client\public\assets\images\Vodafone_qr.jpg',
      accountNumber: 'http://vf.eg/vfcash?id=mt&qrId=eEauTy',
      accountName: 'UpGenie Services',
      instructions: 'Open Vodafone Cash app, scan QR or send to this number'
    },
    instapay: {
      qrCode: 'client\public\assets\images\InstaPay_qr.jpg',
      accountNumber: 'https://ipn.eg/S/m.allama/instapay/2RxD6h',
      accountName: 'UpGenie Services',
      instructions: 'Use InstaPay app or website to transfer funds'
    }
  };

  const handleMethodSelect = (method) => {
    setSelectedMethod(method);
    setCurrentStep(2);
  };

  const handlePaymentComplete = () => {
    setCurrentStep(3);
  };

  const handleSubmitTransaction = async () => {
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
      // Get Telegram Web App data
      const webApp = window.Telegram?.WebApp;
      const userId = webApp?.initDataUnsafe?.user?.id;

      if (!userId) {
        throw new Error('Unable to get user information');
      }

      const response = await fetch('/api/subscriptions/process-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          telegramId: userId,
          paymentMethod: selectedMethod,
          transactionId: transactionId.trim(),
          transactionData: {
            submittedAt: new Date().toISOString(),
            userAgent: navigator.userAgent
          }
        })
      });

      const result = await response.json();

      if (result.success) {
        setCurrentStep(4); // Success step
        toast({
          title: 'Payment Submitted!',
          description: 'Your payment has been submitted for verification.',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
      } else {
        throw new Error(result.message || 'Failed to submit payment');
      }
    } catch (error) {
      console.error('Payment submission error:', error);
      toast({
        title: 'Submission Failed',
        description: error.message || 'Failed to submit payment. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepIndicator = () => (
    <HStack spacing={4} w="100%" justify="center" mb={8}>
      {steps.map((step, index) => {
        const Icon = step.icon;
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;

        return (
          <VStack key={step.id} spacing={2} flex={1} maxW="120px">
            <MotionBox
              w={12}
              h={12}
              borderRadius="full"
              bg={isCompleted ? "green.500" : isActive ? "blue.500" : "gray.300"}
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="white"
              animation={isActive ? `${glow} 2s ease-in-out infinite` : undefined}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              {isCompleted ? <FaCheck /> : <Icon />}
            </MotionBox>
            <Text
              fontSize="xs"
              textAlign="center"
              color={isActive ? "blue.600" : isCompleted ? "green.600" : "gray.500"}
              fontWeight={isActive ? "bold" : "normal"}
            >
              {step.title}
            </Text>
          </VStack>
        );
      })}
    </HStack>
  );

  const renderStep1 = () => (
    <MotionBox
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      w="100%"
    >
      <VStack spacing={6}>
        <MotionText
          fontSize="2xl"
          fontWeight="bold"
          textAlign="center"
          animation={`${bounce} 1s ease-in-out`}
        >
          Choose Your Payment Method 🎯
        </MotionText>

        <Text fontSize="lg" textAlign="center" color="gray.600">
          Select how you'd like to pay for your premium subscription
        </Text>

        <VStack spacing={4} w="100%">
          {paymentMethods.map((method) => (
            <MotionBox
              key={method.id}
              w="100%"
              p={4}
              borderWidth={2}
              borderRadius="lg"
              borderColor="gray.200"
              cursor="pointer"
              onClick={() => handleMethodSelect(method.id)}
              whileHover={{
                scale: 1.02,
                borderColor: "blue.300",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
              }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <HStack spacing={4}>
                <Text fontSize="3xl">{method.icon}</Text>
                <VStack align="start" spacing={1} flex={1}>
                  <Text fontSize="lg" fontWeight="bold">{method.name}</Text>
                  <Text fontSize="sm" color="gray.600">{method.description}</Text>
                </VStack>
                <FaRocket color="#4299E1" />
              </HStack>
            </MotionBox>
          ))}
        </VStack>

        <HStack spacing={2}>
          {[...Array(3)].map((_, i) => (
            <FaStar key={i} color="#FFD700" animation={`${bounce} 1s ease-in-out ${i * 0.2}s infinite`} />
          ))}
        </HStack>
      </VStack>
    </MotionBox>
  );

  const renderStep2 = () => {
    const details = paymentDetails[selectedMethod];

    return (
      <MotionBox
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        w="100%"
      >
        <VStack spacing={6}>
          <MotionText
            fontSize="2xl"
            fontWeight="bold"
            textAlign="center"
            animation={`${fadeIn} 0.5s ease-out`}
          >
            Make Your Payment 💰
          </MotionText>

          <Box
            p={6}
            borderWidth={2}
            borderRadius="lg"
            borderColor="blue.200"
            bg="blue.50"
            w="100%"
          >
            <VStack spacing={4}>
              <Text fontSize="lg" fontWeight="bold" textAlign="center">
                Transfer 150 EGP
              </Text>

              <Image
                src={details.qrCode}
                alt="Payment QR Code"
                boxSize="200px"
                borderRadius="lg"
                boxShadow="md"
              />

              <VStack spacing={2} align="start" w="100%">
                <HStack>
                  <Text fontWeight="bold">Account:</Text>
                  <Text>{details.accountName}</Text>
                </HStack>
                <HStack>
                  <Text fontWeight="bold">Number:</Text>
                  <Text fontFamily="mono" fontSize="lg">{details.accountNumber}</Text>
                </HStack>
              </VStack>

              <Text fontSize="sm" textAlign="center" color="gray.600">
                {details.instructions}
              </Text>
            </VStack>
          </Box>

          <Box w="100%">
            {!confirmed ? (
              <Box>
                <Text fontSize="sm" color="gray.600" mb={2} textAlign="center">Slide left to confirm payment completion</Text>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={slideValue}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSlideValue(val);
                    if (val >= 100) {
                      setConfirmed(true);
                      handlePaymentComplete();
                    }
                  }}
                  style={{
                    width: '100%',
                    height: '40px',
                    appearance: 'none',
                    background: 'linear-gradient(90deg, #48bb78 0%, #63b3ed 100%)',
                    borderRadius: '999px',
                    outline: 'none',
                    cursor: 'pointer',
                    direction: 'rtl'
                  }}
                />
              </Box>
            ) : (
              <Button colorScheme="green" size="lg" leftIcon={<FaCheck />} w="100%">Payment Confirmed</Button>
            )}
          </Box>
        </VStack>
      </MotionBox>
    );
  };

  const renderStep3 = () => (
    <MotionBox
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      w="100%"
    >
      <VStack spacing={6}>
        <MotionText
          fontSize="2xl"
          fontWeight="bold"
          textAlign="center"
          animation={`${fadeIn} 0.5s ease-out`}
        >
          Enter Transaction Details 📝
        </MotionText>

        <Text textAlign="center" color="gray.600">
          Please provide your transaction ID or reference number
        </Text>

        <VStack spacing={4} w="100%">
          <Box w="100%">
            <Text mb={2} fontWeight="bold">
              {selectedMethod === 'vodafone_cash' ? 'Vodafone Cash Transaction ID' : 'InstaPay Reference Number'}
            </Text>
            <Input
              placeholder={selectedMethod === 'vodafone_cash' ? 'Enter transaction ID from Vodafone Cash' : 'Enter reference number from InstaPay'}
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              size="lg"
              focusBorderColor="blue.400"
            />
          </Box>

          <MotionBox
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            w="100%"
          >
            <Button
              colorScheme="blue"
              size="lg"
              w="100%"
              onClick={handleSubmitTransaction}
              isLoading={isSubmitting}
              loadingText="Submitting..."
              leftIcon={<FaRocket />}
            >
              Submit Payment for Verification 🚀
            </Button>
          </MotionBox>
        </VStack>

        <HStack spacing={2}>
          <FaGift animation={`${bounce} 1s ease-in-out infinite`} />
          <Text fontSize="sm" color="gray.600">
            Premium access awaits! 🎉
          </Text>
        </HStack>
      </VStack>
    </MotionBox>
  );

  const renderStep4 = () => (
    <MotionBox
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      w="100%"
      textAlign="center"
    >
      <VStack spacing={6}>
        <MotionBox
          animation={`${bounce} 1s ease-in-out`}
          fontSize="6xl"
        >
          🎉
        </MotionBox>

        <MotionText
          fontSize="2xl"
          fontWeight="bold"
          animation={`${fadeIn} 0.5s ease-out`}
        >
          Payment Submitted Successfully!
        </MotionText>

        <Text fontSize="lg" color="gray.600">
          Your payment is being reviewed by our team.
          You'll receive a confirmation within 5-15 minutes.
        </Text>

        <Box
          p={4}
          borderWidth={2}
          borderRadius="lg"
          borderColor="green.200"
          bg="green.50"
          w="100%"
        >
          <VStack spacing={2}>
            <Text fontWeight="bold">What happens next?</Text>
            <Text fontSize="sm">• Our team verifies your payment</Text>
            <Text fontSize="sm">• You receive instant premium access</Text>
            <Text fontSize="sm">• This window will close automatically</Text>
          </VStack>
        </Box>
      </VStack>
    </MotionBox>
  );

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
        {/* Background decoration */}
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
          {/* Progress indicator */}
          <Progress
            value={(currentStep / 4) * 100}
            w="100%"
            colorScheme="blue"
            borderRadius="full"
            size="lg"
          />

          {renderStepIndicator()}

          {/* Step content */}
          <AnimatePresence mode="wait">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}
          </AnimatePresence>
        </VStack>
      </Box>
    </Box>
  );
};

export default PaymentMiniApp;