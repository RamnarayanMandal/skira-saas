import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getSubscriptionPlans,
  getUserSubscriptions,
  cancelSubscription,
  upgradeSubscription,
  getUsageStatistics,
  type SubscriptionPlan,
  type Subscription,
  type CancelSubscriptionRequest,
  type UpgradeSubscriptionRequest,
  type UsageStatisticsResponse,
} from '@/services/subscriptionService';
import toast from '@/hooks/useToast';
import { useAuthStore } from '@/store/authStore';

export function useSubscriptionPlans() {
  const { isAuthenticated, accessToken } = useAuthStore();
  
  return useQuery({
    queryKey: ['subscription-plans'],
    queryFn: async (): Promise<SubscriptionPlan[]> => {
      const response = await getSubscriptionPlans();

      if (response.success && response.data && response.data.plans) {
        return response.data.plans;
      } else {
        throw new Error('Failed to load subscription plans');
      }
    },
    staleTime: 15 * 60 * 1000, // 15 minutes
    gcTime: 20 * 60 * 1000, // 20 minutes garbage collection time
    retry: 0, // Disable retries
    retryDelay: 3000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    enabled: isAuthenticated && !!accessToken, // Only run when authenticated
  });
}

export function useUserSubscriptions() {
  const { isAuthenticated, accessToken } = useAuthStore();
  
  return useQuery({
    queryKey: ['user-subscriptions'],
    queryFn: async (): Promise<Subscription[]> => {
      const response = await getUserSubscriptions();

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error('Failed to load user subscriptions');
      }
    },
    staleTime: 15 * 60 * 1000, // 15 minutes
    gcTime: 20 * 60 * 1000, // 20 minutes garbage collection time
    retry: 0, // Disable retries
    retryDelay: 3000,
    refetchOnWindowFocus: false,
    enabled: isAuthenticated && !!accessToken, // Only run when authenticated
  });
}

export function useUsageStatistics() {
  const { isAuthenticated, accessToken } = useAuthStore();
  
  return useQuery({
    queryKey: ['usage-statistics'],
    queryFn: async (): Promise<UsageStatisticsResponse> => {
      const response = await getUsageStatistics();

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error('Failed to load usage statistics');
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes garbage collection time
    retry: 0, // Disable retries
    retryDelay: 3000,
    refetchOnWindowFocus: false, // Disable refetch on focus
    enabled: isAuthenticated && !!accessToken, // Only run when authenticated
  });
}

export function useCancelSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CancelSubscriptionRequest) => {
      console.log('🔄 Starting subscription cancellation with request:', request);
      
      const response = await cancelSubscription(request);

      if (response.success && response.data) {
        console.log('✅ Subscription cancellation successful:', response.data);
        return response.data;
      } else {
        console.error('❌ Subscription cancellation failed:', response.error);
        throw new Error(response.error || 'Failed to cancel subscription');
      }
    },
    onSuccess: data => {
      console.log('🎉 Subscription cancellation completed successfully');
      toast.success(data?.data?.message || 'Your subscription has been canceled successfully.');

      // Invalidate related queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: ['user-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['usage-statistics'] });
      queryClient.invalidateQueries({ queryKey: ['current-subscription'] });
    },
    onError: error => {
      console.error('💥 Subscription cancellation error:', error);
      
      // Provide more specific error messages
      let errorMessage = 'Failed to cancel subscription';
      
      if (error instanceof Error) {
        errorMessage = error.message;
        
        // Handle specific error cases
        if (error.message.includes('Server error')) {
          errorMessage = 'Server error occurred. Please contact support if the issue persists.';
        } else if (error.message.includes('Network error')) {
          errorMessage = 'Network error. Please check your internet connection and try again.';
        } else if (error.message.includes('Authentication error')) {
          errorMessage = 'Authentication error. Please log in again and try.';
        } else if (error.message.includes('timeout')) {
          errorMessage = 'Request timed out. Please try again.';
        }
      }
      
      toast.error(errorMessage);
    },
  });
}

export function useUpgradeSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: UpgradeSubscriptionRequest) => {
      const response = await upgradeSubscription(request);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to upgrade subscription');
      }
    },
    onSuccess: data => {
      toast.success(data?.data?.message || 'Your subscription has been upgraded successfully.');

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['user-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['usage-statistics'] });
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] });
    },
    onError: error => {
      toast.error(error instanceof Error ? error.message : 'Failed to upgrade subscription');
    },
  });
}
