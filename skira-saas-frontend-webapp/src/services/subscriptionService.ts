/**
 * Subscription Service
 * Handles subscription management, billing, and usage tracking
 * Updated for Enterprise API v2.1 with Razorpay integration
 */

import { apiService } from './api/apiService';
import { API_CONFIG, API_ENDPOINTS } from './api/apiConfig';
import type { ApiResponse } from './api/apiTypes';
import { retryWithDelay } from '@/utils/retry';

// Types for API requests and responses
export interface CancelSubscriptionRequest {
  cancelAtPeriodEnd: boolean;
  reason: string;
}

export interface CancelSubscriptionResponse {
  success: boolean;
  data: {
    subscriptionId: string;
    cancelAtPeriodEnd: boolean;
    cancelDate: string;
    message: string;
  };
}

export interface UsageStatisticsResponse {
  success: boolean;
  data: {
    currentUsage: number;
    apiLimit: number;
    usagePercentage: number;
    resetDate: string;
    plan: {
      name: string;
      price: number;
    };
  };
}

export interface UpgradeSubscriptionRequest {
  newPlanId: string;
  billingCycle: 'monthly' | 'annual';
  couponCode?: string;
}

export interface UpgradeSubscriptionResponse {
  success: boolean;
  data: {
    subscriptionId: string;
    newPlan: SubscriptionPlan;
    billingCycle: string;
    nextBillingDate: string;
    message: string;
  };
}

// Types
export interface SubscriptionPlan {
  id: string;
  name: string;
  displayName: string;
  description: string;
  price: string;
  currency: string;
  interval: string;
  intervalCount: number;
  apiLimit: number;
  features: string[];
  isActive: boolean;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  plan: SubscriptionPlan;
  status: 'TRIALING' | 'ACTIVE' | 'INACTIVE' | 'CANCELED';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialEnd?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  organizationId: string;
  period: string;
  plan: string;
  usage: {
    storage: number;
    apiCalls: number;
    projects: number;
    teamMembers: number;
  };
  amount: string;
  currency: string;
  status: 'PAID' | 'PENDING' | 'FAILED' | 'CANCELLED' | 'OVERDUE';
  paidAt?: string;
  dueDate: string;
  invoiceUrl?: string;
  metadata: {
    notes?: string;
    generated?: boolean;
  };
  createdAt: string;
  updatedAt: string;
  organization?: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    logo?: string;
    website?: string;
    industry?: string;
    size: string;
    plan: string;
    status: string;
    settings: Record<string, unknown>;
    billingEmail: string;
    contactEmail: string;
    address?: string;
    monthlyQuota: number;
    currentUsage: number;
    resetDate: string;
    ssoEnabled: boolean;
    ssoProvider?: string;
    ipWhitelist: string[];
    webhookUrl?: string;
    webhookSecret?: string;
    createdAt: string;
    updatedAt: string;
  };
}

export interface UsageMetrics {
  apiCalls: number;
  webhookDeliveries: number;
  storageUsed: number;
  activeUsers: number;
  period: {
    start: string;
    end: string;
  };
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_account';
  last4: string;
  brand?: string;
  expMonth?: number;
  expYear?: number;
  isDefault: boolean;
}

// Enterprise Payment Types
export interface PaymentCalculationRequest {
  planId: string;
  billingCycle: 'monthly' | 'yearly';
  couponCode?: string;
  customerData?: {
    name: string;
    email: string;
    phone: string;
  };
}

export interface PaymentCalculationResponse {
  subtotal: number;
  discount: number;
  gst: number;
  total: number;
  currency: string;
  breakdown: {
    baseAmount: number;
    gstAmount: number;
    discountAmount: number;
  };
}

export interface PaymentSessionRequest {
  planId: string;
  billingCycle: 'monthly' | 'yearly';
  organizationId: string;
  userId: string;
  couponCode?: string;
  customerData: {
    name: string;
    email: string;
    phone: string;
  };
  successUrl: string;
  cancelUrl: string;
}

