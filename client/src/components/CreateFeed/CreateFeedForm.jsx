import React, { useState, useEffect } from 'react';
import * as Yup from 'yup';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Stack,
  Text,
  Select,
  Switch,
  NumberInput,
  NumberInputField,
  SimpleGrid,
  Container,
  VStack,
  HStack,
  Wrap,
  WrapItem,
  useToast,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  SliderMark,
  List,
  ListItem,
  Heading,
  Icon,
  Checkbox,
  Progress,
  UnorderedList,
  Tooltip,
  Image,
  Badge,
  Divider,
  FormErrorMessage,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from '@chakra-ui/react';

// Separate import for icons
import { 
  InfoIcon,
  ChevronDownIcon,
  ChevronUpIcon 
} from '@chakra-ui/icons';

import { FiInfo, FiUser, FiDollarSign, FiClock, FiLink, FiEdit, FiPlus } from 'react-icons/fi';
import { AiOutlineInfoCircle, AiOutlineRobot, AiOutlineTool, AiOutlineDollar, AiOutlineStar } from 'react-icons/ai';

import SkillSelector from './SkillSelector';
import skills from '../../data/skills.json';
import CountrySelector from './CountrySelector';

// Add new imports for modular components
import BasicInfoSection from './sections/BasicInfoSection';
import JobRequirementsSection from './sections/JobRequirementsSection';
import BudgetSection from './sections/BudgetSection';
import SkillsSection from './sections/SkillsSection';
import ClientPreferencesSection from './sections/ClientPreferencesSection';
import AISection from './sections/AISection';
import KeywordsSection from './sections/KeywordsSection';

const logoPath = '/assets/images/hero.png'; // Update path to your 1024x1024 image

const notificationEmojis = [
  "🔔", "🚨", "✨", "🎯", "💫", "⭐", "🔥", "📢", "💎", "🌟",
  "✅", "💼", "📌", "💡", "🎉", "🆕", "⚡", "🔍", "💰", "🎖️",
  "📱", "🎨", "🛠️", "💻", "🎓", "📊", "🔧", "📈", "🎤", "🏆"
];

const validationSchema = Yup.object().shape({
  title: Yup.string()
    .required('Feed title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must not exceed 100 characters'),
  titlePrefix: Yup.string()
    .required('Notification prefix is required'),
  jobFilter: Yup.object().shape({
    experienceLevel: Yup.string(),
    paymentDetails: Yup.object().shape({
      workType: Yup.string(),
      duration: Yup.string()
    }),
    projectType: Yup.string(),
    requiredSkills: Yup.array()
      .of(Yup.string())
      .min(1, 'At least one required skill is needed'),
    excludedSkills: Yup.array()
      .of(Yup.string()),
    includeKeywords: Yup.array()
      .of(Yup.string()),
    excludeKeywords: Yup.array()
      .of(Yup.string()),
    budget: Yup.object().shape({
      hourlyRate: Yup.object().when('../paymentDetails.workType', {
        is: (val) => val === 'Hourly' || val === 'Both Fixed and Hourly',
        then: schema => Yup.object().shape({
          min: Yup.number()
            .min(0, 'Minimum rate cannot be negative')
            .required('Minimum hourly rate is required'),
          max: Yup.number()
            .min(Yup.ref('min'), 'Maximum rate must be greater than minimum rate')
            .required('Maximum hourly rate is required')
        })
      }),
      fixedPrice: Yup.object().when('../paymentDetails.workType', {
        is: (val) => val === 'Fixed-price' || val === 'Both Fixed and Hourly',
        then: schema => Yup.object().shape({
          min: Yup.number()
            .min(0, 'Minimum price cannot be negative')
            .required('Minimum fixed price is required'),
          max: Yup.number()
            .min(Yup.ref('min'), 'Maximum price must be greater than minimum price')
            .required('Maximum fixed price is required')
        })
      })
    }),
    hoursPerWeek: Yup.string(),
    connectsRequired: Yup.object().shape({
      min: Yup.number()
        .min(0, 'Minimum connects cannot be negative'),
      max: Yup.number()
        .min(Yup.ref('min'), 'Maximum connects must be greater than minimum')
    }),
    featured: Yup.boolean(),
    clientPreferences: Yup.object().shape({
      minRating: Yup.number()
        .min(0, 'Minimum rating cannot be negative')
        .max(5, 'Maximum rating is 5'),
      minReviews: Yup.number()
        .min(0, 'Minimum reviews cannot be negative'),
      minTotalSpent: Yup.number()
        .min(0, 'Minimum total spent cannot be negative'),
      minHireRate: Yup.number()
        .min(0, 'Minimum hire rate cannot be negative')
        .max(100, 'Maximum hire rate is 100%'),
      paymentVerified: Yup.boolean(),
      preferredLocations: Yup.array().of(Yup.string()),
      excludedLocations: Yup.array().of(Yup.string()),
      minTotalJobs: Yup.number()
        .min(0, 'Minimum total jobs cannot be negative'),
      minTotalHires: Yup.number()
        .min(0, 'Minimum total hires cannot be negative'),
      maxSignupDate: Yup.date()
        .max(new Date(), 'Cannot select a future date')
    }),
    proposalDeadline: Yup.number()
      .min(0, 'Deadline cannot be negative')
      .max(30, 'Deadline cannot exceed 30 days'),
    jobSuccessScore: Yup.number()
      .min(0, 'Score cannot be negative')
      .max(100, 'Score cannot exceed 100%')
  })
});

