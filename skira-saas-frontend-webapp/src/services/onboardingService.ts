/**
 * Onboarding Service
 * Handles user onboarding, organization setup, and initial configuration
 */

import { API_ENDPOINTS } from './api/apiConfig';
import { apiService } from './api/apiService';

export interface OnboardingUser {
  organizationName: string;
  organizationSize: 'SMALL' | 'MEDIUM' | 'LARGE' | 'ENTERPRISE';
  industry: string;
  useCase: string;
  expectedVolume: number;
  preferredPlan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
  technicalContact: {
    name: string;
    email: string;
    phone: string;
  };
  billingInfo: {
    companyName: string;
    gstin: string;
    address: string;
    email: string;
  };
}

export interface OnboardingStatus {
  step: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  currentStep: string;
  completedSteps: string[];
  totalSteps: number;
  progress: number;
}

export interface OAuthConfig {
  provider: 'google' | 'github' | 'microsoft' | 'apple';
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string[];
}

export interface ProjectConfig {
  name: string;
  description: string;
  type: 'webhook' | 'api' | 'workflow';
  config: Record<string, unknown>;
}

// Onboarding functions
export const registerUser = async (userData: OnboardingUser) => {
  return await apiService.post(API_ENDPOINTS.ONBOARDING.REGISTER, userData);
};

export const getOnboardingStatus = async (): Promise<OnboardingStatus> => {
  const response = await apiService.get(API_ENDPOINTS.ONBOARDING.STATUS);
  return response.data as OnboardingStatus;
};

export const setupOAuth = async (oauthConfig: OAuthConfig) => {
  return await apiService.post(API_ENDPOINTS.ONBOARDING.SETUP_OAUTH, oauthConfig);
};

export const getIntegrationGuide = async () => {
  const response = await apiService.get(API_ENDPOINTS.ONBOARDING.INTEGRATION_GUIDE);
  return response.data;
};

export const createSampleProject = async (projectConfig: ProjectConfig) => {
  return await apiService.post(API_ENDPOINTS.ONBOARDING.CREATE_SAMPLE_PROJECT, projectConfig);
};

// Complete onboarding with all required data
export const completeOnboarding = async (onboardingData: OnboardingUser) => {
  return await apiService.post(API_ENDPOINTS.ONBOARDING.COMPLETE, onboardingData);
};

// Helper functions for onboarding flow
export const getStepProgress = (status: OnboardingStatus) => {
  return {
    current: status.currentStep,
    completed: status.completedSteps,
    total: status.totalSteps,
    percentage: status.progress,
  };
};

export const isStepCompleted = (status: OnboardingStatus, stepName: string) => {
  return status.completedSteps.includes(stepName);
};

export const getNextStep = (status: OnboardingStatus) => {
  const allSteps = [
    'organization-setup',
    'technical-contact',
    'billing-info',
    'oauth-config',
    'sample-project',
    'integration-test',
  ];

  const nextStep = allSteps.find(step => !status.completedSteps.includes(step));
  return nextStep || 'completed';
};

// Onboarding step configurations
export const ONBOARDING_STEPS = {
  'organization-setup': {
    title: 'Organization Setup',
    description: 'Configure your organization details',
    required: true,
  },
  'technical-contact': {
    title: 'Technical Contact',
    description: 'Set up your technical contact information',
    required: true,
  },
  'billing-info': {
    title: 'Billing Information',
    description: 'Configure billing and payment details',
    required: true,
  },
  'oauth-config': {
    title: 'OAuth Configuration',
    description: 'Set up OAuth providers for authentication',
    required: false,
  },
  'sample-project': {
    title: 'Sample Project',
    description: 'Create a sample project to get started',
    required: false,
  },
  'integration-test': {
    title: 'Integration Test',
    description: 'Test your API integration',
    required: false,
  },
  complete: 'Onboarding complete!',
} as const;
