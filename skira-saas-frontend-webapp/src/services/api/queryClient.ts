/**
 * Query Client Setup and Utilities
 * Configures React Query with optimized settings for API management
 */

import { QueryClient } from '@tanstack/react-query';

// Query client configuration
export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // Default stale time (5 minutes)
        staleTime: 5 * 60 * 1000,
        // Default cache time (10 minutes)
        gcTime: 10 * 60 * 1000,
        // Retry configuration
        retry: (failureCount, error) => {
          // Don't retry 4xx errors
          if (error && typeof error === 'object' && 'status' in error) {
            const status = error.status as number;
            if (status >= 400 && status < 500) {
              return false;
            }
          }
          // Retry up to 2 times for other errors
          return failureCount < 2;
        },
        // Retry delay with exponential backoff
        retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
        // Refetch settings
        refetchOnWindowFocus: true,
        refetchOnMount: true,
        refetchOnReconnect: true,
        // Background refetch interval (disabled by default)
        refetchInterval: false,
      },
      mutations: {
        // Retry failed mutations once
        retry: 1,
        // Retry delay for mutations
        retryDelay: 1000,
      },
    },
  });

// Export query client for use outside of React components
export const getQueryClient = () => {
  if (typeof window === 'undefined') {
    // Server-side: create a new client
    return createQueryClient();
  }

  // Client-side: use existing client or create new one
  window.__queryClient ??= createQueryClient();

  return window.__queryClient;
};

// Extend Window interface for TypeScript
declare global {
  interface Window {
    __queryClient?: QueryClient;
  }
}

// Query cache utilities
export const queryCacheUtils = {
  /**
   * Clear all cached data
   */
  clearAll: () => {
    const queryClient = getQueryClient();
    queryClient.clear();
  },

  /**
   * Invalidate queries by pattern
   */
  invalidateByPattern: (pattern: string) => {
    const queryClient = getQueryClient();
    queryClient.invalidateQueries({
      predicate: query => {
        return query.queryKey.some(key => typeof key === 'string' && key.includes(pattern));
      },
    });
  },

  /**
   * Remove cached data for specific patterns
   */
  removeByPattern: (pattern: string) => {
    const queryClient = getQueryClient();
    queryClient.removeQueries({
      predicate: query => {
        return query.queryKey.some(key => typeof key === 'string' && key.includes(pattern));
      },
    });
  },

  /**
   * Prefetch multiple queries
   */
  prefetchQueries: async (
    queries: Array<{ queryKey: unknown[]; queryFn: () => Promise<unknown> }>
  ) => {
    const queryClient = getQueryClient();

    const promises = queries.map(({ queryKey, queryFn }) =>
      queryClient.prefetchQuery({ queryKey, queryFn })
    );

    await Promise.allSettled(promises);
  },

  /**
   * Get cache statistics
   */
  getCacheStats: () => {
    const queryClient = getQueryClient();
    const cache = queryClient.getQueryCache();

    const queries = cache.getAll();

    return {
      totalQueries: queries.length,
      staleQueries: queries.filter(q => q.isStale()).length,
      fetchingQueries: queries.filter(q => q.state.status === 'pending').length,
      errorQueries: queries.filter(q => q.state.status === 'error').length,
      successQueries: queries.filter(q => q.state.status === 'success').length,
    };
  },
};
