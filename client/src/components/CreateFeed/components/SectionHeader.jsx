import React from 'react';
import { Stack, Box, Heading, Text, Icon } from '@chakra-ui/react';
import { UPWORK_COLORS, sectionHeaderStyle } from '../constants/sectionStyles';

export const SectionHeader = ({ title, icon, description }) => (
  <Stack {...sectionHeaderStyle}>
    <Icon as={icon} w={5} h={5} color={UPWORK_COLORS.primary} mr={2} />
    <Box pl={2}>
      <Heading size="md" color={UPWORK_COLORS.secondary} fontWeight="bold">{title}</Heading>
      {description && (
        <Text fontSize="sm" color="gray.700" fontWeight="medium" mt={1}>{description}</Text>
      )}
    </Box>
  </Stack>
);