const UPWORK_COLORS = {
  primary: '#14a800',     // Upwork green
  secondary: '#001e00',   // Dark green
  background: '#f2f7f2',  // Light green background
  border: '#e4ebe4',      // Border color
  hover: '#3c8224'        // Darker green for hover states
};

const SectionBox = ({ children }) => (
  <Box
    bg="white"
    p={6}
    borderRadius="md"
    boxShadow="sm"
    borderWidth="1px"
    borderColor={UPWORK_COLORS.border}
    mb={6}
    mx={0}
    width="100%"
    maxW="100%"
    transition="all 0.2s"
    _hover={{
      borderColor: UPWORK_COLORS.primary,
      boxShadow: 'sm'
    }}
  >
    {children}
  </Box>
);

const experienceLevels = {
  "Entry level": "Entry level",
  "Intermediate": "Intermediate",
  "Expert": "Expert"
};

const projectTypes = {
  "One-time project": "One-time project",
  "Ongoing project": "Ongoing project",
  "Complex project": "Complex project"
};

const workTypes = {
  "Fixed-price": "Fixed-price",
  "Hourly": "Hourly",
  "Both Fixed and Hourly": "Both Fixed and Hourly",
};

const durationOptions = [
  "Less than 1 month",
  "1 to 3 months",
  "3 to 6 months",
  "More than 6 months"
];

const hoursPerWeekOptions = [
  "Less than 10 hrs/week",
  "10-20 hrs/week",
  "20-30 hrs/week",
  "30+ hrs/week"
];

const initialValues = {
  title: '',
  titlePrefix: '🔔', 
  strictMode: false,
  aiEnabled: false,
  jobFilter: {
    category: '',  // Add category field
    experienceLevel: '',
    paymentDetails: {
      workType: '',
      duration: ''
    },
    projectType: '',
    requiredSkills: [],
    excludedSkills: [],
    includeKeywords: [],
    excludeKeywords: [],
    budget: {
      hourlyRate: {
        min: 0,
        max: 0
      },
      fixedPrice: {
        min: 0,
        max: 0
      }
    },
    hoursPerWeek: '',
    connectsRequired: {
      min: 0,
      max: 0
    },
    featured: false,
    clientPreferences: {
      minRating: 0,
      minReviews: 0,
      minTotalSpent: 0,
      minHireRate: 0,
      paymentVerified: false,
      preferredLocations: [],
      excludedLocations: [],
      minTotalJobs: 0,
      minTotalHires: 0,
      maxSignupDate: "",
    },
    proposalDeadline: 0, // New field
    jobSuccessScore: 0,  // New field
    projectComplexity: 'Any', // New field
    responseTime: 0, // New field
  },
};

