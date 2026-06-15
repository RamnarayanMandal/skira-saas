/**
 * Payment Provider Setup Service
 * Handles payment provider configuration for organizations
 */

import { apiService } from './api/apiService';
import { API_ENDPOINTS } from './api/apiConfig';

export interface PaymentProviderConfig {
  provider: 'razorpay';
  organizationId: string;
  config: {
    keyId: string;
    keySecret: string;
    webhookSecret: string;
  };
}

export interface PaymentProviderSetupResponse {
  success: boolean;
  data?: {
    providerId: string;
    status: 'active' | 'pending' | 'failed';
    message: string;
  };
  error?: string;
}

export const paymentProviderService = {
  /**
   * Setup payment provider for an organization
   */
  async setupPaymentProvider(config: PaymentProviderConfig): Promise<PaymentProviderSetupResponse> {
    try {
      console.log('🔧 Setting up payment provider:', {
        provider: config.provider,
        organizationId: config.organizationId,
        hasKeyId: !!config.config.keyId,
        hasKeySecret: !!config.config.keySecret,
        hasWebhookSecret: !!config.config.webhookSecret,
      });

      const response = await apiService.post(API_ENDPOINTS.PAYMENTS.SETUP, config);

      console.log('📡 Payment provider setup response:', response);

      if (!response.success) {
        console.error('❌ Payment provider setup failed:', response);
        throw new Error(response.message || 'Failed to setup payment provider');
      }

      // The API returns success with message, so we create a proper response structure
      const responseData = {
        providerId: config.provider,
        status: 'active' as const,
        message: response.message || 'Payment provider configured successfully',
        ...(response.data || {}), // Include any additional data from the response
      };

      console.log('✅ Payment provider setup successful:', responseData);
      return { success: true, data: responseData };
    } catch (error) {
      console.error('❌ Payment provider setup error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to setup payment provider',
      };
    }
  },

  /**
   * Get payment provider status for an organization
   */
  async getPaymentProviderStatus(organizationId: string): Promise<PaymentProviderSetupResponse> {
    try {
      console.log('🔍 Getting payment provider status for organization:', organizationId);

      const response = await apiService.get<{
        providerId: string;
        status: 'active' | 'pending' | 'failed';
        message: string;
      }>(API_ENDPOINTS.PAYMENTS.STATUS(organizationId));

      console.log('📡 Payment provider status response:', response);

      if (!response.success) {
        console.error('❌ Failed to get payment provider status:', response);
        throw new Error(response.message || 'Failed to get payment provider status');
      }

      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Payment provider status error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get payment provider status',
      };
    }
  },

  /**
   * Update payment provider configuration
   */
  async updatePaymentProvider(
    config: PaymentProviderConfig
  ): Promise<PaymentProviderSetupResponse> {
    try {
      console.log('🔄 Updating payment provider configuration:', {
        provider: config.provider,
        organizationId: config.organizationId,
      });

      const response = await apiService.put<{
        providerId: string;
        status: 'active' | 'pending' | 'failed';
        message: string;
      }>(`${API_ENDPOINTS.PAYMENTS.SETUP}/${config.organizationId}`, config);

      console.log('📡 Payment provider update response:', response);

      if (!response.success || !response.data) {
        console.error('❌ Payment provider update failed:', response);
        throw new Error(response.message || 'Failed to update payment provider');
      }

      console.log('✅ Payment provider update successful:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Payment provider update error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update payment provider',
      };
    }
  },

  /**
   * Remove payment provider configuration
   */
  async removePaymentProvider(organizationId: string): Promise<PaymentProviderSetupResponse> {
    try {
      console.log('🗑️ Removing payment provider for organization:', organizationId);

      const response = await apiService.delete<{
        providerId: string;
        status: 'active' | 'pending' | 'failed';
        message: string;
      }>(`${API_ENDPOINTS.PAYMENTS.SETUP}/${organizationId}`);

      console.log('📡 Payment provider removal response:', response);

      if (!response.success) {
        console.error('❌ Payment provider removal failed:', response);
        throw new Error(response.message || 'Failed to remove payment provider');
      }

      console.log('✅ Payment provider removal successful');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Payment provider removal error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to remove payment provider',
      };
    }
  },
};
