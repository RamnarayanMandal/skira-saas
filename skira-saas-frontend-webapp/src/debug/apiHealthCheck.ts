/**
 * API Health Check
 * Simple script to test API endpoints and identify issues
 */

import { apiService } from '../services/api/apiService';
import { API_ENDPOINTS } from '../services/api/apiConfig';

export async function runApiHealthCheck() {
  console.log('🔍 Starting API Health Check...');

  const results = {
    subscription: null as unknown,
    billingHistory: null as unknown,
    error: null as string | null,
  };

  try {
    // Test subscription endpoint
    console.log('📡 Testing subscription endpoint...');
    const subscriptionResponse = await apiService.get(API_ENDPOINTS.SUBSCRIPTIONS.CURRENT);
    results.subscription = subscriptionResponse;
    console.log('✅ Subscription endpoint working:', subscriptionResponse);

    // Test billing history endpoint
    console.log('📡 Testing billing history endpoint...');
    const billingResponse = await apiService.get(API_ENDPOINTS.SUBSCRIPTIONS.BILLING_HISTORY);
    results.billingHistory = billingResponse;
    console.log('✅ Billing history endpoint working:', billingResponse);
  } catch (error) {
    results.error = error instanceof Error ? error.message : 'Unknown error';
    console.error('❌ API Health Check failed:', error);
  }

  return results;
}

// Export for use in browser console
(window as unknown as Record<string, unknown>).runApiHealthCheck = runApiHealthCheck;
