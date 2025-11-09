import React from 'react';
import {
  Box,
  Stack,
  Text,
  Wrap,
  WrapItem,
  Button
} from '@chakra-ui/react';

const EmojiPicker = ({ onSelect, currentEmoji }) => {
  const emojiCategories = {
    "Popular": ["🔥", "⭐", "💼", "✨"],
    "Attention": ["📢", "❗", "⚡", "💡"],
    "Work": ["💻", "📝", "🛠️", "💪"],
    "Money": ["💰", "🤑", "💎", "💸"]
  };

  return (
    <Box
      position="absolute"
      zIndex={10}
      bg="white"
      boxShadow="lg"
      borderRadius="md"
      p={4}
      maxW="300px"
      mt={2}
    >
      <Stack spacing={4}>
        {Object.entries(emojiCategories).map(([category, emojis]) => (
          <Box key={category}>
            <Text fontSize="sm" color="gray.600" mb={2}>
              {category}
            </Text>
            <Wrap spacing={2}>
              {emojis.map(emoji => (
                <WrapItem key={emoji}>
                  <Button
                    size="sm"
                    variant={emoji === currentEmoji ? "solid" : "ghost"}
                    colorScheme={emoji === currentEmoji ? "blue" : "gray"}
                    onClick={() => onSelect(emoji)}
                    h="40px"
                    w="40px"
                    p={0}
                  >
                    {emoji}
                  </Button>
                </WrapItem>
              ))}
            </Wrap>
          </Box>
        ))}
      </Stack>
    </Box>
  );
};

export default EmojiPicker;
