import React from 'react';
import { Stack, Box, Heading, Text, Icon, Tooltip } from '@chakra-ui/react';
import { InfoIcon } from '@chakra-ui/icons';
import { UPWORK_COLORS } from '../constants/sectionStyles';

export const SectionHeader = ({ title, icon, description }) => (
  <Stack 
    direction="row" 
    align="center" 
    mb={6} 
    pb={4} 
    borderBottom="1px" 
    borderColor={UPWORK_COLORS.border}
  >
    <Icon as={icon} w={5} h={5} color={UPWORK_COLORS.primary} />
    <Box>
      <Heading size="md" color={UPWORK_COLORS.secondary}>{title}</Heading>
      {description && (
        <Text fontSize="sm" color="gray.600">{description}</Text>
      )}
    </Box>
    {description && (
      <Tooltip 
        hasArrow 
        label={description} 
        placement="top-end"
        bg={UPWORK_COLORS.secondary}
      >
        <InfoIcon 
          ml={2} 
          color="gray.400" 
          cursor="help"
          _hover={{ color: UPWORK_COLORS.primary }}
        />
      </Tooltip>
    )}
  </Stack>
);
