import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  getUserSubscriptions,
  getBillingHistory,
  getUsageMetrics,
  getUsageStatistics,
  type Subscription,
  type Invoice,
  type UsageMetrics,
  type UsageStatisticsResponse,
} from '@/services/subscriptionService';
import { useAuthStore } from '@/store/authStore';

export function useBillingData() {
  const { isAuthenticated, accessToken } = useAuthStore();

  console.log('🔐 useBillingData - Auth status:', { isAuthenticated });

  // Subscription data - shorter cache time for real-time updates after payment
  const subscriptionsQuery = useQuery({
    queryKey: ['user-subscriptions'],
    queryFn: async (): Promise<Subscription[]> => {
      console.log('🔄 Fetching user subscriptions...');
      console.log('🔍 Auth status:', { isAuthenticated, hasToken: !!accessToken });
      console.log('🔍 Access token:', accessToken ? `${accessToken.substring(0, 20)}...` : 'No token');
      
      const response = await getUserSubscriptions();
      console.log('📡 Subscription API response:', response);
      
      if (response.success && response.data) {
        console.log('✅ User subscriptions loaded:', response.data.length, 'subscriptions');
        console.log('📊 Subscription data:', response.data);
        return response.data;
      }
      console.log('❌ Failed to load subscriptions:', response);
      throw new Error('Failed to load subscriptions');
    },
    staleTime: 0, // No cache - always fetch fresh data
    gcTime: 1 * 60 * 1000, // 1 minute garbage collection time
    retry: 1, // Allow 1 retry
    retryDelay: 2000, // 2 second delay
    refetchOnWindowFocus: true, // Enable refetch on window focus
    refetchOnMount: true, // Enable refetch on mount
    enabled: isAuthenticated && !!accessToken, // Only run when authenticated
  });

  // Billing history - longer cache time since this is historical data
  const billingHistoryQuery = useQuery({
    queryKey: ['billing-history'],
    queryFn: async (): Promise<Invoice[]> => {
      console.log('🔄 Fetching billing history...');
      const response = await getBillingHistory();
      if (response.success && response.data) {
        console.log('✅ Billing history loaded:', response.data.length, 'invoices');
        return response.data;
      }
      throw new Error('Failed to load billing history');
    },
    staleTime: 15 * 60 * 1000, // 15 minutes - increased cache time
    gcTime: 20 * 60 * 1000, // 20 minutes garbage collection time
    retry: 0, // Disable retries to prevent excessive calls
    retryDelay: 3000, // Increased delay to 3 seconds
    refetchOnWindowFocus: false, // Disable refetch on window focus
    refetchOnMount: false, // Disable refetch on mount to prevent loops
    enabled: isAuthenticated && !!accessToken, // Only run when authenticated
  });

  // Usage metrics - DISABLED to prevent API issues
  const usageMetricsQuery = useQuery({
    queryKey: ['usage-metrics'],
    queryFn: async (): Promise<UsageMetrics> => {
      const response = await getUsageMetrics();
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error('Failed to load usage metrics');
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes garbage collection time
    retry: 0, // Disable retries
    retryDelay: 3000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    enabled: false, // DISABLED - Only enable when needed
  });

  // New usage statistics API - DISABLED to prevent API issues
  const usageStatisticsQuery = useQuery({
    queryKey: ['usage-statistics'],
    queryFn: async (): Promise<UsageStatisticsResponse> => {
      const response = await getUsageStatistics();
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error('Failed to load usage statistics');
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes garbage collection time
    retry: 0, // Disable retries
    retryDelay: 3000,
    refetchOnWindowFocus: false,
    enabled: false, // DISABLED - Only enable when needed
  });

  // Listen for refresh events after queries are defined
  React.useEffect(() => {
    const handleRefreshBillingData = () => {
      console.log('🔄 Refreshing all billing data');
      
      // Refetch only enabled data when explicitly requested
      subscriptionsQuery.refetch();
      billingHistoryQuery.refetch();
      // Removed usageMetricsQuery and usageStatisticsQuery since they're disabled
    };

    const handleRefreshSubscriptionData = () => {
      console.log('🔄 Refreshing subscription data specifically');
      // Only refresh subscription data to avoid full app re-render
      subscriptionsQuery.refetch();
    };

    window.addEventListener('refresh-billing-data', handleRefreshBillingData);
    window.addEventListener('refresh-subscription-data', handleRefreshSubscriptionData);

    return () => {
      window.removeEventListener('refresh-billing-data', handleRefreshBillingData);
      window.removeEventListener('refresh-subscription-data', handleRefreshSubscriptionData);
    };
  }, [subscriptionsQuery, billingHistoryQuery]);

  return {
    // Subscription data
    subscriptions: subscriptionsQuery.data || [],
    subscription: subscriptionsQuery.data?.[0] || null,
    subscriptionsLoading: subscriptionsQuery.isLoading,
    subscriptionsError: subscriptionsQuery.error,
    subscriptionsIsFetching: subscriptionsQuery.isFetching,

    // Billing history
    billingHistory: billingHistoryQuery.data || [],
    billingHistoryLoading: billingHistoryQuery.isLoading,
    billingHistoryError: billingHistoryQuery.error,
    billingHistoryIsFetching: billingHistoryQuery.isFetching,

    // Usage metrics
    usageMetrics: usageMetricsQuery.data || null,
    usageMetricsLoading: usageMetricsQuery.isLoading,
    usageMetricsError: usageMetricsQuery.error,
    usageMetricsIsFetching: usageMetricsQuery.isFetching,

    // Usage statistics
    usageStats: usageStatisticsQuery.data || null,
    usageStatsLoading: usageStatisticsQuery.isLoading,
    usageStatsError: usageStatisticsQuery.error,
    usageStatsIsFetching: usageStatisticsQuery.isFetching,

    // Overall loading state - only show loading on initial load, not refetches
    isLoading:
      subscriptionsQuery.isLoading ||
      billingHistoryQuery.isLoading,
      // Removed usageMetricsQuery and usageStatisticsQuery since they're disabled

    // Overall fetching state - for showing refresh indicators
    isFetching:
      subscriptionsQuery.isFetching ||
      billingHistoryQuery.isFetching,
      // Removed usageMetricsQuery and usageStatisticsQuery since they're disabled

    // Refetch functions
    refetchSubscriptions: subscriptionsQuery.refetch,
    refetchBillingHistory: billingHistoryQuery.refetch,
    refetchUsageMetrics: usageMetricsQuery.refetch,
    refetchUsageStats: usageStatisticsQuery.refetch,
    refetchAll: () => {
      subscriptionsQuery.refetch();
      billingHistoryQuery.refetch();
      // Removed usageMetricsQuery and usageStatisticsQuery since they're disabled
    },

    // Enable usage statistics - manually trigger refetch
    enableUsageStats: () => usageStatisticsQuery.refetch(),
  };
}
