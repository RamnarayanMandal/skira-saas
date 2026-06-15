/**
 * Authentication Service
 * Handles user authentication, signup, and token management
 */

import { apiService } from './api/apiService';
import type { ApiResponse } from './api/apiTypes';

// Types for authentication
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

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: UserProfile;
  accessToken: string;
  refreshToken: string;
}

export interface EnterpriseSignupRequest {
  email: string;
  password: string;
  mobileNumber: string;
  fullName: string;
}

export interface EnterpriseSigninRequest {
  identifier: string; // email or mobile number
  password: string;
}

export interface GenerateOtpRequest {
  mobileNumber: string;
  fullName?: string;
}

export interface VerifyOtpRequest {
  mobileNumber: string;
  otp: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * Enterprise signup with email, password, and mobile number
 * POST /auth/signup
 */
export const enterpriseSignup = async (
  signupData: EnterpriseSignupRequest
): Promise<{
  success: boolean;
  data?: AuthResponse;
  error?: string;
}> => {
  try {
    console.log('🔍 Creating enterprise account...', {
      email: signupData.email,
      mobileNumber: signupData.mobileNumber,
    });

    const response = await apiService.post<ApiResponse<AuthResponse>>('/auth/signup', signupData);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to create account');
    }

    console.log('✅ Enterprise account created successfully');
    return { success: true, data: response.data.data };
  } catch (error) {
    console.error('❌ Failed to create enterprise account:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create account',
    };
  }
};

/**
 * Enterprise signin with email/mobile and password
 * POST /auth/signin
 */
export const enterpriseSignin = async (
  signinData: EnterpriseSigninRequest
): Promise<{
  success: boolean;
  data?: AuthResponse;
  error?: string;
}> => {
  try {
    console.log('🔍 Authenticating user...', { identifier: signinData.identifier });

    const response = await apiService.post<AuthResponse>('/auth/signin', signinData);

    console.log('🔍 Raw API response:', response);

    if (!response || !response.data || !response.data.accessToken || !response.data.user) {
      throw new Error('Authentication failed - invalid response structure');
    }

    console.log('✅ User authenticated successfully');
    console.log('🔍 Response data structure:', response.data);
    console.log('🔍 Response.data type:', typeof response.data);
    console.log('🔍 Response.data has accessToken:', !!response.data.accessToken);
    console.log('🔍 Response.data has user:', !!response.data.user);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Authentication failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Authentication failed',
    };
  }
};

/**
 * Get current user profile
 * GET /users/me
 */
export const getCurrentUser = async (): Promise<{
  success: boolean;
  data?: UserProfile;
  error?: string;
}> => {
  try {
    console.log('🔍 Fetching current user...');

    const response = await apiService.get<UserProfile>('/users/me');

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch current user');
    }

    console.log('✅ Current user fetched successfully');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to fetch current user:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch current user',
    };
  }
};

/**
 * Generate OTP for mobile verification
 * POST /auth/otp/generate
 */
export const generateOtp = async (
  otpData: GenerateOtpRequest
): Promise<{
  success: boolean;
  data?: {
    otpSent: boolean;
    expiresIn: number;
    message: string;
  };
  error?: string;
}> => {
  try {
    console.log('🔍 Generating OTP...', { mobileNumber: otpData.mobileNumber });

    const response = await apiService.post<{
      otpSent: boolean;
      expiresIn: number;
      message: string;
    }>('/auth/otp/generate', otpData);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to generate OTP');
    }

    console.log('✅ OTP generated successfully');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to generate OTP:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate OTP',
    };
  }
};

/**
 * Verify OTP and authenticate user
 * POST /auth/otp/verify
 */
export const verifyOtp = async (
  verifyData: VerifyOtpRequest
): Promise<{
  success: boolean;
  data?: {
    user: UserProfile;
    accessToken: string;
    refreshToken: string;
  };
  error?: string;
}> => {
  try {
    console.log('🔍 Verifying OTP...', { mobileNumber: verifyData.mobileNumber });

    const response = await apiService.post<{
      user: UserProfile;
      accessToken: string;
      refreshToken: string;
    }>('/auth/otp/verify', verifyData);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'OTP verification failed');
    }

    console.log('✅ OTP verified successfully');
    console.log('🔍 OTP response data:', response.data);
    console.log('🔍 OTP response data type:', typeof response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ OTP verification failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'OTP verification failed',
    };
  }
};

/**
 * Refresh access token using refresh token
 * POST /auth/refresh
 */
export const refreshToken = async (
  refreshData: RefreshTokenRequest
): Promise<{
  success: boolean;
  data?: {
    accessToken: string;
    refreshToken: string;
    user: UserProfile;
  };
  error?: string;
}> => {
  try {
    console.log('🔍 Refreshing access token...');

    const response = await apiService.post<{
      accessToken: string;
      refreshToken: string;
      user: UserProfile;
    }>('/auth/refresh', refreshData);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Token refresh failed');
    }

    console.log('✅ Access token refreshed successfully');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Token refresh failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Token refresh failed',
    };
  }
};
