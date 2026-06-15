/**
 * Simple API Test
 * Test the fixed endpoints
 */

import { apiService } from '../services/api/apiService';
import { API_ENDPOINTS } from '../services/api/apiConfig';

// Test function to check API endpoints
export const testApiEndpoints = async () => {
  console.log('🧪 Testing API Endpoints...');

  const testEndpoints = [
    {
      name: 'Billing History',
      endpoint: API_ENDPOINTS.SUBSCRIPTIONS.BILLING_HISTORY,
      method: 'GET',
    },
    {
      name: 'Current Subscription',
      endpoint: API_ENDPOINTS.SUBSCRIPTIONS.CURRENT,
      method: 'GET',
    },
    {
      name: 'Usage Statistics',
      endpoint: API_ENDPOINTS.SUBSCRIPTIONS.USAGE,
      method: 'GET',
    },
    {
      name: 'Notification History',
      endpoint: API_ENDPOINTS.NOTIFICATIONS.HISTORY,
      method: 'GET',
    },
  ];

  for (const test of testEndpoints) {
    try {
      console.log(`🔍 Testing ${test.name}...`);
      const response = await apiService.get(test.endpoint);
      console.log(`✅ ${test.name}: ${response.success ? 'SUCCESS' : 'FAILED'}`);
      if (!response.success) {
        console.log(`❌ Error: ${response.message}`);
      }
    } catch (error) {
      console.log(
        `❌ ${test.name}: ERROR - ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
};

// Export for use in browser console
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).testApiEndpoints = testApiEndpoints;
}
