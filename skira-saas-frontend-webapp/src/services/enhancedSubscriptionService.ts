/**
 * Enhanced Subscription Service
 * Handles subscription management with enterprise features for Indian market
 */

import { apiService } from './api/apiService';
import { API_ENDPOINTS } from './api/apiConfig';
import type {
  SubscriptionPlan,
  SubscriptionDetails,
  SubscriptionUpgradeRequest,
  SubscriptionUpgradeResponse,
  CouponValidationRequest,
  CouponValidationResponse,
  ApiResponse,
} from './api/apiTypes';
import { toast } from '@/hooks/useToast';

class EnhancedSubscriptionService {
  /**
   * Get all available subscription plans
   */
  async getAvailablePlans(): Promise<SubscriptionPlan[]> {
    try {
      const response = await apiService.get<ApiResponse<SubscriptionPlan[]>>(
        API_ENDPOINTS.SUBSCRIPTIONS.PLANS,
        {
          timeout: 10000,
          skipAuth: false,
          cacheKey: 'subscription-plans',
          cacheTtl: 30 * 60 * 1000, // 30 minutes
        }
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch subscription plans');
      }

      return response.data as unknown as SubscriptionPlan[];
    } catch (error) {
      console.error('Failed to fetch subscription plans:', error);
      toast.error('Unable to load subscription plans. Please try again.');
      throw error;
    }
  }

  /**
   * Get current user subscription details
   */
  async getCurrentSubscription(): Promise<SubscriptionDetails | null> {
    try {
      const response = await apiService.get<ApiResponse<SubscriptionDetails>>(
        API_ENDPOINTS.SUBSCRIPTIONS.CURRENT,
        {
          timeout: 10000,
          skipAuth: false,
          cacheKey: 'current-subscription',
          cacheTtl: 5 * 60 * 1000, // 5 minutes
          headers: {
            'Cache-Control': 'no-cache',
            Pragma: 'no-cache',
          },
        }
      );

      if (!response.success) {
        // If user has no subscription, return null instead of throwing
        if (
          response.message?.includes('no subscription') ||
          response.message?.includes('not found')
        ) {
          return null;
        }
        throw new Error(response.message || 'Failed to fetch current subscription');
      }

      return response.data as unknown as SubscriptionDetails;
    } catch (error) {
      console.error('Failed to fetch current subscription:', error);
      toast.error('Unable to load subscription details. Please try again.');
      throw error;
    }
  }

  /**
   * Upgrade current subscription
   */
  async upgradeSubscription(
    upgradeRequest: SubscriptionUpgradeRequest
  ): Promise<SubscriptionUpgradeResponse> {
    try {
      const response = await apiService.post<ApiResponse<SubscriptionUpgradeResponse>>(
        API_ENDPOINTS.SUBSCRIPTIONS.UPGRADE,
        upgradeRequest,
        {
          timeout: 15000,
          skipAuth: false,
        }
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Subscription upgrade failed');
      }

      toast.success('Subscription upgrade initiated successfully.');
      return response.data as unknown as SubscriptionUpgradeResponse;
    } catch (error) {
      console.error('Subscription upgrade error:', error);
      toast.error('Unable to upgrade subscription. Please try again.');
      throw error;
    }
  }

  /**
   * Cancel current subscription
   */
  async cancelSubscription(reason?: string): Promise<{
    cancelled: boolean;
    effectiveDate: string;
    refund?: {
      amount: number;
      currency: string;
      processedDate: string;
    };
  }> {
    try {
      const response = await apiService.post<
        ApiResponse<{
          cancelled: boolean;
          effectiveDate: string;
          refund?: {
            amount: number;
            currency: string;
            processedDate: string;
          };
        }>
      >(
        API_ENDPOINTS.SUBSCRIPTIONS.CANCEL,
        { reason },
        {
          timeout: 15000,
          skipAuth: false,
        }
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Subscription cancellation failed');
      }

      toast.success('Subscription cancelled successfully.');
      return response.data as unknown as {
        cancelled: boolean;
        effectiveDate: string;
        refund?: {
          amount: number;
          currency: string;
          processedDate: string;
        };
      };
    } catch (error) {
      console.error('Subscription cancellation error:', error);
      toast.error('Unable to cancel subscription. Please contact support.');
      throw error;
    }
  }

  /**
   * Validate coupon code
   */
  async validateCoupon(
    validationRequest: CouponValidationRequest
  ): Promise<CouponValidationResponse> {
    try {
      const response = await apiService.post<ApiResponse<CouponValidationResponse>>(
        API_ENDPOINTS.COUPONS.VALIDATE,
        validationRequest,
        {
          timeout: 10000,
          skipAuth: false,
        }
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Coupon validation failed');
      }

      const validationData = response.data as unknown as CouponValidationResponse;

      if (validationData.valid) {
        toast.success('Coupon code applied successfully!');
      } else {
        toast.warning('Invalid or expired coupon code.');
      }

      return validationData;
    } catch (error) {
      console.error('Coupon validation error:', error);
      toast.error('Unable to validate coupon. Please try again.');
      throw error;
    }
  }

