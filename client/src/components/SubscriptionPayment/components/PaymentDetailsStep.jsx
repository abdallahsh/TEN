/**
 * PaymentDetailsStep - STEP 2
 * 
 * Displays payment instructions and methods:
 * 1. QR Code (clickable to open payment link)
 * 2. Account Number (copyable to clipboard)
 * 3. Payment Link (opens in browser)
 * 
 * The amount (150 EGP) is prominently displayed.
 * User confirms they've completed the payment and proceeds to next step.
 * 
 * UX Focus:
 * - Clear visual hierarchy
 * - Multiple ways to access payment (QR, link, manual copy)
 * - Friendly instructions
 * - Clear call-to-action when ready
 */

import React, { useState } from 'react';
import {
  VStack,
  Text,
  HStack,
  Box,
  Button,
  useToast,
  Image,
  Tooltip,
  Icon
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { FaCheck, FaLink, FaCopy, FaQrcode } from 'react-icons/fa';
import { keyframes } from '@emotion/react';
import { getPaymentDetails } from '../../../config/paymentDetails';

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
 * PaymentDetailsStep Component
 * 
 * Props:
 * - selectedMethod: The payment method chosen in step 1
 * - onPaymentComplete: Callback when user confirms payment is done
 * - amount: Optional custom amount (for subscription extensions). Defaults to 150 EGP
 */
const PaymentDetailsStep = ({ selectedMethod, onPaymentComplete, amount }) => {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [slideValue, setSlideValue] = useState(0);
  const [confirmed, setConfirmed] = useState(false);

  // Get payment details for selected method from config
  const details = getPaymentDetails(selectedMethod);
  
  // Use custom amount if provided (from subscription extension), otherwise default to 150
  const billAmount = amount || 150;

  // ========== EVENT HANDLERS ==========

  /**
   * Handler: Copy account number to clipboard
   * Shows success toast and briefly changes button text
   */
  const handleCopyAccount = () => {
    navigator.clipboard.writeText(details.accountNumber);
    setCopied(true);
    toast({
      title: 'Copied!',
      description: 'Account number copied to clipboard',
      status: 'success',
      duration: 2000,
      isClosable: true,
    });
    setTimeout(() => setCopied(false), 2000);
  };

  /**
   * Handler: Open payment link in new tab
   * The link comes from config and points to payment provider
   */
  /**
   * Handler: QR code click - opens the payment URL in a new tab
   * User can scan the QR or click to open the payment link
   */
  const handleQrClick = () => {
    window.open(details.accountNumber, '_blank');
  };

  // ========== RENDER ==========

  return (
    <VStack spacing={6} w="100%">
      {/* ========== STEP TITLE ========== */}
      <MotionText
        fontSize="2xl"
        fontWeight="bold"
        textAlign="center"
        animation={`${fadeIn} 0.5s ease-out`}
      >
        Make Your Payment 💰
      </MotionText>

      {/* ========== AMOUNT DISPLAY - PROMINENT ========== */}
      <Box
        p={6}
        borderWidth={2}
        borderRadius="lg"
        borderColor="blue.200"
        bg="blue.50"
        w="100%"
        textAlign="center"
      >
        <Text fontSize="sm" color="gray.600" mb={2}>
          Total Amount
        </Text>
        <MotionText
          fontSize="4xl"
          fontWeight="bold"
          color="blue.600"
          animation={`${bounce} 2s ease-in-out infinite`}
        >
          {billAmount} EGP
        </MotionText>
        <Text fontSize="xs" color="gray.500" mt={2}>
          {amount ? 'premium subscription extension' : 'unlimited premium access'}
        </Text>
      </Box>

      {/* ========== QR CODE SECTION ========== */}
      <Box
        p={6}
        borderWidth={2}
        borderRadius="lg"
        borderColor="green.200"
        bg="green.50"
        w="100%"
      >
        <VStack spacing={4}>
          <HStack spacing={2}>
            <Icon as={FaQrcode} color="green.600" />
            <Text fontSize="lg" fontWeight="bold">
              Payment QR Code
            </Text>
          </HStack>

          {/* QR Code - Clickable */}
          <Tooltip label="Click to open payment link or scan the QR" placement="top">
            <Box
              cursor="pointer"
              onClick={handleQrClick}
              borderRadius="lg"
              overflow="hidden"
              transition="transform 0.2s"
              _hover={{ transform: 'scale(1.05)' }}
              boxShadow="md"
            >
              <Image
                src={details.qrCode}
                alt="Payment QR Code"
                boxSize="180px"
                objectFit="cover"
              />
            </Box>
          </Tooltip>

          <Text fontSize="xs" color="gray.600" textAlign="center">
            Click QR code or use the buttons below
          </Text>
        </VStack>
      </Box>

      {/* ========== ACTION BUTTONS ========== */}
      <VStack spacing={3} w="100%">
        {/* Copy Account Number Button */}
        <Tooltip label={details.accountNumber} placement="top">
          <Button
            w="100%"
            leftIcon={<FaCopy />}
            colorScheme="blue"
            variant="outline"
            onClick={handleCopyAccount}
            isActive={copied}
          >
            {copied ? 'Account Copied!' : 'Copy Account Number'}
          </Button>
        </Tooltip>
      </VStack>

      {/* ========== INSTRUCTIONS ========== */}
      <Box
        p={3}
        borderRadius="lg"
        bg="gray.100"
        w="100%"
      >
        <Text fontSize="sm" fontWeight="bold" mb={2}>
          📋 Instructions:
        </Text>
        <VStack align="start" spacing={1}>
          <Text fontSize="sm">
            1️⃣ Scan the QR code above with {details.methodLabel}.
          </Text>
          <Text fontSize="sm">
            2️⃣ Or copy the account number and transfer manually.
          </Text>
          <Text fontSize="xs" color="gray.600" mt={2}>
            Amount to transfer: <strong>{billAmount} EGP</strong>
          </Text>
        </VStack>
      </Box>

      {/* ========== COMPLETION BUTTON ========== */}
      {/* Slide-to-confirm: more professional, deliberate confirmation - slide LEFT to complete */}
      <Box w="100%">
        {!confirmed ? (
          <Box>
            <Text fontSize="sm" color="gray.600" mb={2}>
              Slide left to confirm payment completion
            </Text>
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
                  onPaymentComplete();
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
          <Button w="100%" colorScheme="green" size="lg" leftIcon={<FaCheck />}>
            Payment Confirmed
          </Button>
        )}
      </Box>

      {/* ========== HELPER TEXT ========== */}
      <Text fontSize="xs" color="gray.500" textAlign="center">
        Slide to confirm once the transfer is complete. This reduces accidental submissions.
      </Text>
    </VStack>
  );
};

export default PaymentDetailsStep;
