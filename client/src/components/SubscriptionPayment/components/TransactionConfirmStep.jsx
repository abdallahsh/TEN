/**
 * TransactionConfirmStep - STEP 3
 * 
 * Collects transaction verification information from user.
 * Transaction ID is the unique identifier from the payment provider
 * that confirms the user actually completed the payment.
 * 
 * Flow:
 * 1. User enters transaction ID/reference number
 * 2. User clicks "Submit Payment for Verification"
 * 3. Data sent to backend for admin verification
 * 4. Admin receives notification with approve/reject buttons
 * 5. On approval: user subscription is activated + notification sent
 * 
 * UX Focus:
 * - Clear explanation of what transaction ID is
 * - Help text showing where to find it
 * - Validation before submission
 * - Clear loading state during submission
 */

import React from 'react';
import {
  VStack,
  Text,
  Box,
  Button,
  Input,
  FormControl,
  FormLabel,
  useToast,
  Spinner,
  HStack
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { FaRocket, FaGift } from 'react-icons/fa';
import { keyframes } from '@emotion/react';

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
 * TransactionConfirmStep Component
 * 
 * Props:
 * - selectedMethod: Payment method chosen ('vodafone_cash' or 'instapay')
 * - transactionId: Current input value for transaction ID
 * - onTransactionIdChange: Callback to update transaction ID
 * - onSubmit: Callback to submit for verification
 * - isSubmitting: Boolean indicating if submission is in progress
 */
const TransactionConfirmStep = ({
  selectedMethod,
  transactionId,
  onTransactionIdChange,
  onSubmit,
  isSubmitting
}) => {
  // Get display-friendly method label
  const methodLabel = selectedMethod === 'vodafone_cash' ? 'Vodafone Cash' : 'InstaPay';
  
  // Get placeholder text based on method
  const placeholderText = selectedMethod === 'vodafone_cash'
    ? 'Enter transaction ID from Vodafone Cash (e.g., 1234567890)'
    : 'Enter reference number from InstaPay (e.g., INST123456789)';
  return (
    <VStack spacing={6} w="100%">
      {/* ========== STEP TITLE ========== */}
      <MotionText
        fontSize="2xl"
        fontWeight="bold"
        textAlign="center"
        animation={`${fadeIn} 0.5s ease-out`}
      >
        Enter Transaction Details 📝
      </MotionText>

      {/* ========== SUBTITLE ========== */}
      <Text textAlign="center" color="gray.600">
        Please provide your {methodLabel} transaction ID or reference number
      </Text>

      {/* ========== TRANSACTION ID INPUT ========== */}
      <Box w="100%" p={4} borderRadius="lg" bg="gray.50" borderWidth={1} borderColor="gray.200">
        <FormControl>
          <FormLabel fontWeight="bold" mb={3}>
            {methodLabel} Transaction ID
          </FormLabel>
          <Input
            placeholder={placeholderText}
            value={transactionId}
            onChange={(e) => onTransactionIdChange(e.target.value)}
            size="lg"
            focusBorderColor="blue.400"
            isDisabled={isSubmitting}
          />
          <Text fontSize="xs" color="gray.600" mt={2}>
            This is the confirmation number you received after completing the payment
          </Text>
        </FormControl>
      </Box>

      {/* ========== HELP SECTION ========== */}
      <Box
        p={4}
        borderRadius="lg"
        bg="blue.50"
        borderWidth={1}
        borderColor="blue.200"
        w="100%"
      >
        <Text fontSize="sm" fontWeight="bold" mb={2}>
          💡 Where to find your transaction ID:
        </Text>
        <VStack align="start" spacing={1} fontSize="sm">
          <Text>
            {selectedMethod === 'vodafone_cash'
              ? '• Check your Vodafone Cash app → Transactions → Latest payment'
              : '• Check your InstaPay app/website → Transaction history'}
          </Text>
          <Text>• It may also be in an SMS confirmation</Text>
          <Text>• Usually starts with numbers or letters</Text>
        </VStack>
      </Box>

      {/* ========== SUBMIT BUTTON ========== */}
      <MotionBox
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        w="100%"
      >
        <Button
          w="100%"
          colorScheme="blue"
          size="lg"
          onClick={onSubmit}
          isLoading={isSubmitting}
          isDisabled={!transactionId.trim() || isSubmitting}
          leftIcon={isSubmitting ? <Spinner size="sm" /> : <FaRocket />}
          fontSize="lg"
          py={6}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Payment for Verification 🚀'}
        </Button>
      </MotionBox>

      {/* ========== SUCCESS PREVIEW ========== */}
      <Box
        p={4}
        borderRadius="lg"
        bg="green.50"
        borderWidth={1}
        borderColor="green.200"
        w="100%"
        textAlign="center"
      >
        <HStack justify="center" spacing={2} mb={2}>
          <FaGift size={20} color="#38A169" />
          <Text fontSize="sm" fontWeight="bold" color="green.700">
            Premium access awaits!
          </Text>
        </HStack>
        <Text fontSize="xs" color="green.600">
          ✅ Verification usually takes 5-15 minutes
        </Text>
      </Box>

      {/* ========== FOOTER TEXT ========== */}
      <Text fontSize="xs" color="gray.500" textAlign="center">
        Your transaction ID is required to verify your payment
      </Text>
    </VStack>
  );
};

export default TransactionConfirmStep;
