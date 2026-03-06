import { FiInfo, FiDollarSign, FiSearch } from 'react-icons/fi';
import { AiOutlineRobot, AiOutlineTool, AiOutlineStar } from 'react-icons/ai';

export const SECTION_CONFIGS = {
  basicInfo: {
    id: 'basicInfo',
    title: 'Basic Information',
    icon: FiInfo,
    description: 'Set the basic details for your job feed including title and notification settings'
  },
  jobRequirements: {
    id: 'jobRequirements',
    title: 'Job Requirements',
    icon: AiOutlineTool, // Changed from FiUser to avoid duplication
    description: 'Define work type and experience requirements'
  },
  budget: {
    id: 'budget',
    title: 'Budget Settings',
    icon: FiDollarSign,
    description: 'Set your preferred price ranges'
  },
  skills: {
    id: 'skills',
    title: 'Required Skills',
    icon: AiOutlineTool,
    description: 'Select required and excluded skills'
  },
  keywords: {
    id: 'keywords',
    title: 'Keywords Filter',
    icon: FiSearch,
    description: 'Add specific keywords to include or exclude from job descriptions'
  },
  clientPreferences: {
    id: 'clientPreferences',
    title: 'Client Preferences',
    icon: AiOutlineStar,
    description: 'Set minimum requirements for client ratings and history'
  },
  ai: {
    id: 'ai',
    title: 'AI Enhancement',
    icon: AiOutlineRobot,
    description: 'Get AI-powered insights for each job match'
  }
};
