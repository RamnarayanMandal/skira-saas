/**
 * Configuration Test
 * Test the current API configuration
 */

import { API_CONFIG } from '../services/api/apiConfig';
import { config } from '../config/environment';

console.log('🔧 Configuration Test Results:');
console.log('================================');

// Test environment configuration
console.log('Environment Config:');
console.log('- API Base URL:', config.get('api.baseUrl'));
console.log('- API Version:', config.get('api.version'));
console.log('- Environment:', config.get('app.environment'));

// Test API configuration
console.log('\nAPI Config:');
console.log('- Base URL:', API_CONFIG.baseURL);
console.log('- Timeout:', API_CONFIG.timeout);
console.log('- Retries:', API_CONFIG.retries);

// Test URL construction
console.log('\nURL Construction Test:');
const testEndpoints = [
  '/subscriptions/current',
  '/subscriptions/billing/history',
  '/subscriptions/usage',
  '/notifications/history'
];

testEndpoints.forEach(endpoint => {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  const fullUrl = `${API_CONFIG.baseURL}/${cleanEndpoint}`;
  console.log(`${endpoint} -> ${fullUrl}`);
});

// Test if we're in development
console.log('\nEnvironment Check:');
console.log('- Is Development:', config.isDevelopment());
console.log('- Is Production:', config.isProduction());

export {};
