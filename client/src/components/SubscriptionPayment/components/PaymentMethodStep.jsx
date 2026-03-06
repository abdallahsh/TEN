/**
 * PaymentMethodStep - STEP 1
 * 
 * Displays available payment methods for user selection.
 * Currently supports:
 * - Vodafone Cash (Egyptian mobile money)
 * - InstaPay (Egyptian instant transfer)
 * 
 * UX Focus:
 * - Large, clickable buttons with clear branding
 * - Hover effects for interactivity
 * - Simple, friendly messaging
 */

import React from 'react';
import {
  VStack,
  Text,
  Box,
  HStack
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { keyframes } from '@emotion/react';
import { getPaymentMethods } from '../../../config/paymentDetails';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-10px); }
  60% { transform: translateY(-5px); }
`;

const MotionBox = motion(Box);
const MotionText = motion(Text);

/**
 * PaymentMethodStep Component
 * 
 * Props:
 * - onMethodSelect: Callback when user selects a payment method
 *                   Called with method ID ('vodafone_cash' or 'instapay')
 */
const PaymentMethodStep = ({ onMethodSelect }) => {
  // Fetch payment methods from config
  const methods = getPaymentMethods();

  return (
    <VStack spacing={6} w="100%">
      {/* ========== STEP TITLE ========== */}
      <MotionText
        fontSize="2xl"
        fontWeight="bold"
        textAlign="center"
        animation={`${fadeIn} 0.5s ease-out`}
      >
        Choose Your Payment Method 💳
      </MotionText>

      {/* ========== FRIENDLY SUBTITLE ========== */}
      <Text textAlign="center" color="gray.600" fontSize="sm">
        It only takes a minute. Select your preferred payment option below.
      </Text>

      {/* ========== PAYMENT METHOD BUTTONS ========== */}
      <VStack spacing={3} w="100%">
        {methods.map((method) => (
          <MotionBox
            key={method.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            w="100%"
            as="button"
            onClick={() => onMethodSelect(method.id)}
            borderWidth={2}
            borderRadius="lg"
            p={4}
            bg="white"
            borderColor="gray.200"
            _hover={{
              borderColor: 'blue.400',
              bg: 'blue.50',
              boxShadow: 'md'
            }}
            _active={{
              borderColor: 'blue.500',
              bg: 'blue.100'
            }}
            textAlign="left"
            transition="all 0.2s"
          >
            <HStack spacing={3} w="100%">
              {/* Payment method icon */}
              <Box fontSize="2xl">{method.icon}</Box>
              
              {/* Method label and instructions */}
              <VStack align="start" spacing={1} flex={1}>
                <Text fontWeight="bold" fontSize="md">
                  {method.label}
                </Text>
                <Text fontSize="xs" color="gray.600">
                  {method.instructions}
                </Text>
              </VStack>
              
              {/* Right arrow indicator */}
              <Box color="blue.500" fontSize="xl">→</Box>
            </HStack>
          </MotionBox>
        ))}
      </VStack>

      {/* ========== SECURITY MESSAGE ========== */}
      <Box
        p={3}
        borderRadius="lg"
        bg="green.50"
        borderWidth={1}
        borderColor="green.200"
        w="100%"
        textAlign="center"
      >
        <Text fontSize="xs" color="green.700">
          ✅ All payments are secure and manually verified
        </Text>
      </Box>
    </VStack>
  );
};

export default PaymentMethodStep;
