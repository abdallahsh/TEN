import React, { useState } from 'react';
import {
  Box,
  Stack,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Input,
  Button,
  HStack,
  Switch,
  Icon
} from '@chakra-ui/react';
import { AiOutlineInfoCircle } from 'react-icons/ai';
import { ChevronDownIcon, ChevronUpIcon } from '@chakra-ui/icons';
import EmojiPicker from '../components/EmojiPicker';
import { sectionBaseStyle, sectionHeaderStyle, iconBaseStyle } from '../constants/sectionStyles';
import { SECTION_CONFIGS } from '../constants/sectionConfigs';
import { SectionHeader } from '../components/SectionHeader';

const BasicInfoSection = ({ formData, handleInputChange, setFormData }) => {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const config = SECTION_CONFIGS.basicInfo;

  const handleEmojiSelect = (emoji) => {
    setFormData(prev => ({
      ...prev,
      titlePrefix: emoji
    }));
    setShowEmojiPicker(false);
  };

  return (
    <Box {...sectionBaseStyle}>
      <SectionHeader {...config} />

      <Stack spacing={8}>
        <FormControl>
          <FormLabel>Feed Title</FormLabel>
          <Input
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="e.g. React Developer Jobs"
          />
        </FormControl>
        <FormControl>
          <FormLabel>Notification Prefix</FormLabel>
          <Box position="relative">
            <Button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              rightIcon={showEmojiPicker ? <ChevronUpIcon /> : <ChevronDownIcon />}
            >
              {formData.titlePrefix}
            </Button>
            
            {showEmojiPicker && (
              <EmojiPicker 
                onSelect={handleEmojiSelect}
                currentEmoji={formData.titlePrefix}
              />
            )}
          </Box>
        </FormControl>

        <FormControl>
          <HStack justify="space-between" align="start">
            <Box>
              <Text fontWeight="medium">Strict Mode</Text>
              <Text fontSize="sm" color="gray.500">
                Only receive jobs that match ALL your filter criteria
              </Text>
            </Box>
            <Switch
              name="strictMode"
              isChecked={formData.strictMode}
              onChange={handleInputChange}
              colorScheme="purple"
              size="lg"
            />
          </HStack>
        </FormControl>
      </Stack>
    </Box>
  );
};

export default BasicInfoSection;
