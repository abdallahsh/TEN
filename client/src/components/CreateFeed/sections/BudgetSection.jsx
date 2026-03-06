import React from 'react';
import {
  Box,
  Stack,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Select,
  NumberInput,
  NumberInputField,
  Icon,
  SimpleGrid
} from '@chakra-ui/react';
import { AiOutlineDollar } from 'react-icons/ai';
import { sectionBaseStyle, sectionHeaderStyle, iconBaseStyle } from '../constants/sectionStyles';
import { FormTooltip } from '../components/FormTooltip';

const workTypes = {
  "Fixed-price": "Fixed-price",
  "Hourly": "Hourly",
  "Both Fixed and Hourly": "Both Fixed and Hourly",
};

const BudgetSection = ({ formData, handleInputChange }) => {
  return (
    <Box {...sectionBaseStyle}>
      <Stack {...sectionHeaderStyle}>
        <Icon as={AiOutlineDollar} {...iconBaseStyle} />
        <Box>
          <Heading size="md">Budget Settings</Heading>
          <Text fontSize="sm" color="gray.600">Set your preferred price ranges</Text>
        </Box>
      </Stack>

      <Stack spacing={8}>
        <FormControl>
          <FormLabel>
            Work Type
            <FormTooltip label="Choose how you want to be paid for this job" />
          </FormLabel>
          <Select
            name="jobFilter.paymentDetails.workType"
            value={formData.jobFilter.paymentDetails.workType}
            onChange={handleInputChange}
          >
            <option value="">Select Type</option>
            {Object.entries(workTypes).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        </FormControl>

        {(formData.jobFilter.paymentDetails.workType === 'Hourly' || 
          formData.jobFilter.paymentDetails.workType === 'Both Fixed and Hourly') && (
          <Box bg="gray.50" p={6} borderRadius="md">
            <Text mb={2}>
              Hourly Rate Range ($)
              <FormTooltip label="Set your preferred hourly rate range" />
            </Text>
            <SimpleGrid columns={2} spacing={4}>
              <FormControl>
                <FormLabel>Min Rate</FormLabel>
                <NumberInput
                  min={0}
                  value={formData.jobFilter.budget.hourlyRate.min || 0}
                  onChange={(valueString) => handleInputChange({
                    target: {
                      name: 'jobFilter.budget.hourlyRate.min',
                      value: valueString ? parseFloat(valueString) : 0
                    }
                  })}
                >
                  <NumberInputField />
                </NumberInput>
              </FormControl>
              <FormControl>
                <FormLabel>Max Rate</FormLabel>
                <NumberInput
                  min={0}
                  value={formData.jobFilter.budget.hourlyRate.max || 0}
                  onChange={(valueString) => handleInputChange({
                    target: {
                      name: 'jobFilter.budget.hourlyRate.max',
                      value: valueString ? parseFloat(valueString) : 0
                    }
                  })}
                >
                  <NumberInputField />
                </NumberInput>
              </FormControl>
            </SimpleGrid>
          </Box>
        )}

        {(formData.jobFilter.paymentDetails.workType === 'Fixed-price' || 
          formData.jobFilter.paymentDetails.workType === 'Both Fixed and Hourly') && (
          <Box bg="gray.50" p={6} borderRadius="md">
            <Text mb={2}>Fixed Price Range ($)</Text>
            <SimpleGrid columns={2} spacing={4}>
              <FormControl>
                <FormLabel>Min Price</FormLabel>
                <NumberInput
                  min={0}
                  value={formData.jobFilter.budget.fixedPrice.min || 0}
                  onChange={(valueString) => handleInputChange({
                    target: {
                      name: 'jobFilter.budget.fixedPrice.min',
                      value: valueString ? parseFloat(valueString) : 0
                    }
                  })}
                >
                  <NumberInputField />
                </NumberInput>
              </FormControl>
              <FormControl>
                <FormLabel>Max Price</FormLabel>
                <NumberInput
                  min={0}
                  value={formData.jobFilter.budget.fixedPrice.max || 0}
                  onChange={(valueString) => handleInputChange({
                    target: {
                      name: 'jobFilter.budget.fixedPrice.max',
                      value: valueString ? parseFloat(valueString) : 0
                    }
                  })}
                >
                  <NumberInputField />
                </NumberInput>
              </FormControl>
            </SimpleGrid>
          </Box>
        )}
      </Stack>
    </Box>
  );
};

export default BudgetSection;
