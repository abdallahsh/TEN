import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Input,
  Stack,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  FormControl,
  FormLabel,
  useToast,
  List,
  ListItem,
  Text,
} from '@chakra-ui/react';
import skills from '../../data/skills.json';

const SkillSelector = ({ selectedSkills = [], onSkillsChange, label, placeholder }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const toast = useToast();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter suggestions based on search query
  useEffect(() => {
    if (isOpen) {
      if (searchQuery.length > 0) {
        const filtered = skills.allSkills.filter(skill => 
          skill.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !selectedSkills.includes(skill)
        ).slice(0, 10); // Show top 10 matches when typing
        setSuggestions(filtered);
      } else {
        // Show all skills when input is focused but no query
        const availableSkills = skills.allSkills.filter(skill => !selectedSkills.includes(skill)).slice(0, 20); // Show first 20
        setSuggestions(availableSkills);
      }
    } else {
      setSuggestions([]);
    }
  }, [searchQuery, selectedSkills, isOpen]);

  const handleSelect = (skill) => {
    if (selectedSkills.length >= 10) {
      toast({
        title: "Maximum skills reached",
        description: "You can select up to 10 skills",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // Update the skills array properly
    const updatedSkills = [...selectedSkills];
    if (!updatedSkills.includes(skill)) {
      updatedSkills.push(skill);
      onSkillsChange(updatedSkills); // Call the parent handler
      setSearchQuery(''); // Clear search
      setSuggestions([]); // Clear suggestions
      setIsOpen(false); // Close dropdown
    }
  };

  const handleRemove = (skillToRemove) => {
    onSkillsChange(selectedSkills.filter(skill => skill !== skillToRemove));
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    // Update suggestions immediately when typing
    if (value.length > 0) {
      const filtered = skills.allSkills.filter(skill => 
        skill.toLowerCase().includes(value.toLowerCase()) &&
        !selectedSkills.includes(skill)
      ).slice(0, 5);
      setSuggestions(filtered);
      setIsOpen(true);
    } else {
      setSuggestions([]);
      setIsOpen(false);
    }
  };

  const handleInputFocus = () => {
    setIsOpen(true);
  };

  return (
    <FormControl position="relative">
      {label && <FormLabel>{label}</FormLabel>}
      
      <Box ref={dropdownRef}>
        <Input
          ref={inputRef}
          value={searchQuery}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          placeholder={placeholder}
          mb={2}
          isDisabled={selectedSkills.length >= 10}
        />

        {/* Selected skills */}
        <Wrap spacing={2} mt={4}>
          {selectedSkills.map(skill => (
            <WrapItem key={skill}>
              <Tag size="md" colorScheme="blue" borderRadius="full">
                <TagLabel>{skill}</TagLabel>
                <TagCloseButton onClick={() => handleRemove(skill)} />
              </Tag>
            </WrapItem>
          ))}
        </Wrap>

        {/* Suggestions dropdown */}
        {isOpen && suggestions.length > 0 && (
          <Box
            position="absolute"
            zIndex={10}
            bg="white"
            width="100%"
            boxShadow="lg"
            borderRadius="md"
            mt={1}
            maxH="200px"
            overflowY="auto"
          >
            <List spacing={0}>
              {suggestions.map(skill => (
                <ListItem
                  key={skill}
                  px={4}
                  py={2}
                  cursor="pointer"
                  _hover={{ bg: 'blue.50' }}
                  onClick={() => handleSelect(skill)}
                >
                  {skill}
                </ListItem>
              ))}
            </List>
          </Box>
        )}
      </Box>

      {selectedSkills.length >= 10 && (
        <Text fontSize="sm" color="orange.500" mt={2}>
          Maximum number of skills (10) reached
        </Text>
      )}
    </FormControl>
  );
};

export default SkillSelector;
