import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Input,
  List,
  ListItem,
  Tag,
  TagLabel,
  TagCloseButton,
  VStack,
} from '@chakra-ui/react';
import countriesData from '../../data/countries.json';

const CountrySelector = ({ selectedCountries = [], onCountriesChange, placeholder }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (searchTerm.length > 0) {
      const filtered = countriesData.allCountries.filter(
        country => 
          country.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !selectedCountries.includes(country)
      );
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [searchTerm, selectedCountries]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setSuggestions([]);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <Box ref={wrapperRef} position="relative">
      <Input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
        mb={2}
        size="lg"
        borderColor="gray.300"
        _hover={{ borderColor: 'blue.400' }}
        _focus={{ borderColor: 'blue.500', boxShadow: '0 0 0 1px blue.500' }}
      />

      {suggestions.length > 0 && (
        <List
          position="absolute"
          top="calc(100% + 5px)"
          left={0}
          right={0}
          maxH="300px"
          overflowY="auto"
          bg="white"
          borderWidth="1px"
          borderRadius="md"
          boxShadow="xl"
          zIndex={9999}
          mt={0}
          py={2}
        >
          {suggestions.map(country => (
            <ListItem
              key={country}
              px={4}
              py={2}
              cursor="pointer"
              transition="all 0.2s"
              _hover={{ bg: 'blue.50' }}
              _active={{ bg: 'blue.100' }}
              onClick={() => {
                onCountriesChange([...selectedCountries, country]);
                setSearchTerm('');
                setSuggestions([]);
              }}
            >
              {country}
            </ListItem>
          ))}
        </List>
      )}

      <VStack mt={4} spacing={2} align="flex-start">
        {selectedCountries.map(country => (
          <Tag
            key={country}
            size="lg"
            borderRadius="full"
            variant="solid"
            colorScheme="blue"
          >
            <TagLabel>{country}</TagLabel>
            <TagCloseButton 
              onClick={() => onCountriesChange(
                selectedCountries.filter(c => c !== country)
              )}
            />
          </Tag>
        ))}
      </VStack>
    </Box>
  );
};

export default CountrySelector;
