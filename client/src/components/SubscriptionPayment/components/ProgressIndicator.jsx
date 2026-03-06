/**
 * ProgressIndicator
 * 
 * Displays visual progress through the payment steps.
 * Shows:
 * - Progress bar (0% → 100%)
 * - Step circles with icons
 * - Completed steps marked with checkmark
 * - Current step highlighted with glow animation
 * 
 * States:
 * - Completed: Green checkmark, disabled
 * - Active: Blue glow animation, interactive
 * - Pending: Gray, not yet reached
 */

import React from 'react';
import { HStack, VStack, Text, Progress, Box } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { FaCheck } from 'react-icons/fa';
import { keyframes } from '@emotion/react';

// Glow animation for active step
const glow = keyframes`
  0%, 100% { box-shadow: 0 0 5px rgba(66, 153, 225, 0.5); }
  50% { box-shadow: 0 0 20px rgba(66, 153, 225, 0.8), 0 0 30px rgba(66, 153, 225, 0.4); }
`;

const MotionBox = motion(Box);

/**
 * ProgressIndicator Component
 * 
 * Props:
 * - currentStep: Current step number (1-4)
 * - steps: Array of step objects with { id, title, icon }
 */
const ProgressIndicator = ({ currentStep, steps }) => {
  return (
    <>
      {/* ========== PROGRESS BAR ========== */}
      <Progress
        value={(currentStep / 4) * 100}
        w="100%"
        colorScheme="blue"
        borderRadius="full"
        size="lg"
      />

      {/* ========== STEP INDICATORS ========== */}
      <HStack spacing={2} w="100%" justify="center" mb={4}>
        {steps.map((step, index) => {
          // Determine step state
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;

          return (
            <VStack key={step.id} spacing={1} flex={1} maxW="100px">
              {/* Step circle indicator */}
              <MotionBox
                w={10}
                h={10}
                borderRadius="full"
                bg={isCompleted ? "green.500" : isActive ? "blue.500" : "gray.300"}
                display="flex"
                alignItems="center"
                justifyContent="center"
                color="white"
                fontSize="lg"
                fontWeight="bold"
                animation={isActive ? `${glow} 2s ease-in-out infinite` : undefined}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                {/* Show checkmark if completed, else show step icon */}
                {isCompleted ? <FaCheck size={16} /> : step.icon}
              </MotionBox>
              
              {/* Step title/label */}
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
    </>
  );
};

export default ProgressIndicator;
