/**
 * Authentication Hooks
 * React Query hooks for authentication operations
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  enterpriseSignin,
  enterpriseSignup,
  refreshToken,
  generateOtp,
  verifyOtp,
} from '@/services/authService';
import type {
  EnterpriseSigninRequest,
  EnterpriseSignupRequest,
  RefreshTokenRequest,
  GenerateOtpRequest,
  VerifyOtpRequest,
} from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/hooks/useToast';

/**
 * Hook for enterprise signin
 */
export function useSignin() {
  const queryClient = useQueryClient();
  const { login, logout } = useAuthStore();

  return useMutation({
    mutationFn: async (signinData: EnterpriseSigninRequest) => {
      console.log('🔍 useSignin mutationFn - calling enterpriseSignin...');
      const response = await enterpriseSignin(signinData);
      console.log('🔍 useSignin mutationFn - enterpriseSignin response:', response);
      if (!response.success) {
        throw new Error(response.error || 'Signin failed');
      }
      console.log('🔍 useSignin mutationFn - returning data:', response.data);
      return response.data;
    },
    onSuccess: authData => {
      console.log('🔍 useSignin onSuccess - authData:', authData);
      // Set authentication state
      if (authData) {
        console.log('🔍 Calling login function...');
        login(authData.user, authData.accessToken, authData.refreshToken);
        console.log('✅ Login function called');
      }

      // Invalidate and refetch user-related queries
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['billing-history'] });

      toast.success('Welcome back!');
    },
    onError: error => {
      console.error('Signin failed:', error);
      logout();
      toast.error(error instanceof Error ? error.message : 'Signin failed');
    },
  });
}

/**
 * Hook for enterprise signup
 */
export function useSignup() {
  const queryClient = useQueryClient();
  const { login, logout } = useAuthStore();

  return useMutation({
    mutationFn: async (signupData: EnterpriseSignupRequest) => {
      const response = await enterpriseSignup(signupData);
      if (!response.success) {
        throw new Error(response.error || 'Signup failed');
      }
      return response.data;
    },
    onSuccess: authData => {
      console.log('🔍 useSignup onSuccess - authData:', authData);
      // Set authentication state
      if (authData) {
        console.log('🔍 Calling login function with authData...');
        login(authData.user, authData.accessToken, authData.refreshToken);
        console.log('✅ Login function called successfully');
      } else {
        console.error('❌ authData is undefined in useSignup onSuccess');
      }

      // Invalidate and refetch user-related queries
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });

      toast.success('Account created successfully!');
    },
    onError: error => {
      console.error('Signup failed:', error);
      logout();
      toast.error(error instanceof Error ? error.message : 'Signup failed');
    },
  });
}

/**
 * Hook for token refresh
 */
export function useRefreshToken() {
  const { login, logout } = useAuthStore();

  return useMutation({
    mutationFn: async (refreshData: RefreshTokenRequest) => {
      const response = await refreshToken(refreshData);
      if (!response.success) {
        throw new Error(response.error || 'Token refresh failed');
      }
      return response.data;
    },
    onSuccess: authData => {
      console.log('🔍 useRefreshToken onSuccess - authData:', authData);
      // Update authentication state with new tokens
      if (authData) {
        console.log('🔍 Calling login function with authData...');
        login(authData.user, authData.accessToken, authData.refreshToken);
        console.log('✅ Login function called successfully');
      } else {
        console.error('❌ authData is undefined in useRefreshToken onSuccess');
      }
    },
    onError: error => {
      console.error('Token refresh failed:', error);
      logout();
      toast.error('Session expired. Please sign in again.');
    },
  });
}

/**
 * Hook for generating OTP
 */
export function useGenerateOtp() {
  return useMutation({
    mutationFn: async (otpData: GenerateOtpRequest) => {
      const response = await generateOtp(otpData);
      if (!response.success) {
        throw new Error(response.error || 'Failed to generate OTP');
      }
      return response.data;
    },
    onSuccess: data => {
      toast.success('OTP sent successfully!', {
        description: data?.message || 'Please check your mobile for the OTP.',
      });
    },
    onError: error => {
      console.error('OTP generation failed:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to send OTP');
    },
  });
}

/**
 * Hook to get current user with organization info
 */
export function useCurrentUserWithOrg() {
  const { user, getOrganizationId, getCurrentOrganization } = useAuthStore();

  return {
    user,
    organizationId: getOrganizationId(),
    organization: getCurrentOrganization(),
    hasOrganization: !!getOrganizationId(),
  };
}

/**
 * Hook for OTP verification and login
 */
export function useVerifyOtp() {
  const queryClient = useQueryClient();
  const { login, logout } = useAuthStore();

  return useMutation({
    mutationFn: async (verifyData: VerifyOtpRequest) => {
      const response = await verifyOtp(verifyData);
      if (!response.success) {
        throw new Error(response.error || 'OTP verification failed');
      }
      return response.data;
    },
    onSuccess: authData => {
      console.log('🔍 useVerifyOtp onSuccess - authData:', authData);
      // Set authentication state
      if (authData) {
        console.log('🔍 Calling login function with authData...');
        login(authData.user, authData.accessToken, authData.refreshToken);
        console.log('✅ Login function called successfully');
      } else {
        console.error('❌ authData is undefined in useVerifyOtp onSuccess');
      }

      // Invalidate and refetch user-related queries
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['billing-history'] });

      toast.success('Welcome back!');
    },
    onError: error => {
      console.error('OTP verification failed:', error);
      logout();
      toast.error(error instanceof Error ? error.message : 'OTP verification failed');
    },
  });
}
