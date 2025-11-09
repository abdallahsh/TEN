import React from 'react';
import { Box, Stack, HStack, Switch, Icon, UnorderedList, ListItem, Text } from '@chakra-ui/react';
import { SECTION_CONFIGS } from '../constants/sectionConfigs';
import { SectionHeader } from '../components/SectionHeader';
import { sectionBaseStyle } from '../constants/sectionStyles';

const AISection = ({ formData, handleInputChange }) => {
  const config = SECTION_CONFIGS.ai;
  
  return (
    <Box {...sectionBaseStyle}>
      <SectionHeader {...config} />
      
      <Box p={6} bg="gray.50" borderRadius="md">
        <Text fontSize="md" mb={4}>
          Enable AI analysis to receive:
        </Text>
        <UnorderedList spacing={3}>
          <ListItem>Smart job quality scoring</ListItem>
          <ListItem>Risk level assessment</ListItem>
          <ListItem>Competitive analysis</ListItem>
          <ListItem>Bid range suggestions</ListItem>
        </UnorderedList>
        <HStack justify="space-between" align="center" mt={6}>
          <Text fontWeight="medium">Enable AI Analysis</Text>
          <Switch
            name="aiEnabled"
            isChecked={formData.aiEnabled}
            onChange={handleInputChange}
            colorScheme="blue"
            size="lg"
          />
        </HStack>
      </Box>
    </Box>
  );
};

export default AISection;