export interface PaymentSessionResponse {
  sessionId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  plan: SubscriptionPlan;
  keyId: string;
  options: {
    key: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    order_id: string;
    prefill: {
      name: string;
      email: string;
      contact: string;
    };
    notes: Record<string, string>;
    theme: {
      color: string;
    };
  };
}

// Interface for the actual API response structure
export interface ApiPaymentSessionResponse {
  sessionId: string;
  // Legacy property names
  checkoutUrl?: string;
  // New property names from backend
  paymentUrl?: string;
  redirectUrl?: string;
  orderId?: string;
  // Common properties
  amount: number;
  currency: string;
  key?: string;
  name?: string;
  description?: string;
  prefill?: {
    name: string;
    email: string;
    phone: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color: string;
  };
  // Must be a valid Razorpay order ID (starts with 'order_')
  order_id?: string;
  planId?: string;
  billingCycle?: string;
  plan?: {
    id: string;
    name: string;
    description: string;
    price: string;
  };
  discount?: {
    couponCode: string;
    discountAmount: number;
    finalAmount: number;
  };
  expiresAt?: string;
  instructions?: {
    method: string;
    action: string;
    example: string;
  };
}

// Enterprise Payment API Interfaces
export interface PaymentProvider {
  name: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ERROR';
  config?: {
    keyId: string;
    webhookSecret: string;
  };
  lastVerified?: string;
  webhookUrl?: string;
}

export interface PaymentConfig {
  organizationId: string;
  providers: PaymentProvider[];
  defaultProvider: string;
  webhookUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnterpriseSubscription {
  subscriptionId: string;
  planId: string;
  organizationId: string;
  userId: string;
  status: 'ACTIVE' | 'CANCELLED' | 'PAST_DUE' | 'UNPAID';
  billingCycle: 'monthly' | 'yearly';
  amount: number;
  currency: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  customerData: {
    name: string;
    email: string;
    phone: string;
    address?: {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      postal_code: string;
      country: string;
    };
  };
  paymentProvider: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PaymentAnalytics {
  period: {
    startDate: string;
    endDate: string;
  };
  summary: {
    totalRevenue: number;
    totalTransactions: number;
    successfulTransactions: number;
    failedTransactions: number;
    successRate: number;
    averageTransactionValue: number;
  };
  byProvider: Record<string, unknown>;
  byPlan: Record<string, unknown>;
  trends: {
    daily: Array<{
      date: string;
      revenue: number;
      transactions: number;
    }>;
  };
}

export interface PaymentHealth {
  overallStatus: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  providers: Record<
    string,
    {
      status: 'HEALTHY' | 'INACTIVE' | 'ERROR';
      responseTime?: number;
      lastChecked?: string;
      webhookStatus: 'ACTIVE' | 'INACTIVE';
    }
  >;
  webhookEndpoints: Record<string, string>;
}

// Interface for billing history API response data
export interface BillingHistoryData {
  billingRecords: Invoice[];
  total: number;
}

// Interface for the actual subscription API response
export interface ApiSubscriptionResponse {
  hasActiveSubscription: boolean;
  plan: {
    id: string;
    name: string;
    price: string;
    currency: string;
    features: string[];
  };
  status: 'TRIALING' | 'ACTIVE' | 'INACTIVE' | 'CANCELED';
  apiLimit: number;
  currentUsage: number;
  currentPeriodEnd: string;
  trialEnd?: string;
  cancelAtPeriodEnd: boolean;
  usagePercentage: number;
}

export interface PaymentVerificationRequest {
  sessionId: string;
  paymentId: string;
  signature: string;
}

export interface PaymentVerificationResponse {
  verified: boolean;
  subscriptionId?: string;
  message: string;
}

// API Functions
export const getSubscriptionPlans = async (): Promise<{
  success: boolean;
  data?: { plans: SubscriptionPlan[] };
  error?: string;
}> => {
  try {
    console.log('🔍 Making API request to get subscription plans...');
    console.log('🔗 Endpoint:', API_ENDPOINTS.SUBSCRIPTIONS.PLANS);

    const response = await apiService.get<{ plans: SubscriptionPlan[] }>(
      API_ENDPOINTS.SUBSCRIPTIONS.PLANS
    );
    console.log('📥 Raw API response for plans:', response);

    if (!response.success || !response.data) {
      console.error('❌ API response indicates failure:', response);
      const errorMessage = response.message || 'Failed to fetch subscription plans';
      return { success: false, error: errorMessage };
    }

    // Parse features string to array for each plan
    const plansWithParsedFeatures = response.data.plans.map(plan => ({
      ...plan,
      features:
        typeof plan.features === 'string'
          ? JSON.parse(plan.features)
          : Array.isArray(plan.features)
            ? plan.features
            : [],
    }));

    console.log('✅ API response successful, parsed data:', { plans: plansWithParsedFeatures });
    return { success: true, data: { plans: plansWithParsedFeatures } };
  } catch (error) {
    console.error('❌ Failed to fetch subscription plans:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to fetch subscription plans';
    return { success: false, error: errorMessage };
  }
};

export const getUserSubscriptions = async (): Promise<{
  success: boolean;
  data?: Subscription[];
  error?: string;
}> => {
  try {
    console.log('🔍 Fetching user subscriptions...');
    console.log('🔍 API endpoint:', API_ENDPOINTS.SUBSCRIPTIONS.CURRENT);
    console.log('🔍 API_CONFIG.baseURL:', API_CONFIG.baseURL);

    // Test URL construction
    const testUrl = apiService['buildUrl'](API_ENDPOINTS.SUBSCRIPTIONS.CURRENT);
    console.log('🔍 Constructed URL:', testUrl);

    // Add timeout to prevent hanging requests
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), 8000); // 8 second timeout
    });

