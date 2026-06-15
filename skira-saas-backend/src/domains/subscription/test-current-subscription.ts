/**
 * Test script for current subscription endpoint
 * Run this to verify the endpoint is working
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000/api/v1';
const TEST_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWV0bW45N2cwMDAzejFqc3drN3phYm8xIiwibW9iaWxlTnVtYmVyIjoiKzkxNjM1MjM5NjMwMSIsInR5cGUiOiJhY2Nlc3MiLCJpYXQiOjE3NTYyODE4NTcsImp0aSI6Ijg0ZDMwZDcxNWNiN2YyODYzY2JjMTNhYTdlODgyMDdhIiwiZXhwIjoxNzU4ODczODU3LCJhdWQiOiJza2lyYS1jbGllbnQiLCJpc3MiOiJza2lyYS1iYWNrZW5kIn0.Wc5CUO8BbQZvmCA2cpS7j3hE8S-AxMj_4Quxrr1JD20';

async function testCurrentSubscription() {
  try {
    console.log('🧪 Testing current subscription endpoint...');

    const response = await fetch(`${BASE_URL}/subscriptions/current`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${TEST_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📊 Response status:', response.status);
    console.log('📊 Response headers:', Object.fromEntries(response.headers.entries()));

    const data = (await response.json()) as any;
    console.log('📊 Response data:', JSON.stringify(data, null, 2));

    if (response.ok) {
      console.log('✅ Current subscription endpoint is working!');

      if (data.success && data.data) {
        if (data.data.hasActiveSubscription) {
          console.log('✅ User has active subscription');
          console.log('📋 Plan:', data.data.plan?.name);
          console.log('📊 Status:', data.data.status);
          console.log('💰 Price:', data.data.plan?.price);
          console.log('📈 Usage:', data.data.currentUsage, '/', data.data.apiLimit);
        } else {
          console.log('ℹ️ User has no active subscription');
        }
      }
    } else {
      console.log('❌ Current subscription endpoint failed');
    }
  } catch (error) {
    console.error('❌ Error testing current subscription:', error);
  }
}

async function testAllSubscriptionEndpoints() {
  try {
    console.log('\n🧪 Testing all subscription endpoints...');

    const endpoints = [
      '/subscriptions/current',
      '/subscriptions/plans',
      '/subscriptions/usage',
      '/subscriptions/billing/history',
    ];

    for (const endpoint of endpoints) {
      console.log(`\n📡 Testing: ${endpoint}`);

      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${TEST_TOKEN}`,
          'Content-Type': 'application/json',
        },
      });

      console.log(`📊 Status: ${response.status}`);

      if (response.ok) {
        const data = (await response.json()) as any;
        console.log(`✅ Success: ${data.success}`);
        console.log(`📝 Message: ${data.message}`);
      } else {
        console.log(`❌ Failed: ${response.statusText}`);
      }
    }
  } catch (error) {
    console.error('❌ Error testing endpoints:', error);
  }
}

// Run tests
testCurrentSubscription().then(() => {
  testAllSubscriptionEndpoints();
});
