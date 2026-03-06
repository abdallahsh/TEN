import React from 'react';
import {
  Box,
  Stack,
  FormControl,
  FormLabel,
  Text,
  Input,
  Button,
  Wrap,
  WrapItem,
  Tag,
  TagLabel,
  TagCloseButton,
  useColorModeValue,
} from '@chakra-ui/react';
import { SECTION_CONFIGS } from '../constants/sectionConfigs';
import { SectionHeader } from '../components/SectionHeader';
import { sectionBaseStyle } from '../constants/sectionStyles';
import { FormTooltip } from '../components/FormTooltip';

const KeywordsSection = ({ formData, handleInputChange }) => {
  const config = SECTION_CONFIGS.keywords;
  const [includeKeyword, setIncludeKeyword] = React.useState('');
  const [excludeKeyword, setExcludeKeyword] = React.useState('');

  const handleAddKeyword = (type, keyword) => {
    if (!keyword.trim()) return;

    const currentKeywords = formData.jobFilter[type] || [];
    if (!currentKeywords.includes(keyword.trim())) {
      handleInputChange({
        target: {
          name: `jobFilter.${type}`,
          value: [...currentKeywords, keyword.trim()]
        }
      });
    }
    if (type === 'includeKeywords') {
      setIncludeKeyword('');
    } else {
      setExcludeKeyword('');
    }
  };

  const handleRemoveKeyword = (type, keywordToRemove) => {
    const currentKeywords = formData.jobFilter[type] || [];
    handleInputChange({
      target: {
        name: `jobFilter.${type}`,
        value: currentKeywords.filter(keyword => keyword !== keywordToRemove)
      }
    });
  };

  const handleKeyPress = (e, type, keyword) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddKeyword(type, keyword);
    }
  };

  return (
    <Box {...sectionBaseStyle}>
      <SectionHeader {...config} />

      <Stack spacing={8}>
        <FormControl>
          <FormLabel display="flex" alignItems="center">
            Include Keywords
            <FormTooltip label="Jobs must contain at least one of these keywords in the title or description" />
          </FormLabel>
          <Stack spacing={3}>
            <Box display="flex" gap={2}>
              <Input
                placeholder="Enter keyword to include"
                value={includeKeyword}
                onChange={(e) => setIncludeKeyword(e.target.value)}
                onKeyPress={(e) => handleKeyPress(e, 'includeKeywords', includeKeyword)}
              />
              <Button
                onClick={() => handleAddKeyword('includeKeywords', includeKeyword)}
                colorScheme="blue"
                isDisabled={!includeKeyword.trim()}
              >
                Add
              </Button>
            </Box>
            <Wrap spacing={2}>
              {(formData.jobFilter.includeKeywords || []).map(keyword => (
                <WrapItem key={keyword}>
                  <Tag size="md" colorScheme="green" borderRadius="full">
                    <TagLabel>{keyword}</TagLabel>
                    <TagCloseButton onClick={() => handleRemoveKeyword('includeKeywords', keyword)} />
                  </Tag>
                </WrapItem>
              ))}
            </Wrap>
          </Stack>
        </FormControl>

        <FormControl>
          <FormLabel display="flex" alignItems="center">
            Exclude Keywords
            <FormTooltip label="Jobs containing these keywords will be filtered out completely" />
          </FormLabel>
          <Stack spacing={3}>
            <Box display="flex" gap={2}>
              <Input
                placeholder="Enter keyword to exclude"
                value={excludeKeyword}
                onChange={(e) => setExcludeKeyword(e.target.value)}
                onKeyPress={(e) => handleKeyPress(e, 'excludeKeywords', excludeKeyword)}
              />
              <Button
                onClick={() => handleAddKeyword('excludeKeywords', excludeKeyword)}
                colorScheme="red"
                isDisabled={!excludeKeyword.trim()}
              >
                Add
              </Button>
            </Box>
            <Wrap spacing={2}>
              {(formData.jobFilter.excludeKeywords || []).map(keyword => (
                <WrapItem key={keyword}>
                  <Tag size="md" colorScheme="red" borderRadius="full">
                    <TagLabel>{keyword}</TagLabel>
                    <TagCloseButton onClick={() => handleRemoveKeyword('excludeKeywords', keyword)} />
                  </Tag>
                </WrapItem>
              ))}
            </Wrap>
            <Text fontSize="sm" color="orange.600">
              Use carefully - jobs with these keywords will never appear in your feed
            </Text>
          </Stack>
        </FormControl>
      </Stack>
    </Box>
  );
};

export default KeywordsSection;