/**
 * Test API Configuration
 * Verify that API URLs are being constructed correctly for proxy
 */

import { API_CONFIG, API_ENDPOINTS } from '@/services/api/apiConfig';
import { apiService } from '@/services/api/apiService';

export function testApiConfiguration() {
  console.log('🔍 Testing API Configuration...');

  // Test 1: Check base URL
  console.log('📡 API_CONFIG.baseURL:', API_CONFIG.baseURL);
  console.log('📡 Expected in development:', '/api/v1');

  // Test 2: Check URL construction
  const subscriptionUrl = apiService['buildUrl'](API_ENDPOINTS.SUBSCRIPTIONS.CURRENT);
  console.log('📡 Subscription URL:', subscriptionUrl);
  console.log('📡 Expected URL:', '/api/v1/subscriptions/current');

  const billingUrl = apiService['buildUrl'](API_ENDPOINTS.SUBSCRIPTIONS.BILLING_HISTORY);
  console.log('📡 Billing History URL:', billingUrl);
  console.log('📡 Expected URL:', '/api/v1/subscriptions/billing/history');

  // Test 3: Check if URLs are relative (should start with /)
  const isSubscriptionRelative = subscriptionUrl.startsWith('/');
  const isBillingRelative = billingUrl.startsWith('/');

  console.log('✅ Subscription URL is relative:', isSubscriptionRelative);
  console.log('✅ Billing URL is relative:', isBillingRelative);

  return {
    baseURL: API_CONFIG.baseURL,
    subscriptionUrl,
    billingUrl,
    isSubscriptionRelative,
    isBillingRelative,
  };
}

// Make it available globally for testing
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).testApiConfiguration = testApiConfiguration;
}