  /**
   * Get subscription usage analytics
   */
  async getSubscriptionUsage(subscriptionId: string): Promise<{
    period: string;
    usage: {
      apiCalls: {
        used: number;
        limit: number;
        percentage: number;
      };
      organizations: {
        used: number;
        limit: number;
        percentage: number;
      };
      users: {
        used: number;
        limit: number;
        percentage: number;
      };
      storage: {
        used: number;
        limit: number;
        percentage: number;
        unit: string;
      };
    };
    billing: {
      nextBillingDate: string;
      amount: number;
      currency: string;
      prorationAmount?: number;
    };
  }> {
    try {
      const response = await apiService.get<
        ApiResponse<{
          period: string;
          usage: {
            apiCalls: {
              used: number;
              limit: number;
              percentage: number;
            };
            organizations: {
              used: number;
              limit: number;
              percentage: number;
            };
            users: {
              used: number;
              limit: number;
              percentage: number;
            };
            storage: {
              used: number;
              limit: number;
              percentage: number;
              unit: string;
            };
          };
          billing: {
            nextBillingDate: string;
            amount: number;
            currency: string;
            prorationAmount?: number;
          };
        }>
      >(`${API_ENDPOINTS.SUBSCRIPTIONS.CURRENT}/usage?subscriptionId=${subscriptionId}`, {
        timeout: 10000,
        skipAuth: false,
        cacheKey: `subscription-usage-${subscriptionId}`,
        cacheTtl: 2 * 60 * 1000, // 2 minutes
      });

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch subscription usage');
      }

      return response.data as unknown as {
        period: string;
        usage: {
          apiCalls: {
            used: number;
            limit: number;
            percentage: number;
          };
          organizations: {
            used: number;
            limit: number;
            percentage: number;
          };
          users: {
            used: number;
            limit: number;
            percentage: number;
          };
          storage: {
            used: number;
            limit: number;
            percentage: number;
            unit: string;
          };
        };
        billing: {
          nextBillingDate: string;
          amount: number;
          currency: string;
          prorationAmount?: number;
        };
      };
    } catch (error) {
      console.error('Failed to fetch subscription usage:', error);
      toast.error('Unable to load usage statistics. Please try again.');
      throw error;
    }
  }

  /**
   * Format subscription status for display
   */
  formatSubscriptionStatus(status: string): {
    label: string;
    color: 'green' | 'yellow' | 'red' | 'gray';
    description: string;
  } {
    switch (status?.toLowerCase()) {
      case 'active':
        return {
          label: 'Active',
          color: 'green',
          description: 'Your subscription is active and all features are available.',
        };
      case 'cancelled':
        return {
          label: 'Cancelled',
          color: 'yellow',
          description:
            'Your subscription has been cancelled and will expire at the end of the current period.',
        };
      case 'expired':
        return {
          label: 'Expired',
          color: 'red',
          description: 'Your subscription has expired. Please renew to continue using the service.',
        };
      case 'pending':
        return {
          label: 'Pending',
          color: 'yellow',
          description: 'Your subscription is being processed. Please wait for confirmation.',
        };
      default:
        return {
          label: 'Unknown',
          color: 'gray',
          description: 'Unable to determine subscription status.',
        };
    }
  }

  /**
   * Calculate usage percentage with warning levels
   */
  getUsageLevel(
    used: number,
    limit: number
  ): {
    percentage: number;
    level: 'safe' | 'warning' | 'critical' | 'exceeded';
    color: 'green' | 'yellow' | 'red';
  } {
    const percentage = limit > 0 ? (used / limit) * 100 : 0;

    if (percentage <= 70) {
      return { percentage, level: 'safe', color: 'green' };
    } else if (percentage <= 90) {
      return { percentage, level: 'warning', color: 'yellow' };
    } else if (percentage <= 100) {
      return { percentage, level: 'critical', color: 'red' };
    } else {
      return { percentage, level: 'exceeded', color: 'red' };
    }
  }

  /**
   * Check if subscription renewal is needed
   */
  needsRenewal(subscription: SubscriptionDetails): boolean {
    if (!subscription || subscription.status !== 'active') {
      return true;
    }

    const currentTime = new Date().getTime();
    const expiryTime = new Date(subscription.currentPeriodEnd).getTime();
    const daysUntilExpiry = (expiryTime - currentTime) / (1000 * 60 * 60 * 24);

    // Renewal needed if less than 7 days remaining
    return daysUntilExpiry <= 7;
  }

  /**
   * Format currency for Indian market
   */
  formatINRCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }
}

export const subscriptionService = new EnhancedSubscriptionService();
