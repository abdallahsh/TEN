import React from 'react';
import { Tooltip, Icon } from '@chakra-ui/react';
import { InfoIcon } from '@chakra-ui/icons';
import { UPWORK_COLORS } from '../constants/sectionStyles';

export const FormTooltip = ({ label }) => (
  <Tooltip
    hasArrow
    label={label}
    placement="top"
    bg={UPWORK_COLORS.secondary}
    color="white"
    fontSize="sm"
    px={3}
    py={2}
  >
    <Icon
      as={InfoIcon}
      ml={2}
      cursor="help"
      color="gray.400"
      _hover={{ color: UPWORK_COLORS.primary }}
    />
  </Tooltip>
);
