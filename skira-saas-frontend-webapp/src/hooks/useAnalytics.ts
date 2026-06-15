import { analyticsService, type AnalyticsFilters } from '@/services/analyticsService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Query keys
export const analyticsKeys = {
  all: ['analytics'] as const,
  overview: (filters: AnalyticsFilters) => [...analyticsKeys.all, 'overview', filters] as const,
  requests: (filters: AnalyticsFilters) => [...analyticsKeys.all, 'requests', filters] as const,
  endpoints: (filters: AnalyticsFilters, limit: number) =>
    [...analyticsKeys.all, 'endpoints', filters, limit] as const,
  errors: (filters: AnalyticsFilters) => [...analyticsKeys.all, 'errors', filters] as const,
  geography: (filters: AnalyticsFilters) => [...analyticsKeys.all, 'geography', filters] as const,
};

// Hook for fetching analytics overview
export const useAnalyticsOverview = (filters: AnalyticsFilters) => {
  return useQuery({
    queryKey: analyticsKeys.overview(filters),
    queryFn: () => analyticsService.getOverview(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook for fetching request metrics
export const useRequestMetrics = (filters: AnalyticsFilters) => {
  return useQuery({
    queryKey: analyticsKeys.requests(filters),
    queryFn: () => analyticsService.getRequestMetrics(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook for fetching top endpoints
export const useTopEndpoints = (filters: AnalyticsFilters, limit: number = 5) => {
  return useQuery({
    queryKey: analyticsKeys.endpoints(filters, limit),
    queryFn: () => analyticsService.getTopEndpoints(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Hook for fetching error analytics
export const useErrorAnalytics = (filters: AnalyticsFilters) => {
  return useQuery({
    queryKey: analyticsKeys.errors(filters),
    queryFn: () => analyticsService.getErrorAnalytics(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook for refreshing all analytics data
export const useRefreshAnalytics = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (filters: AnalyticsFilters) => {
      // Refetch all analytics queries
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: analyticsKeys.overview(filters) }),
        queryClient.invalidateQueries({ queryKey: analyticsKeys.requests(filters) }),
        queryClient.invalidateQueries({ queryKey: analyticsKeys.endpoints(filters, 5) }),
        queryClient.invalidateQueries({ queryKey: analyticsKeys.errors(filters) }),
        queryClient.invalidateQueries({ queryKey: analyticsKeys.geography(filters) }),
      ]);
    },
  });
};

// Hook for prefetching analytics data
export const usePrefetchAnalytics = () => {
  const queryClient = useQueryClient();

  return (filters: AnalyticsFilters) => {
    // Prefetch all analytics data
    queryClient.prefetchQuery({
      queryKey: analyticsKeys.overview(filters),
      queryFn: () => analyticsService.getOverview(filters),
      staleTime: 2 * 60 * 1000,
    });

    queryClient.prefetchQuery({
      queryKey: analyticsKeys.requests(filters),
      queryFn: () => analyticsService.getRequestMetrics(),
      staleTime: 2 * 60 * 1000,
    });

    queryClient.prefetchQuery({
      queryKey: analyticsKeys.endpoints(filters, 5),
      queryFn: () => analyticsService.getTopEndpoints(),
      staleTime: 5 * 60 * 1000,
    });

    queryClient.prefetchQuery({
      queryKey: analyticsKeys.errors(filters),
      queryFn: () => analyticsService.getErrorAnalytics(),
      staleTime: 2 * 60 * 1000,
    });
  };
};
