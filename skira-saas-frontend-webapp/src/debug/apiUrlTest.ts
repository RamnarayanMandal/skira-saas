/**
 * API URL Test
 * Test the API URL construction for different endpoints
 */

import { API_ENDPOINTS } from '@/services/api/apiConfig';
import { apiService } from '@/services/api/apiService';

export function testApiUrls() {
  console.log('🔍 Testing API URL construction...');

  // Test subscription endpoint
  const subscriptionUrl = apiService['buildUrl'](API_ENDPOINTS.SUBSCRIPTIONS.CURRENT);
  console.log('📡 Subscription URL:', subscriptionUrl);
  console.log('📡 Expected URL (development):', '/api/v1/subscriptions/current');

  // Test billing history endpoint
  const billingUrl = apiService['buildUrl'](API_ENDPOINTS.SUBSCRIPTIONS.BILLING_HISTORY);
  console.log('📡 Billing History URL:', billingUrl);
  console.log('📡 Expected URL (development):', '/api/v1/subscriptions/billing/history');

  // Test other endpoints
  const authUrl = apiService['buildUrl'](API_ENDPOINTS.AUTH.LOGIN);
  console.log('📡 Auth URL:', authUrl);

  return {
    subscriptionUrl,
    billingUrl,
    authUrl,
  };
}

// Make it available globally for testing
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).testApiUrls = testApiUrls;
}
