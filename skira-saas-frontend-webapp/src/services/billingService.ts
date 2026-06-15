/**
 * Billing Service
 * Handles billing-related API calls with enhanced error handling and retry logic
 */

import { apiService } from './api/apiService';
import { API_ENDPOINTS } from './api/apiConfig';
import { retryApiCall } from './api/enhancedRetry';
import { networkHealthMonitor } from './api/networkHealth';

export interface BillingHistoryItem {
  id: string;
  date: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  description: string;
  invoiceUrl?: string;
  paymentMethod?: string;
}

export interface BillingHistoryResponse {
  items: BillingHistoryItem[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface UsageStatistics {
  apiCalls: number;
  storageUsed: number;
  bandwidthUsed: number;
  period: {
    start: string;
    end: string;
  };
  limits: {
    apiCalls: number;
    storage: number;
    bandwidth: number;
  };
  usage: {
    apiCalls: number;
    storage: number;
    bandwidth: number;
  };
}

export interface SubscriptionStatus {
  id: string;
  status: 'active' | 'inactive' | 'cancelled' | 'past_due';
  plan: {
    id: string;
    name: string;
    price: number;
    currency: string;
    interval: 'monthly' | 'yearly';
  };
  currentPeriod: {
    start: string;
    end: string;
  };
  nextBillingDate?: string;
  cancelAtPeriodEnd: boolean;
}

/**
 * Get billing history with enhanced retry logic
 */
export const getBillingHistory = async (
  page: number = 1,
  limit: number = 10
): Promise<BillingHistoryResponse> => {
  console.log('🔍 Fetching billing history...');
  
  return retryApiCall(async () => {
    const response = await apiService.get<BillingHistoryResponse>(
      `${API_ENDPOINTS.SUBSCRIPTIONS.BILLING_HISTORY}?page=${page}&limit=${limit}`
    );

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch billing history');
    }

    console.log('✅ Billing history fetched successfully');
    return response.data;
  }, {
    maxAttempts: 3,
    baseDelay: 2000,
    shouldRetry: (error) => {
      // Retry on network errors and server errors
      return error.message.includes('Network error') || 
             error.message.includes('timeout') ||
             error.message.includes('500') ||
             error.message.includes('502') ||
             error.message.includes('503');
    },
  });
};

/**
 * Get usage statistics with enhanced retry logic
 */
export const getUsageStatistics = async (): Promise<UsageStatistics> => {
  console.log('🔍 Fetching usage statistics...');
  
  return retryApiCall(async () => {
    const response = await apiService.get<UsageStatistics>(
      API_ENDPOINTS.SUBSCRIPTIONS.USAGE
    );

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch usage statistics');
    }

    console.log('✅ Usage statistics fetched successfully');
    return response.data;
  }, {
    maxAttempts: 3,
    baseDelay: 2000,
    shouldRetry: (error) => {
      // Retry on network errors and server errors
      return error.message.includes('Network error') || 
             error.message.includes('timeout') ||
             error.message.includes('500') ||
             error.message.includes('502') ||
             error.message.includes('503');
    },
  });
};

/**
 * Get current subscription status with enhanced retry logic
 */
export const getSubscriptionStatus = async (): Promise<SubscriptionStatus> => {
  console.log('🔍 Fetching subscription status...');
  
  return retryApiCall(async () => {
    const response = await apiService.get<SubscriptionStatus>(
      API_ENDPOINTS.SUBSCRIPTIONS.CURRENT
    );

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch subscription status');
    }

    console.log('✅ Subscription status fetched successfully');
    return response.data;
  }, {
    maxAttempts: 3,
    baseDelay: 2000,
    shouldRetry: (error) => {
      // Retry on network errors and server errors
      return error.message.includes('Network error') || 
             error.message.includes('timeout') ||
             error.message.includes('500') ||
             error.message.includes('502') ||
             error.message.includes('503');
    },
  });
};

/**
 * Get billing data with fallback to cached data
 */
export const getBillingDataWithFallback = async (): Promise<{
  billingHistory: BillingHistoryResponse | null;
  usageStatistics: UsageStatistics | null;
  subscriptionStatus: SubscriptionStatus | null;
}> => {
  console.log('🔍 Fetching billing data with fallback...');

  // Check network health first
  const networkStatus = networkHealthMonitor.getStatus();
  if (!networkStatus.isOnline) {
    throw new Error('Network is offline. Please check your internet connection.');
  }

  try {
    const [billingHistory, usageStatistics, subscriptionStatus] = await Promise.allSettled([
      getBillingHistory(),
      getUsageStatistics(),
      getSubscriptionStatus(),
    ]);

    const result = {
      billingHistory: billingHistory.status === 'fulfilled' ? billingHistory.value : null,
      usageStatistics: usageStatistics.status === 'fulfilled' ? usageStatistics.value : null,
      subscriptionStatus: subscriptionStatus.status === 'fulfilled' ? subscriptionStatus.value : null,
    };

    // Check if any requests failed
    const failedRequests = [
      billingHistory.status === 'rejected' ? 'billing history' : null,
      usageStatistics.status === 'rejected' ? 'usage statistics' : null,
      subscriptionStatus.status === 'rejected' ? 'subscription status' : null,
    ].filter(Boolean);

    if (failedRequests.length > 0) {
      console.warn(`⚠️ Some billing data requests failed: ${failedRequests.join(', ')}`);
    }

    return result;
  } catch (error) {
    console.error('❌ Failed to fetch billing data:', error);
    throw error;
  }
};

/**
 * Cancel subscription with enhanced retry logic
 */
export const cancelSubscription = async (reason?: string): Promise<void> => {
  console.log('🔍 Cancelling subscription...');
  
  return retryApiCall(async () => {
    const response = await apiService.post<void>(
      API_ENDPOINTS.SUBSCRIPTIONS.CANCEL,
      { reason }
    );

    if (!response.success) {
      throw new Error(response.message || 'Failed to cancel subscription');
    }

    console.log('✅ Subscription cancelled successfully');
  }, {
    maxAttempts: 2, // Fewer retries for destructive operations
    baseDelay: 1000,
    shouldRetry: (error) => {
      // Only retry on network errors, not on business logic errors
      return error.message.includes('Network error') || 
             error.message.includes('timeout') ||
             error.message.includes('500') ||
             error.message.includes('502') ||
             error.message.includes('503');
    },
  });
};

/**
 * Upgrade subscription with enhanced retry logic
 */
export const upgradeSubscription = async (planId: string): Promise<void> => {
  console.log('🔍 Upgrading subscription...');
  
  return retryApiCall(async () => {
    const response = await apiService.post<void>(
      API_ENDPOINTS.SUBSCRIPTIONS.UPGRADE,
      { planId }
    );

    if (!response.success) {
      throw new Error(response.message || 'Failed to upgrade subscription');
    }

    console.log('✅ Subscription upgraded successfully');
  }, {
    maxAttempts: 3,
    baseDelay: 2000,
    shouldRetry: (error) => {
      // Retry on network errors and server errors
      return error.message.includes('Network error') || 
             error.message.includes('timeout') ||
             error.message.includes('500') ||
             error.message.includes('502') ||
             error.message.includes('503');
    },
  });
};

// Export all functions as a service object
export const billingService = {
  getBillingHistory,
  getUsageStatistics,
  getSubscriptionStatus,
  getBillingDataWithFallback,
  cancelSubscription,
  upgradeSubscription,
};
