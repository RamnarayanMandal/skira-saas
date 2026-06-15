/**
 * User Profile Hooks
 * React Query hooks for user profile management
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getUserProfile,
  updateUserProfile,
  getUserStats,
  checkUserServiceHealth,
} from '@/services/userService';
import type { UpdateUserProfileRequest } from '@/services/userService';
import { toast } from '@/hooks/useToast';

/**
 * Hook to fetch user profile
 */
export function useUserProfile() {
  return useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const response = await getUserProfile();
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch user profile');
      }
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
    retryDelay: 1000,
  });
}

/**
 * Hook to update user profile
 */
export function useUpdateUserProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileData: UpdateUserProfileRequest) => {
      const response = await updateUserProfile(profileData);
      if (!response.success) {
        throw new Error(response.error || 'Failed to update user profile');
      }
      return response.data;
    },
    onSuccess: updatedProfile => {
      // Update the user profile cache
      queryClient.setQueryData(['user-profile'], updatedProfile);

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });

      toast.success('Profile updated successfully!');
    },
    onError: error => {
      console.error('Failed to update user profile:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update profile');
    },
  });
}

/**
 * Hook to fetch user statistics
 */
export function useUserStats() {
  return useQuery({
    queryKey: ['user-stats'],
    queryFn: async () => {
      const response = await getUserStats();
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch user statistics');
      }
      return response.data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
    retry: 2,
    retryDelay: 1000,
  });
}

/**
 * Hook to check user service health
 */
export function useUserServiceHealth() {
  return useQuery({
    queryKey: ['user-service-health'],
    queryFn: async () => {
      const response = await checkUserServiceHealth();
      if (!response.success) {
        throw new Error(response.error || 'Failed to check user service health');
      }
      return response.data;
    },
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 60 * 1000, // 1 minute
    retry: 1,
    retryDelay: 2000,
  });
}
