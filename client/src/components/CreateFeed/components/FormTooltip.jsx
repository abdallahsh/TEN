import React, { useState } from 'react';
import { Icon, Popover, PopoverTrigger, PopoverContent, PopoverBody, Box } from '@chakra-ui/react';
import { InfoIcon } from '@chakra-ui/icons';
import { UPWORK_COLORS } from '../constants/sectionStyles';

export const FormTooltip = ({ label }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  return (
    <Popover isOpen={isOpen} onClose={() => setIsOpen(false)} placement="top">
      <PopoverTrigger>
        <Box
          as="button"
          type="button"
          ml={2}
          p={1}
          borderRadius="full"
          bg="gray.50"
          border="1px solid"
          borderColor="gray.200"
          _hover={{
            bg: "blue.50",
            borderColor: "blue.200",
            transform: "scale(1.05)"
          }}
          _active={{
            bg: "blue.100",
            transform: "scale(0.95)"
          }}
          transition="all 0.2s"
          display="inline-flex"
          alignItems="center"
          justifyContent="center"
          onClick={handleClick}
        >
          <Icon
            as={InfoIcon}
            w={3}
            h={3}
            color="gray.500"
            _hover={{ color: UPWORK_COLORS.primary }}
          />
        </Box>
      </PopoverTrigger>
      <PopoverContent
        bg="white"
        color="gray.700"
        fontSize="sm"
        px={4}
        py={3}
        borderRadius="lg"
        boxShadow="lg"
        border="1px solid"
        borderColor="gray.100"
        _focus={{ boxShadow: "lg" }}
      >
        <PopoverBody fontWeight="medium" lineHeight="1.5">
          {label}
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
};