    // Check if backend is available first
    try {
      console.log('📡 Making API request to:', API_ENDPOINTS.SUBSCRIPTIONS.CURRENT);

      const responsePromise = apiService.get<ApiResponse<ApiSubscriptionResponse>>(
        API_ENDPOINTS.SUBSCRIPTIONS.CURRENT,
        {
          headers: {
            'Cache-Control': 'no-cache',
            Pragma: 'no-cache',
          },
        }
      );

      // Race between the API call and timeout
      const response = await Promise.race([responsePromise, timeoutPromise]);

      console.log('📡 Raw subscription response:', response);

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch user subscriptions');
      }

      // Transform the API response to match the Subscription interface
      const apiData = response.data as unknown as ApiSubscriptionResponse;
      console.log('📊 API subscription data:', apiData);

      if (!apiData.hasActiveSubscription) {
        console.log('ℹ️ No active subscription found');
        return { success: true, data: [] };
      }

      // Transform the API response to Subscription format
      const subscription: Subscription = {
        id: apiData.plan.id,
        plan: {
          id: apiData.plan.id,
          name: apiData.plan.name,
          displayName: apiData.plan.name.charAt(0).toUpperCase() + apiData.plan.name.slice(1),
          description: `${apiData.plan.name} plan with ${apiData.apiLimit.toLocaleString()} API calls per month`,
          price: apiData.plan.price,
          currency: apiData.plan.currency,
          interval: 'month',
          intervalCount: 1,
          apiLimit: apiData.apiLimit,
          features: apiData.plan.features,
          isActive: true,
          metadata: {},
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        status: apiData.status,
        currentPeriodStart: new Date().toISOString(), // API doesn't provide this, using current date
        currentPeriodEnd: apiData.currentPeriodEnd,
        cancelAtPeriodEnd: apiData.cancelAtPeriodEnd,
        trialEnd: apiData.trialEnd,
        metadata: {
          currentUsage: apiData.currentUsage,
          usagePercentage: apiData.usagePercentage,
        },
        createdAt: new Date().toISOString(), // API doesn't provide this, using current date
        updatedAt: new Date().toISOString(), // API doesn't provide this, using current date
      };

      console.log('✅ Transformed subscription data:', subscription);
      return { success: true, data: [subscription] };
    } catch (apiError) {
      console.warn('⚠️ Backend not available or timeout, using fallback data:', apiError);

      // Fallback: Return empty subscriptions array when API is not available
      console.log('🔄 Using fallback subscription data - backend not running or timeout');
      return { success: true, data: [] };
    }
  } catch (error) {
    console.error('❌ Failed to fetch user subscriptions:', error);
    // Return empty array instead of error to prevent UI crashes
    return { success: true, data: [] };
  }
};

