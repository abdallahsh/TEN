import React from 'react';
import {
  Box,
  Stack,
  FormControl,
  FormLabel,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { SECTION_CONFIGS } from '../constants/sectionConfigs';
import { SectionHeader } from '../components/SectionHeader';
import { sectionBaseStyle } from '../constants/sectionStyles';
import { FormTooltip } from '../components/FormTooltip';
import SkillSelector from '../SkillSelector';

const SkillsSection = ({ formData, handleInputChange }) => {
  const config = SECTION_CONFIGS.skills;
  const handleSkillChange = (type) => (skills) => {
    handleInputChange({
      target: {
        name: `jobFilter.${type}`,
        value: skills
      }
    });
  };

  return (
    <Box {...sectionBaseStyle}>
      <SectionHeader {...config} />

      <Stack spacing={8}>
        <FormControl>
          <FormLabel display="flex" alignItems="center">
            Required Skills
            <FormTooltip label="Jobs must include at least one of these skills to match" />
          </FormLabel>
          <SkillSelector
            placeholder="Select required skills"
            selectedSkills={formData.jobFilter.requiredSkills}
            onSkillsChange={handleSkillChange('requiredSkills')}
          />
        </FormControl>

        <FormControl>
          <FormLabel display="flex" alignItems="center">
            Excluded Skills
            <FormTooltip label="Jobs with these skills will be completely filtered out" />
          </FormLabel>
          <SkillSelector
            placeholder="Select skills to exclude"
            selectedSkills={formData.jobFilter.excludedSkills}
            onSkillsChange={handleSkillChange('excludedSkills')}
            colorScheme="yellow"
          />
          <Text fontSize="sm" color="orange.600" mt={1}>
            Use carefully - jobs with these skills will never appear in your feed
          </Text>
        </FormControl>
      </Stack>
    </Box>
  );
};

export default SkillsSection;
