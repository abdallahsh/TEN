import React from 'react';
import {
  Box,
  Stack,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Input,
  NumberInput,
  NumberInputField,
  SimpleGrid,
  Switch,
  Icon,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  SliderMark,
  Divider
} from '@chakra-ui/react';
import { AiOutlineStar } from 'react-icons/ai';
import { InfoIcon } from '@chakra-ui/icons';
import CountrySelector from '../CountrySelector';
import { sectionBaseStyle, sectionHeaderStyle, iconBaseStyle } from '../constants/sectionStyles';
import { FormTooltip } from '../components/FormTooltip';
import { SectionHeader } from '../components/SectionHeader';
import { SECTION_CONFIGS } from '../constants/sectionConfigs';

const ClientPreferencesSection = ({ formData, handleInputChange }) => {
  const handleSliderChange = (value) => {
    handleInputChange({
      target: {
        name: 'jobFilter.clientPreferences.minRating',
        value
      }
    });
  };

  const handleNumberChange = (field, value) => {
    handleInputChange({
      target: {
        name: `jobFilter.clientPreferences.${field}`,
        value: Number(value) || 0
      }
    });
  };

  const handleLocationChange = (type, locations) => {
    handleInputChange({
      target: {
        name: `jobFilter.clientPreferences.${type}`,
        value: locations
      }
    });
  };

  return (
    <Box {...sectionBaseStyle}>
      <SectionHeader {...SECTION_CONFIGS.clientPreferences} />

      <Stack spacing={4}>  {/* Reduced spacing from 8 to 4 */}
        <FormControl>
          <FormLabel display="flex" alignItems="center">
            Preferred Client Locations
            <FormTooltip label="You will receive jobs only from clients located in these countries" />
          </FormLabel>
          <CountrySelector
            selectedCountries={formData.jobFilter.clientPreferences.preferredLocations}
            onCountriesChange={(locations) => handleLocationChange('preferredLocations', locations)}
            placeholder="Search countries to include..."
          />
        </FormControl>

        <FormControl>
          <FormLabel display="flex" alignItems="center">
            Excluded Client Locations
            <FormTooltip label="Jobs from clients in these countries will be filtered out" />
          </FormLabel>
          <CountrySelector
            selectedCountries={formData.jobFilter.clientPreferences.excludedLocations}
            onCountriesChange={(locations) => handleLocationChange('excludedLocations', locations)}
            placeholder="Search countries to exclude..."
          />
        </FormControl>

        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
          <FormControl>
            <FormLabel>
              Minimum Client Rating
              <FormTooltip label="Only receive jobs from clients with this minimum rating or higher" />
            </FormLabel>
            <Stack spacing={2}>
              <Slider
                min={0}
                max={5}
                step={0.1}
                value={formData.jobFilter.clientPreferences.minRating}
                onChange={handleSliderChange}
              >
                <SliderMark value={0} mt={2}>0★</SliderMark>
                <SliderMark value={2.5} mt={2}>2.5★</SliderMark>
                <SliderMark value={5} mt={2}>5★</SliderMark>
                <SliderTrack>
                  <SliderFilledTrack />
                </SliderTrack>
                <SliderThumb boxSize={6} />
              </Slider>
              <Text fontSize="sm" color="blue.600" fontWeight="medium" mt={4}>
                Selected: {formData.jobFilter.clientPreferences.minRating.toFixed(1)}★
              </Text>
            </Stack>
          </FormControl>

          <FormControl>
            <FormLabel>
              Client History
              <FormTooltip label="Set minimum requirements for client's hiring history" />
            </FormLabel>
            <Stack spacing={4}>
              <Box>
                <Text fontSize="sm" mb={1}>Minimum Jobs Posted</Text>
                <NumberInput 
                  min={0}
                  value={formData.jobFilter.clientPreferences.minTotalJobs}
                  onChange={(value) => handleNumberChange('minTotalJobs', value)}
                >
                  <NumberInputField />
                </NumberInput>
              </Box>
              <Box>
                <Text fontSize="sm" mb={1}>Minimum Hires</Text>
                <NumberInput 
                  min={0}
                  value={formData.jobFilter.clientPreferences.minTotalHires}
                  onChange={(value) => handleNumberChange('minTotalHires', value)}
                >
                  <NumberInputField />
                </NumberInput>
              </Box>
            </Stack>
          </FormControl>

          <FormControl>
            <FormLabel>
              Client Spending
              <FormTooltip label="Set minimum amount client must have spent on Upwork" />
            </FormLabel>
            <NumberInput 
              min={0}
              value={formData.jobFilter.clientPreferences.minTotalSpent}
              onChange={(value) => handleNumberChange('minTotalSpent', value)}
            >
              <NumberInputField />
            </NumberInput>
            <Text fontSize="sm" color="gray.600" mt={1}>
              Minimum USD spent on platform
            </Text>
          </FormControl>

          <FormControl display="flex" flexDir="column">
            <FormLabel>
              Payment Verification
              <FormTooltip label="Only receive jobs from clients with verified payment method" />
            </FormLabel>
            <Switch
              name="jobFilter.clientPreferences.paymentVerified"
              isChecked={formData.jobFilter.clientPreferences.paymentVerified}
              onChange={handleInputChange}
              size="lg"
              colorScheme="green"
            />
          </FormControl>
        </SimpleGrid>
      </Stack>
    </Box>
  );
};

export default ClientPreferencesSection;
