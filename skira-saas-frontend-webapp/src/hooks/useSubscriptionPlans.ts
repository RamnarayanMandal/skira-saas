import { useQuery } from '@tanstack/react-query';
import { getSubscriptionPlans, type SubscriptionPlan } from '@/services/subscriptionService';
import { useAuthStore } from '@/store/authStore';

export function useSubscriptionPlans() {
  const { isAuthenticated, accessToken } = useAuthStore();

  console.log('🔐 useSubscriptionPlans - Auth status:', {
    isAuthenticated,
    hasToken: !!accessToken,
  });

  return useQuery({
    queryKey: ['subscription-plans'],
    queryFn: async (): Promise<SubscriptionPlan[]> => {
      console.log('🔄 Fetching subscription plans...');
      const response = await getSubscriptionPlans();

      if (response.success && response.data) {
        console.log('✅ Plans API response received:', response.data);

        // Check if the response has plans array (correct structure)
        if (response.data.plans && Array.isArray(response.data.plans)) {
          console.log('✅ Plans fetched successfully:', response.data.plans.length, 'plans');
          return response.data.plans;
        }

        // If the response doesn't have plans array, it might be subscription data
        // In this case, we need to handle it differently
        console.warn('⚠️ API returned subscription data instead of plans data:', response.data);

        // For now, return empty array and let the component handle it
        return [];
      } else {
        console.error('❌ Plans API failed:', response);
        throw new Error(response.error || 'Failed to load subscription plans');
      }
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - increased cache time
    gcTime: 20 * 60 * 1000, // 20 minutes garbage collection time
    retry: 0, // Disable retries to prevent excessive calls
    retryDelay: 3000, // Increased delay to 3 seconds
    refetchOnWindowFocus: false, // Disable refetch on window focus
    refetchOnMount: false, // Disable refetch on mount to prevent loops
    refetchOnReconnect: false, // Disable refetch on reconnect
    enabled: isAuthenticated && !!accessToken, // Only run when authenticated
  });
}
