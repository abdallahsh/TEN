import React from 'react';
import {
  Box,
  Stack,
  FormControl,
  FormLabel,
  Select,
  NumberInput,
  NumberInputField,
  Tooltip,
  Icon,
  SimpleGrid
} from '@chakra-ui/react';
import { InfoIcon } from '@chakra-ui/icons';
import { CATEGORY_LIST, ALL_SUBCATEGORIES, ALL_CATEGORIES } from '../constants/categories';
import { SECTION_CONFIGS } from '../constants/sectionConfigs';
import { SectionHeader } from '../components/SectionHeader';
import { sectionBaseStyle, formControlStyle, gridSpacing } from '../constants/sectionStyles';
import { FormTooltip } from '../components/FormTooltip';

const experienceLevels = {
  "Entry level": "Entry level",
  "Intermediate": "Intermediate",
  "Expert": "Expert"
};

const projectTypes = {
  "One-time project": "One-time project",
  "Ongoing project": "Ongoing project",
  "Complex project": "Complex project"
};

const durationOptions = [
  "Less than 1 month",
  "1 to 3 months",
  "3 to 6 months",
  "More than 6 months"
];

const hoursPerWeekOptions = [
  "Less than 10 hrs/week",
  "10-20 hrs/week",
  "20-30 hrs/week",
  "30+ hrs/week"
];

const JobRequirementsSection = ({ formData, handleInputChange }) => {
  const config = SECTION_CONFIGS.jobRequirements;
  
  return (
    <Box {...sectionBaseStyle}>
      <SectionHeader {...config} />
      
      <Stack spacing={8}>
        <FormControl>
          <FormLabel>
            Job Category
            <FormTooltip label="Select the specific job category" />
          </FormLabel>
          <Select
            name="jobFilter.category"
            value={formData.jobFilter.category || ''}
            onChange={handleInputChange}
            placeholder="Select Job Category"
          >
            {ALL_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </FormControl>

        <SimpleGrid columns={{ base: 1, md: 2 }} {...gridSpacing}>
          <FormControl {...formControlStyle}>
            <FormLabel>Experience Level</FormLabel>
            <Select
              name="jobFilter.experienceLevel"
              value={formData.jobFilter.experienceLevel}
              onChange={handleInputChange}
            >
              <option value="">Select Level</option>
              {Object.entries(experienceLevels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </FormControl>

          <FormControl {...formControlStyle}>
            <FormLabel>Project Type</FormLabel>
            <Select
              name="jobFilter.projectType"
              value={formData.jobFilter.projectType}
              onChange={handleInputChange}
            >
              <option value="">Select Type</option>
              {Object.entries(projectTypes).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </FormControl>

          <FormControl {...formControlStyle}>
            <FormLabel>Project Duration</FormLabel>
            <Select
              name="jobFilter.paymentDetails.duration"
              value={formData.jobFilter.paymentDetails.duration}
              onChange={handleInputChange}
            >
              <option value="">Select Duration</option>
              {durationOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </Select>
          </FormControl>

          <FormControl {...formControlStyle}>
            <FormLabel>Hours Per Week</FormLabel>
            <Select
              name="jobFilter.hoursPerWeek"
              value={formData.jobFilter.hoursPerWeek}
              onChange={handleInputChange}
            >
              <option value="">Select Hours</option>
              {hoursPerWeekOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </Select>
          </FormControl>

          <FormControl {...formControlStyle}>
            <FormLabel display="flex" alignItems="center">
              Minimum Connects Required
              <FormTooltip label="Minimum number of Upwork connects needed to submit a proposal" />
            </FormLabel>
            <NumberInput min={0} max={30}>
              <NumberInputField
                name="jobFilter.connectsRequired.min"
                value={formData.jobFilter.connectsRequired.min}
                onChange={handleInputChange}
              />
            </NumberInput>
          </FormControl>

          <FormControl {...formControlStyle}>
            <FormLabel display="flex" alignItems="center">
              Maximum Connects Required
              <FormTooltip label="Maximum number of Upwork connects you're willing to spend on a proposal" />
            </FormLabel>
            <NumberInput min={0} max={30}>
              <NumberInputField
                name="jobFilter.connectsRequired.max"
                value={formData.jobFilter.connectsRequired.max}
                onChange={handleInputChange}
              />
            </NumberInput>
          </FormControl>
        </SimpleGrid>
      </Stack>
    </Box>
  );
};

export default JobRequirementsSection;
