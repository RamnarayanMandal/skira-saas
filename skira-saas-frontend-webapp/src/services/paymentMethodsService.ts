import { apiService } from './api/apiService';
import { type PaymentMethod } from './subscriptionService';

export const paymentMethodsService = {
  /**
   * Get payment methods for an organization
   */
  async getPaymentMethods(organizationId: string): Promise<PaymentMethod[]> {
    try {
      console.log('🔍 Fetching payment methods for organization:', organizationId);

      // Try the payment methods endpoint first
      const response = await apiService.get<{
        apiKeys: unknown[];
        paymentMethods?: PaymentMethod[];
      }>(`organizations/${organizationId}/payment-methods`);
      console.log('📡 Payment methods response:', response);

      if (response.success && response.data) {
        // Check if there's a paymentMethods array in the response
        if (response.data.paymentMethods && Array.isArray(response.data.paymentMethods)) {
          console.log('✅ Found paymentMethods array:', response.data.paymentMethods.length);
          return response.data.paymentMethods;
        }

        // Check if response.data is directly an array
        if (Array.isArray(response.data)) {
          console.log('✅ Found direct array data:', response.data.length);
          return response.data;
        }

        console.log('❌ No paymentMethods array found in response data');
        console.log('📊 Available keys in response.data:', Object.keys(response.data));
      }

      // If no payment methods found, return empty array
      console.log('📊 No payment methods found in response');
      return [];
    } catch (error) {
      console.error('❌ Error fetching payment methods:', error);
      throw error;
    }
  },

  /**
   * Add a new payment method
   */
  async addPaymentMethod(
    organizationId: string,
    paymentMethod: PaymentMethod
  ): Promise<PaymentMethod> {
    try {
      const response = await apiService.post<PaymentMethod>(
        `organizations/${organizationId}/payment-methods`,
        paymentMethod
      );
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error('Failed to add payment method');
    } catch (error) {
      console.error('Error adding payment method:', error);
      throw error;
    }
  },

  /**
   * Set default payment method
   */
  async setDefaultPaymentMethod(organizationId: string, methodId: string): Promise<void> {
    try {
      const response = await apiService.post(
        `organizations/${organizationId}/payment-methods/${methodId}/default`
      );
      if (!response.success) {
        throw new Error('Failed to set default payment method');
      }
    } catch (error) {
      console.error('Error setting default payment method:', error);
      throw error;
    }
  },

  /**
   * Delete payment method
   */
  async deletePaymentMethod(organizationId: string, methodId: string): Promise<void> {
    try {
      const response = await apiService.delete(
        `organizations/${organizationId}/payment-methods/${methodId}`
      );
      if (!response.success) {
        throw new Error('Failed to delete payment method');
      }
    } catch (error) {
      console.error('Error deleting payment method:', error);
      throw error;
    }
  },
};