const renderTooltip = (label, description) => (
  <Tooltip hasArrow label={description} placement="top">
    <InfoIcon ml={2} color="gray.400" />
  </Tooltip>
);

const validateFormData = (data) => {
  const errors = [];
  
  // Only validate the title field
  if (!data.title?.trim()) {
    errors.push('Feed title is required');
  } else if (data.title.length < 3) {
    errors.push('Title must be at least 3 characters');
  } else if (data.title.length > 100) {
    errors.push('Title must not exceed 100 characters');
  }

  return errors;
};

const CreateFeedForm = () => {
  const toast = useToast();
  const tg = window.Telegram?.WebApp;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(initialValues);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [currentEmoji, setCurrentEmoji] = useState(() => {
    const randomEmoji = notificationEmojis[Math.floor(Math.random() * notificationEmojis.length)];
    // Update formData with the random emoji immediately
    setFormData(prev => ({
      ...prev,
      titlePrefix: randomEmoji
    }));
    return randomEmoji;
  });

  useEffect(() => {
    console.log('CreateFeedForm mounting...');
    if (tg) {
      try {
        console.log('Initializing TG WebApp in component...');
        tg.ready();
        tg.expand();
        console.log('TG WebApp initialization successful in component');
      } catch (error) {
        console.error('TG WebApp initialization failed in component:', error);
        toast({
          title: "Error",
          description: "Failed to initialize Telegram WebApp",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      }
    } else {
      console.warn('TG WebApp not available in component');
    }
    return () => {
      console.log('CreateFeedForm unmounting...');
    };
  }, []);

  useEffect(() => {
    // Parse URL parameters for edit mode and telegramId
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const feedData = params.get('feedData');
    
    if (mode === 'edit' && feedData) {
      try {
        const decodedData = JSON.parse(decodeURIComponent(feedData));
        
        // Ensure budget structure is properly maintained
        const mergedJobFilter = {
          ...initialValues.jobFilter,
          ...decodedData.jobFilter,
          budget: {
            ...initialValues.jobFilter.budget,
            ...decodedData.jobFilter?.budget,
            hourlyRate: {
              ...initialValues.jobFilter.budget.hourlyRate,
              ...decodedData.jobFilter?.budget?.hourlyRate
            },
            fixedPrice: {
              ...initialValues.jobFilter.budget.fixedPrice,
              ...decodedData.jobFilter?.budget?.fixedPrice
            }
          },
          paymentDetails: {
            ...initialValues.jobFilter.paymentDetails,
            ...decodedData.jobFilter?.paymentDetails
          },
          clientPreferences: {
            ...initialValues.jobFilter.clientPreferences,
            ...decodedData.jobFilter?.clientPreferences
          },
          connectsRequired: {
            ...initialValues.jobFilter.connectsRequired,
            ...decodedData.jobFilter?.connectsRequired
          }
        };
        
        // Make sure telegramId is set in the form data
        setFormData({
          ...initialValues,
          ...decodedData,
          jobFilter: mergedJobFilter,
          telegramId: decodedData.telegramId || params.get('telegramId') || '7800350958' // Fallback to fixed ID
        });
        console.log('Loaded edit data:', decodedData);
      } catch (error) {
        console.error('Error parsing feed data:', error);
        toast({
          title: "Error",
          description: "Failed to load feed data for editing",
          status: "error",
          duration: 5000,
        });
      }
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle nested object updates
    const setNestedValue = (obj, path, value) => {
      const copy = { ...obj };
      const pathArray = path.split('.');
      let current = copy;
      
      for (let i = 0; i < pathArray.length - 1; i++) {
        current = current[pathArray[i]];
      }
      
      current[pathArray[pathArray.length - 1]] = value;
      return copy;
    };

    setFormData(prev => {
      if (name.includes('.')) {
        return setNestedValue(prev, name, type === 'checkbox' ? checked : value);
      }
      return {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };
    });
  };

  // Update slider handler
  const handleSliderChange = (value) => {
    setFormData(prev => ({
      ...prev,
      jobFilter: {
        ...prev.jobFilter,
        clientPreferences: {
          ...prev.jobFilter.clientPreferences,
          minRating: value
        }
      }
    }));
  };

  // Add new handler for client preferences number inputs
  const handleClientPreferencesNumberChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      jobFilter: {
        ...prev.jobFilter,
        clientPreferences: {
          ...prev.jobFilter.clientPreferences,
          [field]: Number(value) || 0
        }
      }
    }));
  };

  // Update form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate form data before submission
      const validationErrors = validateFormData(formData);
      if (validationErrors.length > 0) {
        validationErrors.forEach(error => {
          toast({
            title: "Validation Error",
            description: error,
            status: "error",
            duration: 3000,
            isClosable: true,
            position: "top"
          });
        });
        return;
      }

      setIsSubmitting(true);
      const telegramId = window?.Telegram?.WebApp?.initDataUnsafe?.user?.id;

      if (!telegramId) {
        throw new Error('Please open this form through Telegram');
      }

      const isEditMode = formData._id != null;
      const endpoint = isEditMode 
        ? `/api/v1/feeds/${formData._id}`
        : "/api/v1/feeds";

      const response = await fetch(endpoint, {
        method: isEditMode ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, telegramId })
      });

      if (!response.ok) {
        const errorData = await response.json();
        // Handle specific error cases
        if (errorData.errors) {
          Object.values(errorData.errors).forEach(error => {
            toast({
              title: "Validation Error",
              description: error.message,
              status: "error",
              duration: 3000,
              isClosable: true,
              position: "top"
            });
          });
          return;
        }
        throw new Error(errorData.message || 'Failed to save feed');
      }

      await response.json();
      toast({
        title: isEditMode ? "✅ Feed Updated Successfully!" : "🎉 Feed Created Successfully!",
        description: isEditMode 
          ? "Your feed settings have been updated and saved. You'll start receiving notifications with the new filters."
          : "Your new feed has been created! You'll start receiving job notifications based on your preferences.",
        status: "success",
        duration: 5000,
        isClosable: true,
        position: "top"
      });

      if (window?.Telegram?.WebApp) {
        window.Telegram.WebApp.close();
      }

    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        duration: 5000,
        position: "top"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkillInput = (skills, type) => {
    setFormData(prev => ({
      ...prev,
      jobFilter: {
        ...prev.jobFilter,
        [type]: skills
      }
    }));
  };

  const handleSkillChange = (type) => (skills) => {
    setFormData(prev => ({
      ...prev,
      jobFilter: {
        ...prev.jobFilter,
        [type]: skills
      }
    }));
  };

  const emojiCategories = {
    "Popular": ["🔥", "⭐", "💼", "✨"],
    "Attention": ["📢", "❗", "⚡", "💡"],
    "Work": ["💻", "📝", "🛠️", "💪"],
    "Money": ["💰", "💵", "💎", "🎯"]
  };

  const SectionHeader = ({ icon, title, description }) => (
    <Stack 
      direction="row" 
      align="center" 
      mb={6} 
      bg="gray.50" 
      p={4} 
      borderRadius="md"
      spacing={4}
    >
      <Icon as={icon} w={8} h={8} color="blue.500" />
      <Box>
        <Heading size="md" color="gray.700">{title}</Heading>
        <Text fontSize="sm" color="gray.600" mt={1}>{description}</Text>
      </Box>
    </Stack>
  );

  // Update emoji picker handler
  const handleEmojiClick = () => {
    setShowEmojiPicker(!showEmojiPicker);
  };

  const handleEmojiSelect = (emoji) => {
    setCurrentEmoji(emoji);
    setFormData(prev => ({
      ...prev,
      titlePrefix: currentEmoji
    }));
    setShowEmojiPicker(false);
  };

  return (
    <Container 
      maxW="100%" 
      p={{ base: 3, md: 8 }}
      mb={{ base: "80px", md: "80px" }}
      bg={UPWORK_COLORS.background}
      minH="100vh"
    >
      <form onSubmit={handleSubmit}>
        <VStack spacing={{ base: 4, md: 6 }} align="stretch">
          <Box
            bg="white"
            borderRadius="xl"
            overflow="hidden"
            position="relative"
            height={{ base: "320px", md: "500px", lg: "550px" }}
            mb={{ base: 4, md: 6 }}
            w="100%"
            boxShadow={{ base: "sm", md: "md" }}
          >
            <Box
              bg="rgba(20, 168, 0, 0.02)"
              position="absolute"
              top={0}
              left={0}
              right={0}
              bottom={0}
            />
            <Image
              src={logoPath}
              alt="Upwork Genie Hero"
              width="100%"
              height="100%"
              objectFit="cover"
              position="relative"
              zIndex={1}
            />
          </Box>

          <BasicInfoSection 
            formData={formData} 
            handleInputChange={handleInputChange} 
            setFormData={setFormData}
          />

          <JobRequirementsSection 
            formData={formData} 
            handleInputChange={handleInputChange}
          />

          <BudgetSection 
            formData={formData} 
            handleInputChange={handleInputChange}
          />

          <SkillsSection 
            formData={formData} 
            handleInputChange={handleInputChange}
          />

          <KeywordsSection 
            formData={formData} 
            handleInputChange={handleInputChange}
          />

          <ClientPreferencesSection 
            formData={formData} 
            handleInputChange={handleInputChange}
          />

          <AISection 
            formData={formData} 
            handleInputChange={handleInputChange}
          />

          {/* Submit Button */}
          <Box
            position="fixed"
            bottom={0}
            left={0}
            right={0}
            bg="white"
            borderTop="1px solid"
            borderColor={UPWORK_COLORS.border}
            px={{ base: 2, md: 4 }}
            py={{ base: 2, md: 3 }}
            zIndex={1000}
            shadow="lg"
          >
            <Container maxW="100%" px={{ base: 3, md: 4 }}>
              <Button
                w="full"
                h={{ base: "48px", md: "56px" }}
                fontSize={{ base: "md", md: "lg" }} // Keep only this fontSize
                bg={UPWORK_COLORS.primary}
                color="white"
                fontWeight="medium"
                type="submit"
                isLoading={isSubmitting}
                _hover={{
                  bg: UPWORK_COLORS.hover,
                  transform: 'translateY(-1px)'
                }}
                _active={{
                  bg: UPWORK_COLORS.hover,
                  transform: 'translateY(0)'
                }}
                boxShadow="0 2px 4px rgba(0,0,0,0.1)"
                transition="all 0.2s"
                loadingText={formData._id ? "Updating..." : "Creating..."}
                leftIcon={formData._id ? <Icon as={FiEdit} /> : <Icon as={FiPlus} />}
              >
                {formData._id ? "Update Feed" : "Create Feed"}
              </Button>
              
              <Text 
                textAlign="center" 
                fontSize="xs"
                display={{ base: "none", md: "block" }}
                color="gray.600" 
                mt={2}
              >
                {isSubmitting ? 'This may take a few moments...' : 'All changes will be saved immediately'}
              </Text>
            </Container>
          </Box>
        </VStack>
      </form>
    </Container>
  );
};

export default CreateFeedForm;