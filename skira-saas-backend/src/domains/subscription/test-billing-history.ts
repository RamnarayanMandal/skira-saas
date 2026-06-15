/**
 * Test script for billing history endpoint
 * Run this to verify the endpoint is working
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000/api/v1';
const TEST_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWV0bW45N2cwMDAzejFqc3drN3phYm8xIiwibW9iaWxlTnVtYmVyIjoiKzkxNjM1MjM5NjMwMSIsInR5cGUiOiJhY2Nlc3MiLCJpYXQiOjE3NTYyODE4NTcsImp0aSI6Ijg0ZDMwZDcxNWNiN2YyODYzY2JjMTNhYTdlODgyMDdhIiwiZXhwIjoxNzU4ODczODU3LCJhdWQiOiJza2lyYS1jbGllbnQiLCJpc3MiOiJza2lyYS1iYWNrZW5kIn0.Wc5CUO8BbQZvmCA2cpS7j3hE8S-AxMj_4Quxrr1JD20';

async function testBillingHistory() {
  try {
    console.log('🧪 Testing billing history endpoint...');

    const response = await fetch(`${BASE_URL}/subscriptions/billing/history`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${TEST_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📊 Response status:', response.status);
    console.log('📊 Response headers:', Object.fromEntries(response.headers.entries()));

    const data = await response.json();
    console.log('📊 Response data:', JSON.stringify(data, null, 2));

    if (response.ok) {
      console.log('✅ Billing history endpoint is working!');
    } else {
      console.log('❌ Billing history endpoint failed');
    }
  } catch (error) {
    console.error('❌ Error testing billing history:', error);
  }
}

async function testWithOrganizationId() {
  try {
    console.log('\n🧪 Testing billing history with organization ID...');

    const response = await fetch(
      `${BASE_URL}/subscriptions/billing/history?organizationId=cmer60nes0003ut90ltzsf5ij`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${TEST_TOKEN}`,
          'Content-Type': 'application/json',
        },
      },
    );

    console.log('📊 Response status:', response.status);
    const data = await response.json();
    console.log('📊 Response data:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ Error testing with organization ID:', error);
  }
}

// Run tests
testBillingHistory().then(() => {
  testWithOrganizationId();
});
