/**
 * Enterprise Payment Service
 * Handles enterprise payment operations according to the API documentation
 */

import { apiService } from './api/apiService';
import { API_ENDPOINTS } from './api/apiConfig';

// Enterprise Payment API Interfaces
export interface PaymentProvider {
  providerId: string;
  providerName: string;
  displayName: string;
  supportedCurrencies: string[];
  supportedRegions: string[];
  isPrimary: boolean;
  isActive: boolean;
  configuration: {
    environment: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PaymentConfig {
  providers: PaymentProvider[];
  primaryProvider: PaymentProvider;
  organization: {
    id: string;
    name: string;
    slug: string;
  };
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

export interface CheckoutSession {
  sessionId: string;
  checkoutUrl: string;
  amount: number;
  currency: string;
  planId: string;
  billingCycle: 'monthly' | 'yearly';
  discount?: {
    couponCode: string;
    discountAmount: number;
    finalAmount: number;
  };
  expiresAt: string;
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

export interface CreateCheckoutSessionRequest {
  planId: string;
  billingCycle: 'monthly' | 'yearly';
  couponCode?: string;
  organizationId: string;
  userId: string;
  customerData: {
    name: string;
    email: string;
    phone: string;
  };
  successUrl?: string;
  cancelUrl?: string;
}

export interface VerifyPaymentRequest {
  sessionId: string;
  paymentId: string;
  signature: string;
  organizationId: string;
  userId: string;
}

export interface SetupPaymentProviderRequest {
  provider: 'razorpay' | 'stripe' | 'paypal';
  organizationId: string;
  config: {
    keyId: string;
    keySecret: string;
    webhookSecret: string;
  };
}

export const enterprisePaymentService = {
  /**
   * Get payment configuration for the organization
   */
  async getPaymentConfig(): Promise<{
    success: boolean;
    data?: PaymentConfig;
    error?: string;
  }> {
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
  },

  /**
   * Get supported payment providers
   */
  async getPaymentProviders(): Promise<{
    success: boolean;
    data?: PaymentProvider[];
    error?: string;
  }> {
    try {
      const response = await apiService.get<PaymentProvider[]>(API_ENDPOINTS.PAYMENTS.PROVIDERS);
      return {
        success: response.success,
        data: response.data,
        error: response.message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get payment providers',
      };
    }
  },

  /**
   * Setup payment provider for the organization
   */
  async setupPaymentProvider(request: SetupPaymentProviderRequest): Promise<{
    success: boolean;
    data?: unknown;
    error?: string;
  }> {
    try {
      const response = await apiService.post(API_ENDPOINTS.PAYMENTS.SETUP, request);
      return {
        success: response.success,
        data: response.data,
        error: response.message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to setup payment provider',
      };
    }
  },

  /**
   * Get payment health status
   */
  async getPaymentHealth(): Promise<{
    success: boolean;
    data?: PaymentHealth;
    error?: string;
  }> {
    try {
      const response = await apiService.get<PaymentHealth>(API_ENDPOINTS.PAYMENTS.HEALTH);
      return {
        success: response.success,
        data: response.data,
        error: response.message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get payment health',
      };
    }
  },

  /**
   * Get payment analytics
   */
  async getPaymentAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    provider?: string;
  }): Promise<{
    success: boolean;
    data?: PaymentAnalytics;
    error?: string;
  }> {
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
  },

  /**
   * Create checkout session
   */
  async createCheckoutSession(request: CreateCheckoutSessionRequest): Promise<{
    success: boolean;
    data?: CheckoutSession;
    error?: string;
  }> {
    try {
      const response = await apiService.post<CheckoutSession>(
        API_ENDPOINTS.PAYMENTS.SESSION,
        request
      );
      return {
        success: response.success,
        data: response.data,
        error: response.message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create checkout session',
      };
    }
  },

  /**
   * Verify payment
   */
  async verifyPayment(request: VerifyPaymentRequest): Promise<{
    success: boolean;
    data?: unknown;
    error?: string;
  }> {
    try {
      const response = await apiService.post(API_ENDPOINTS.PAYMENTS.VERIFY, request);
      return {
        success: response.success,
        data: response.data,
        error: response.message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify payment',
      };
    }
  },

  /**
   * Handle payment success
   */
  async handlePaymentSuccess(request: {
    paymentId: string;
    signature: string;
    sessionId: string;
    organizationId: string;
    userId: string;
  }): Promise<{
    success: boolean;
    data?: unknown;
    error?: string;
  }> {
    try {
      const response = await apiService.post(API_ENDPOINTS.PAYMENTS.SUCCESS, request);
      return {
        success: response.success,
        data: response.data,
        error: response.message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to handle payment success',
      };
    }
  },

  /**
   * Create enterprise subscription
   */
  async createEnterpriseSubscription(data: {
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
  }> {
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
  },

  /**
   * Cancel enterprise subscription
   */
  async cancelEnterpriseSubscription(
    subscriptionId: string,
    data: {
      cancelAtPeriodEnd: boolean;
      reason?: string;
    }
  ): Promise<{
    success: boolean;
    data?: unknown;
    error?: string;
  }> {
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
  },

  /**
   * Migrate subscription
   */
  async migrateSubscription(subscriptionId: string): Promise<{
    success: boolean;
    data?: unknown;
    error?: string;
  }> {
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
  },

  /**
   * Debug sessions (development only)
   */
  async getDebugSessions(): Promise<{
    success: boolean;
    data?: unknown;
    error?: string;
  }> {
    try {
      const response = await apiService.get(API_ENDPOINTS.PAYMENTS.DEBUG_SESSIONS);
      return {
        success: response.success,
        data: response.data,
        error: response.message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get debug sessions',
      };
    }
  },

  /**
   * Create test session (development only)
   */
  async createTestSession(): Promise<{
    success: boolean;
    data?: unknown;
    error?: string;
  }> {
    try {
      const response = await apiService.post(API_ENDPOINTS.PAYMENTS.DEBUG_TEST_SESSION);
      return {
        success: response.success,
        data: response.data,
        error: response.message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create test session',
      };
    }
  },

  /**
   * Process webhook
   */
  async processWebhook(
    provider: string,
    payload: unknown
  ): Promise<{
    success: boolean;
    data?: unknown;
    error?: string;
  }> {
    try {
      const response = await apiService.post(API_ENDPOINTS.PAYMENTS.WEBHOOK(provider), payload);
      return {
        success: response.success,
        data: response.data,
        error: response.message,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to process webhook',
      };
    }
  },
};

export default enterprisePaymentService;