export const getBillingHistory = async (): Promise<{
  success: boolean;
  data?: Invoice[];
  error?: string;
}> => {
  try {
    console.log('🔍 Fetching billing history...');
    console.log('🔍 API endpoint:', API_ENDPOINTS.SUBSCRIPTIONS.BILLING_HISTORY);
    console.log('🔍 API_CONFIG.baseURL:', API_CONFIG.baseURL);

    // Test URL construction
    const testUrl = apiService['buildUrl'](API_ENDPOINTS.SUBSCRIPTIONS.BILLING_HISTORY);
    console.log('🔍 Constructed URL:', testUrl);

    // Add timeout to prevent hanging requests
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), 60000); // 60 second timeout (1 minute)
    });

    const responsePromise = retryWithDelay(
      () =>
        apiService.get<BillingHistoryData>(API_ENDPOINTS.SUBSCRIPTIONS.BILLING_HISTORY, {
          headers: {
            'Cache-Control': 'no-cache',
            Pragma: 'no-cache',
          },
        }),
      3, // total retries
      2000 // wait 2s between retries
    );

    // Race between the API call and timeout
    const response = await Promise.race([responsePromise, timeoutPromise]);

    console.log('📡 Raw billing history response:', response);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch billing history');
    }

    if (
      response.data &&
      response.data.billingRecords &&
      Array.isArray(response.data.billingRecords)
    ) {
      return { success: true, data: response.data.billingRecords };
    }

    if (Array.isArray(response.data)) {
      return { success: true, data: response.data };
    }

    throw new Error('Invalid billing history data structure');
  } catch (error) {
    console.error('❌ Billing history fetch failed after retries:', error);
    // Fallback: return empty array so UI won’t break
    return { success: true, data: [] };
  }
};

export const getUsageMetrics = async (): Promise<{
  success: boolean;
  data?: UsageMetrics;
  error?: string;
}> => {
  try {
    const response = await apiService.get<ApiResponse<UsageMetrics>>('/analytics/usage');

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch usage metrics');
    }

    return { success: true, data: response.data.data };
  } catch (error) {
    console.error('Failed to fetch usage metrics:', error);
    // Return null instead of error to prevent UI crashes
    return { success: true, data: undefined };
  }
};

export const calculateSubscriptionCost = async (request: {
  planId: string;
  billingCycle: 'MONTHLY' | 'YEARLY';
  quantity: number;
  couponCode?: string;
  region?: string;
  currency?: string;
}) => {
  return await apiService.post(API_ENDPOINTS.SUBSCRIPTIONS.CALCULATE_COST, request);
};

export const validateCoupon = async (request: {
  couponCode: string;
  planId: string;
  amount: number;
}) => {
  return await apiService.post(API_ENDPOINTS.SUBSCRIPTIONS.VALIDATE_COUPON, request);
};

/**
 * Cancel user's subscription
 * POST /subscriptions/cancel
 */
