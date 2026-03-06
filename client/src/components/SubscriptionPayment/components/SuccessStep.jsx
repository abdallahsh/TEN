/**
 * SuccessStep - STEP 4 (Final)
 * 
 * Shown after user successfully submits transaction for verification.
 * Displays:
 * - Success celebration animation
 * - Payment confirmation details
 * - What happens next (admin verification, approval, access granted)
 * - Help information
 * - Close button to return to bot
 * 
 * This step signals that:
 * ✓ Payment has been received
 * ✓ Admin will verify it within 5-15 minutes
 * ✓ User will be notified once approved
 */

import React from 'react';
import {
  VStack,
  Text,
  Box,
  Button,
  HStack,
  Icon
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaRocket, FaClock, FaGift } from 'react-icons/fa';
import { keyframes } from '@emotion/react';

const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-10px); }
  60% { transform: translateY(-5px); }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1); }
`;

const MotionBox = motion(Box);
const MotionText = motion(Text);

/**
 * SuccessStep Component
 * 
 * Final success screen after payment submission.
 * Tells user:
 * ✓ Payment received
 * ✓ Verification in progress (5-15 min)
 * ✓ What to expect next
 * ✓ How to get help
 */
const SuccessStep = () => {
  /**
   * Handler: Close payment popup and return to subscription manager
   * 
   * Closes the current popup window and reloads the subscription manager
   * so it shows the updated payment status (pending transaction state)
   */
  const handleClose = () => {
    // Reload the subscription manager window before closing
    if (window.opener) {
      window.opener.location.reload();
    }
    window.close();
  };

  // ========== RENDER ==========

  return (
    <VStack spacing={6} w="100%">
      {/* ========== SUCCESS CELEBRATION ANIMATION ========== */}
      <MotionBox
        animation={`${bounce} 1s ease-in-out`}
        fontSize="6xl"
        textAlign="center"
      >
        🎉
      </MotionBox>

      {/* ========== SUCCESS HEADLINE ========== */}
      <MotionText
        fontSize="2xl"
        fontWeight="bold"
        textAlign="center"
        animation={`${fadeIn} 0.5s ease-out`}
      >
        Payment Submitted Successfully!
      </MotionText>

      {/* ========== PAYMENT CONFIRMATION DETAILS ========== */}
      <Box
        p={6}
        borderWidth={2}
        borderRadius="lg"
        borderColor="green.200"
        bg="green.50"
        w="100%"
      >
        <VStack spacing={4} align="start">
          {/* Status 1: Payment Received */}
          <HStack spacing={3} w="100%">
            <Icon as={FaCheckCircle} color="green.600" boxSize={5} />
            <VStack align="start" spacing={0} flex={1}>
              <Text fontWeight="bold" fontSize="sm">
                Payment Received
              </Text>
              <Text fontSize="xs" color="gray.600">
                Your transaction has been recorded
              </Text>
            </VStack>
          </HStack>

          {/* Status 2: Verification in Progress */}
          <HStack spacing={3} w="100%">
            <Icon as={FaClock} color="blue.600" boxSize={5} />
            <VStack align="start" spacing={0} flex={1}>
              <Text fontWeight="bold" fontSize="sm">
                Verification in Progress
              </Text>
              <Text fontSize="xs" color="gray.600">
                Usually takes 5-15 minutes
              </Text>
            </VStack>
          </HStack>

          {/* Status 3: Premium Access Coming */}
          <HStack spacing={3} w="100%">
            <Icon as={FaGift} color="orange.600" boxSize={5} />
            <VStack align="start" spacing={0} flex={1}>
              <Text fontWeight="bold" fontSize="sm">
                Premium Access Unlocked
              </Text>
              <Text fontSize="xs" color="gray.600">
                30 days of unlimited features
              </Text>
            </VStack>
          </HStack>
        </VStack>
      </Box>

      {/* What Happens Next */}
      <Box
        p={4}
        borderRadius="lg"
        bg="gray.100"
        w="100%"
      >
        <Text fontSize="sm" fontWeight="bold" mb={3}>
          📋 What Happens Next:
        </Text>
        <VStack align="start" spacing={2} fontSize="sm">
          <HStack spacing={2}>
            <Text>1️⃣</Text>
            <Text>Our team verifies your payment details</Text>
          </HStack>
          <HStack spacing={2}>
            <Text>2️⃣</Text>
            <Text>You receive instant premium access confirmation</Text>
          </HStack>
          <HStack spacing={2}>
            <Text>3️⃣</Text>
            <Text>Enjoy 30 days of unlimited job notifications</Text>
          </HStack>
        </VStack>
      </Box>

      {/* Information Box */}
      <Box
        p={4}
        borderRadius="lg"
        bg="blue.50"
        borderWidth={1}
        borderColor="blue.200"
        w="100%"
        textAlign="center"
      >
        <Text fontSize="xs" color="blue.700" mb={2}>
          💬 Need Help?
        </Text>
        <Text fontSize="xs" color="blue.600">
          If you don't see your premium access within 15 minutes, contact our support team.
        </Text>
      </Box>

      {/* Close Button */}
      <Button
        w="100%"
        colorScheme="green"
        size="lg"
        onClick={handleClose}
        leftIcon={<FaRocket />}
        fontSize="lg"
        py={6}
      >
        Return to Subscription Manager
      </Button>

      {/* Footer Message */}
      <Text fontSize="xs" color="gray.500" textAlign="center">
        Thank you for supporting UpGenie! 🙏
      </Text>
    </VStack>
  );
};

export default SuccessStep;
