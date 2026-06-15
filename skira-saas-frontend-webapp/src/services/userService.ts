/**
 * User Service
 * Handles user profile management and user-related operations
 */

import { apiService } from './api/apiService';

// Types for user profile
export interface UserProfile {
  id: string;
  mobile?: string;
  mobileNumber?: string;
  fullName?: string;
  email?: string;
  status?: 'active' | 'inactive' | 'suspended';
  isActive?: boolean;
  authMethod?: string;
  authenticationMethod?: 'otp' | 'password' | 'oauth';
  organizationId?: string;
  createdAt: string;
  updatedAt: string;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  notifications: {
    sms: boolean;
    email: boolean;
    push: boolean;
  };
  language: 'en' | 'es' | 'fr';
}

export interface UpdateUserProfileRequest {
  fullName?: string;
  email?: string;
}

export interface UserStats {
  accountAge?: number;
  totalLogins?: number;
  lastLoginAt?: string;
  profileCompleteness?: number;
  totalUsers?: number;
  otpUsers?: number;
  notificationStats?: {
    totalSent: number;
    totalDelivered: number;
    deliveryRate: number;
    byChannel?: {
      sms: number;
      email: number;
      push: number;
    };
  };
  securitySummary?: {
    lastSecurityEvent?: string;
    failedLoginAttempts: number;
    securityScore: 'low' | 'medium' | 'high';
  };
}

/**
 * Get current user profile
 * GET /users/me
 */
export const getUserProfile = async (): Promise<{
  success: boolean;
  data?: UserProfile;
  error?: string;
}> => {
  try {
    console.log('🔍 Fetching user profile...');

    const response = await apiService.get<UserProfile>('/users/me');

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch user profile');
    }

    console.log('✅ User profile loaded:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to fetch user profile:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch user profile',
    };
  }
};

/**
 * Update current user profile
 * PUT /users/me
 */
export const updateUserProfile = async (
  profileData: UpdateUserProfileRequest
): Promise<{
  success: boolean;
  data?: UserProfile;
  error?: string;
}> => {
  try {
    console.log('🔍 Updating user profile...', profileData);

    const response = await apiService.put<UserProfile>('/users/me', profileData);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to update user profile');
    }

    console.log('✅ User profile updated:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to update user profile:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update user profile',
    };
  }
};

/**
 * Get user statistics
 * GET /users/stats
 */
export const getUserStats = async (): Promise<{
  success: boolean;
  data?: UserStats;
  error?: string;
}> => {
  try {
    console.log('🔍 Fetching user statistics...');

    const response = await apiService.get<UserStats>('/users/stats');

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch user statistics');
    }

    console.log('✅ User statistics loaded:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to fetch user statistics:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch user statistics',
    };
  }
};

/**
 * Check user service health
 * GET /users/health
 */
export const checkUserServiceHealth = async (): Promise<{
  success: boolean;
  data?: {
    status: string;
    timestamp: string;
    services: {
      database: string;
      userProfiles: string;
    };
    version: string;
  };
  error?: string;
}> => {
  try {
    console.log('🔍 Checking user service health...');

    const response = await apiService.get<{
      status: string;
      timestamp: string;
      services: {
        database: string;
        userProfiles: string;
      };
      version: string;
    }>('/users/health');

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to check user service health');
    }

    console.log('✅ User service health check:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to check user service health:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to check user service health',
    };
  }
};