export const cancelSubscription = async (
  request: CancelSubscriptionRequest
): Promise<{
  success: boolean;
  data?: CancelSubscriptionResponse;
  error?: string;
}> => {
  try {
    console.log('🔍 Canceling subscription with request:', request);
    console.log('🔍 Request structure validation:', {
      hasCancelAtPeriodEnd: 'cancelAtPeriodEnd' in request,
      hasReason: 'reason' in request,
      cancelAtPeriodEnd: request.cancelAtPeriodEnd,
      reason: request.reason,
      requestType: typeof request,
    });

    // Validate request structure
    if (typeof request.cancelAtPeriodEnd !== 'boolean') {
      throw new Error('cancelAtPeriodEnd must be a boolean value');
    }

    if (typeof request.reason !== 'string') {
      throw new Error('reason must be a string value');
    }

    // Try the primary subscription cancellation endpoint
    try {
      const response = await apiService.post<CancelSubscriptionResponse>(
        API_ENDPOINTS.SUBSCRIPTIONS.CANCEL,
        request,
        {
          timeout: 30000, // 30 second timeout for subscription operations
          skipAuth: false,
        }
      );

      console.log('📡 Raw cancel subscription response:', response);

      if (!response.success || !response.data) {
        const errorMessage = response.message || 'Failed to cancel subscription';
        console.error('❌ Subscription cancellation failed:', {
          success: response.success,
          message: response.message,
          data: response.data,
          fullResponse: response,
        });
        throw new Error(errorMessage);
      }

      console.log('✅ Subscription canceled successfully:', response.data);
      return { success: true, data: response.data };
    } catch (primaryError) {
      console.warn('⚠️ Primary subscription cancellation failed, trying fallback...', primaryError);
      
      // Fallback: Try to get current subscription and use enterprise endpoint
      try {
        const currentSubscription = await getUserSubscriptions();
        if (currentSubscription.success && currentSubscription.data?.[0]?.id) {
          console.log('🔄 Attempting fallback cancellation via enterprise endpoint...');
          
          const fallbackResponse = await apiService.post(
            API_ENDPOINTS.PAYMENTS.CANCEL_SUBSCRIPTION(currentSubscription.data[0].id),
            {
              cancelAtPeriodEnd: request.cancelAtPeriodEnd,
              reason: request.reason,
            },
            {
              timeout: 30000,
              skipAuth: false,
            }
          );

          if (fallbackResponse.success) {
            console.log('✅ Fallback subscription cancellation successful');
            return { 
              success: true, 
              data: {
                success: true,
                data: {
                  subscriptionId: currentSubscription.data[0].id,
                  cancelAtPeriodEnd: request.cancelAtPeriodEnd,
                  cancelDate: new Date().toISOString(),
                  message: 'Subscription cancelled successfully via fallback method',
                }
              }
            };
          }
        }
      } catch (fallbackError) {
        console.error('❌ Fallback cancellation also failed:', fallbackError);
      }
      
      // If both methods fail, throw the original error
      throw primaryError;
    }
  } catch (error) {
    console.error('❌ Failed to cancel subscription:', error);
    
    // Enhanced error handling
    let errorMessage = 'Failed to cancel subscription';
    
    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Check for specific error types
      if (error.message.includes('Network')) {
        errorMessage = 'Network error. Please check your internet connection and try again.';
      } else if (error.message.includes('timeout')) {
        errorMessage = 'Request timed out. Please try again.';
      } else if (error.message.includes('500')) {
        errorMessage = 'Server error occurred. Please contact support if the issue persists.';
      } else if (error.message.includes('401') || error.message.includes('403')) {
        errorMessage = 'Authentication error. Please log in again and try.';
      }
    }
    
    return { success: false, error: errorMessage };
  }
};

/**
 * Get user's API usage statistics
 * GET /subscriptions/usage
 */
export const getUsageStatistics = async (): Promise<{
  success: boolean;
  data?: UsageStatisticsResponse;
  error?: string;
}> => {
  try {
    console.log('🔍 Fetching usage statistics...');

    const response = await apiService.get<UsageStatisticsResponse>(
      API_ENDPOINTS.SUBSCRIPTIONS.USAGE,
      {
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      }
    );

    console.log('📡 Raw usage statistics response:', response);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch usage statistics');
    }

    console.log('✅ Usage statistics retrieved successfully:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to fetch usage statistics:', error);
    // Return undefined instead of error to prevent UI crashes
    return { success: true, data: undefined };
  }
};

/**
 * Upgrade current subscription to a higher plan
 * POST /subscriptions/upgrade
 */
export const upgradeSubscription = async (
  request: UpgradeSubscriptionRequest
): Promise<{
  success: boolean;
  data?: UpgradeSubscriptionResponse;
  error?: string;
}> => {
  try {
    console.log('🔍 Upgrading subscription with request:', request);

    const response = await apiService.post<UpgradeSubscriptionResponse>(
      API_ENDPOINTS.SUBSCRIPTIONS.UPGRADE,
      request
    );

    console.log('📡 Raw upgrade subscription response:', response);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to upgrade subscription');
    }

    console.log('✅ Subscription upgraded successfully:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to upgrade subscription:', error);
    return { success: false, error: 'Failed to upgrade subscription' };
  }
};

// Legacy functions for backward compatibility
export const createSubscription = async (
  planId: string
): Promise<{
  success: boolean;
  data?: Subscription;
  error?: string;
}> => {
  try {
    const response = await apiService.post<ApiResponse<Subscription>>(
      API_ENDPOINTS.SUBSCRIPTIONS.UPGRADE,
      { planId }
    );

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to create subscription');
    }

    return { success: true, data: response.data.data };
  } catch (error) {
    console.error('Failed to create subscription:', error);
    return { success: false, error: 'Failed to create subscription' };
  }
};

// Enterprise Payment API Functions
export const getPaymentConfig = async (): Promise<{
  success: boolean;
  data?: PaymentConfig;
  error?: string;
}> => {
  try {
    const response = await apiService.get<PaymentConfig>(API_ENDPOINTS.PAYMENTS.CONFIG);
    return {
      success: response.success,
      data: response.data,
      error: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get payment config',
    };
  }
};

export const getPaymentAnalytics = async (params?: {
  startDate?: string;
  endDate?: string;
  provider?: string;
}): Promise<{
  success: boolean;
  data?: PaymentAnalytics;
  error?: string;
}> => {
  try {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.provider) queryParams.append('provider', params.provider);

    const url = `${API_ENDPOINTS.PAYMENTS.ANALYTICS}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiService.get<PaymentAnalytics>(url);

    return {
      success: response.success,
      data: response.data,
      error: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get payment analytics',
    };
  }
};

export const createEnterpriseSubscription = async (data: {
  planId: string;
  organizationId: string;
  userId: string;
  customerData: {
    name: string;
    email: string;
    phone: string;
    address?: {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      postal_code: string;
      country: string;
    };
  };
}): Promise<{
  success: boolean;
  data?: EnterpriseSubscription;
  error?: string;
}> => {
  try {
    const response = await apiService.post<EnterpriseSubscription>(
      API_ENDPOINTS.PAYMENTS.SUBSCRIPTIONS,
      data
    );
    return {
      success: response.success,
      data: response.data,
      error: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create subscription',
    };
  }
};

export const cancelEnterpriseSubscription = async (
  subscriptionId: string,
  data: {
    cancelAtPeriodEnd: boolean;
    reason?: string;
  }
): Promise<{
  success: boolean;
  data?: unknown;
  error?: string;
}> => {
  try {
    const response = await apiService.post(
      API_ENDPOINTS.PAYMENTS.CANCEL_SUBSCRIPTION(subscriptionId),
      data
    );
    return {
      success: response.success,
      data: response.data,
      error: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to cancel subscription',
    };
  }
};

export const migrateSubscription = async (
  subscriptionId: string
): Promise<{
  success: boolean;
  data?: unknown;
  error?: string;
}> => {
  try {
    const response = await apiService.post(
      API_ENDPOINTS.PAYMENTS.MIGRATE_SUBSCRIPTION(subscriptionId)
    );
    return {
      success: response.success,
      data: response.data,
      error: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to migrate subscription',
    };
  }
};
