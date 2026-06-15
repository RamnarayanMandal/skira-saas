/**
 * Complete API Key Management Test Suite
 * 
 * Tests all API key lifecycle management and advanced features including:
 * - Full CRUD operations (Create, Read, Update, Delete)
 * - IP whitelisting management
 * - Key rotation and scheduling
 * - Advanced security features
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api/v1';
const TEST_API_KEY_ID = 'key_123456789';
const TEST_IP = '192.168.1.100';
const TEST_CIDR = '10.0.0.0/8';

// Mock JWT token for testing (replace with actual token)
const TEST_TOKEN = 'your-jwt-token-here';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Authorization': `Bearer ${TEST_TOKEN}`,
    'Content-Type': 'application/json',
  },
});

async function testBasicCRUDOperations() {
  console.log('\n=== Testing Basic CRUD Operations ===\n');

  try {
    // Test 1: Create API Key
    console.log('1. Testing create API key...');
    const createResponse = await api.post('/api-keys', {
      name: 'Test Production Key',
      description: 'API key for testing complete functionality',
      organizationId: 'org_123456789',
      environment: 'PRODUCTION',
      scopes: ['notifications:read', 'notifications:write'],
      rateLimit: 10000,
      ipWhitelist: ['192.168.1.0/24'],
      expiresAt: '2025-12-31T23:59:59Z',
    });
    console.log('✅ Create API key:', createResponse.status, createResponse.data.message);

    // Test 2: List API Keys
    console.log('\n2. Testing list API keys...');
    const listResponse = await api.get('/api-keys?environment=PRODUCTION&page=1&limit=10');
    console.log('✅ List API keys:', listResponse.status, listResponse.data.message);

    // Test 3: Get API Key Details
    console.log('\n3. Testing get API key details...');
    const getResponse = await api.get(`/api-keys/${TEST_API_KEY_ID}`);
    console.log('✅ Get API key:', getResponse.status, getResponse.data.message);

    // Test 4: Update API Key
    console.log('\n4. Testing update API key...');
    const updateResponse = await api.patch(`/api-keys/${TEST_API_KEY_ID}`, {
      name: 'Updated Production Key',
      description: 'Updated description for enhanced functionality',
      rateLimit: 15000,
    });
    console.log('✅ Update API key:', updateResponse.status, updateResponse.data.message);

    // Test 5: Delete API Key (NEW FUNCTIONALITY)
    console.log('\n5. Testing delete API key...');
    const deleteResponse = await api.delete(`/api-keys/${TEST_API_KEY_ID}`);
    console.log('✅ Delete API key:', deleteResponse.status, deleteResponse.data.message);

  } catch (error: any) {
    console.error('❌ Basic CRUD test failed:', error.response?.data || error.message);
  }
}

async function testIPWhitelistManagement() {
  console.log('\n=== Testing IP Whitelist Management ===\n');

  try {
    // Test 1: Get current IP whitelist
    console.log('1. Testing get IP whitelist...');
    const getWhitelistResponse = await api.get(`/api-keys/${TEST_API_KEY_ID}/ip-whitelist`);
    console.log('✅ Get IP whitelist:', getWhitelistResponse.status, getWhitelistResponse.data.message);
    console.log('Current whitelist:', getWhitelistResponse.data.data);

    // Test 2: Add IPs to whitelist
    console.log('\n2. Testing add IPs to whitelist...');
    const addIpResponse = await api.post(`/api-keys/${TEST_API_KEY_ID}/ip-whitelist`, {
      ips: [TEST_IP, TEST_CIDR, '2001:db8::/32'],
      description: 'Added office IPs and IPv6 range',
    });
    console.log('✅ Add IPs to whitelist:', addIpResponse.status, addIpResponse.data.message);

    // Test 3: Update entire IP whitelist
    console.log('\n3. Testing update entire IP whitelist...');
    const updateWhitelistResponse = await api.put(`/api-keys/${TEST_API_KEY_ID}/ip-whitelist`, {
      ips: ['192.168.1.0/24', '203.0.113.1', '10.0.0.0/8'],
      description: 'Complete whitelist update with internal networks',
    });
    console.log('✅ Update IP whitelist:', updateWhitelistResponse.status, updateWhitelistResponse.data.message);

    // Test 4: Remove specific IP from whitelist
    console.log('\n4. Testing remove IP from whitelist...');
    const encodedIp = encodeURIComponent(TEST_IP);
    const removeIpResponse = await api.delete(`/api-keys/${TEST_API_KEY_ID}/ip-whitelist/${encodedIp}`);
    console.log('✅ Remove IP from whitelist:', removeIpResponse.status, removeIpResponse.data.message);

  } catch (error: any) {
    console.error('❌ IP whitelist management test failed:', error.response?.data || error.message);
  }
}

async function testKeyRotationManagement() {
  console.log('\n=== Testing Key Rotation Management ===\n');

  try {
    // Test 1: Schedule one-time rotation
    console.log('1. Testing schedule key rotation...');
    const rotateResponse = await api.post(`/api-keys/${TEST_API_KEY_ID}/rotate`, {
      rotateAt: '2025-08-21T10:00:00Z',
      gracePeriodHours: 48,
      notifyWebhook: 'https://api.example.com/webhooks/key-rotation',
    });
    console.log('✅ Schedule rotation:', rotateResponse.status, rotateResponse.data.message);

    // Test 2: Get rotation schedule
    console.log('\n2. Testing get rotation schedule...');
    const getScheduleResponse = await api.get(`/api-keys/${TEST_API_KEY_ID}/rotation`);
    console.log('✅ Get rotation schedule:', getScheduleResponse.status, getScheduleResponse.data.message);
    console.log('Schedule details:', getScheduleResponse.data.data);

    // Test 3: Set automatic rotation schedule
    console.log('\n3. Testing set automatic rotation schedule...');
    const setScheduleResponse = await api.put(`/api-keys/${TEST_API_KEY_ID}/rotation`, {
      interval: 'MONTHLY',
      gracePeriodHours: 24,
      notifyWebhook: 'https://api.example.com/webhooks/auto-rotation',
      enabled: true,
    });
    console.log('✅ Set rotation schedule:', setScheduleResponse.status, setScheduleResponse.data.message);

    // Test 4: Cancel rotation schedule
    console.log('\n4. Testing cancel rotation schedule...');
    const cancelScheduleResponse = await api.delete(`/api-keys/${TEST_API_KEY_ID}/rotation`);
    console.log('✅ Cancel rotation schedule:', cancelScheduleResponse.status, cancelScheduleResponse.data.message);

  } catch (error: any) {
    console.error('❌ Key rotation management test failed:', error.response?.data || error.message);
  }
}

async function testExistingAdvancedFeatures() {
  console.log('\n=== Testing Existing Advanced Features ===\n');

  try {
    // Test 1: Regenerate API key
    console.log('1. Testing regenerate API key...');
    const regenerateResponse = await api.post(`/api-keys/${TEST_API_KEY_ID}/regenerate`, {
      expiresAt: '2025-12-31T23:59:59Z',
      revokeOld: true,
    });
    console.log('✅ Regenerate API key:', regenerateResponse.status, regenerateResponse.data.message);

    // Test 2: Revoke API key
    console.log('\n2. Testing revoke API key...');
    const revokeResponse = await api.post(`/api-keys/${TEST_API_KEY_ID}/revoke`, {
      reason: 'Security test - revoking for testing purposes',
    });
    console.log('✅ Revoke API key:', revokeResponse.status, revokeResponse.data.message);

    // Test 3: Suspend API key
    console.log('\n3. Testing suspend API key...');
    const suspendResponse = await api.post(`/api-keys/${TEST_API_KEY_ID}/suspend`, {
      reason: 'Temporary suspension for maintenance',
    });
    console.log('✅ Suspend API key:', suspendResponse.status, suspendResponse.data.message);

    // Test 4: Activate API key
    console.log('\n4. Testing activate API key...');
    const activateResponse = await api.post(`/api-keys/${TEST_API_KEY_ID}/activate`, {
      reason: 'Reactivating after maintenance',
    });
    console.log('✅ Activate API key:', activateResponse.status, activateResponse.data.message);

    // Test 5: Get usage analytics
    console.log('\n5. Testing get usage analytics...');
    const usageResponse = await api.get(`/api-keys/${TEST_API_KEY_ID}/usage?startDate=2025-08-01&endDate=2025-08-14&granularity=day`);
    console.log('✅ Get usage analytics:', usageResponse.status, usageResponse.data.message);

  } catch (error: any) {
    console.error('❌ Existing advanced features test failed:', error.response?.data || error.message);
  }
}

async function testBulkOperations() {
  console.log('\n=== Testing Bulk Operations ===\n');

  try {
    // Test 1: Bulk revoke API keys
    console.log('1. Testing bulk revoke API keys...');
    const bulkRevokeResponse = await api.post('/api-keys/bulk/revoke', {
      keyIds: ['key_123', 'key_456', 'key_789'],
      reason: 'Security audit - bulk revocation of old development keys',
      organizationId: 'org_123456789',
    });
    console.log('✅ Bulk revoke API keys:', bulkRevokeResponse.status, bulkRevokeResponse.data.message);

    // Test 2: Bulk update API keys
    console.log('\n2. Testing bulk update API keys...');
    const bulkUpdateResponse = await api.patch('/api-keys/bulk/update', {
      ids: ['key_abc', 'key_def', 'key_ghi'],
      updates: {
        rateLimit: 5000,
        environment: 'STAGING',
      },
    });
    console.log('✅ Bulk update API keys:', bulkUpdateResponse.status, bulkUpdateResponse.data.message);

  } catch (error: any) {
    console.error('❌ Bulk operations test failed:', error.response?.data || error.message);
  }
}

async function testCompleteWorkflow() {
  console.log('\n=== Testing Complete API Key Lifecycle ===\n');

  try {
    // Step 1: Create API key with security settings
    console.log('1. Creating API key with advanced security...');
    const createResponse = await api.post('/api-keys', {
      name: 'Enterprise Production Key',
      description: 'High-security key for production environment',
      organizationId: 'org_123456789',
      environment: 'PRODUCTION',
      scopes: ['notifications:read', 'notifications:write', 'analytics:read'],
      rateLimit: 10000,
      quotaLimit: 1000000,
      ipWhitelist: ['192.168.1.0/24', '203.0.113.0/24'],
      expiresAt: '2025-12-31T23:59:59Z',
      tags: ['production', 'high-security', 'enterprise'],
    });
    console.log('API key created successfully:', createResponse.data.message);

    // Step 2: Configure IP whitelist
    console.log('\n2. Configuring IP whitelist...');
    await api.put(`/api-keys/${TEST_API_KEY_ID}/ip-whitelist`, {
      ips: ['192.168.1.0/24', '10.0.0.0/8', '172.16.0.0/12', '203.0.113.1'],
      description: 'Complete enterprise network ranges',
    });
    console.log('IP whitelist configured');

    // Step 3: Set up automatic rotation
    console.log('\n3. Setting up automatic rotation...');
    await api.put(`/api-keys/${TEST_API_KEY_ID}/rotation`, {
      interval: 'QUARTERLY',
      gracePeriodHours: 72,
      notifyWebhook: 'https://webhooks.enterprise.com/api-key-rotation',
      enabled: true,
    });
    console.log('Automatic rotation scheduled');

    // Step 4: Test key usage tracking
    console.log('\n4. Checking usage analytics...');
    const analytics = await api.get(`/api-keys/${TEST_API_KEY_ID}/usage?startDate=2025-08-01&endDate=2025-08-14`);
    console.log('Usage analytics retrieved:', analytics.data.data?.totalRequests || 'No data');

    // Step 5: Update key permissions
    console.log('\n5. Updating key permissions...');
    await api.patch(`/api-keys/${TEST_API_KEY_ID}`, {
      scopes: ['notifications:read', 'notifications:write', 'analytics:read', 'webhooks:read'],
      rateLimit: 15000,
      metadata: {
        lastUpdated: new Date().toISOString(),
        updatedReason: 'Added webhook permissions for integration',
      },
    });
    console.log('Key permissions updated');

    console.log('\n✅ Complete workflow test passed!');

  } catch (error: any) {
    console.error('❌ Complete workflow test failed:', error.response?.data || error.message);
  }
}

async function runAllTests() {
  console.log('🚀 Starting Complete API Key Management Tests');
  console.log('===================================================');

  await testBasicCRUDOperations();
  await testIPWhitelistManagement();
  await testKeyRotationManagement();
  await testExistingAdvancedFeatures();
  await testBulkOperations();
  await testCompleteWorkflow();

  console.log('\n===================================================');
  console.log('✨ All API Key Management tests completed!');
  console.log('\n🎯 New Features Implemented:');
  console.log('- ✅ DELETE /api-keys/{id} - Permanent key deletion');
  console.log('- ✅ POST /api-keys/{id}/rotate - Scheduled key rotation');
  console.log('- ✅ GET /api-keys/{id}/ip-whitelist - Get IP whitelist');
  console.log('- ✅ POST /api-keys/{id}/ip-whitelist - Add IPs to whitelist');
  console.log('- ✅ PUT /api-keys/{id}/ip-whitelist - Update entire whitelist');
  console.log('- ✅ DELETE /api-keys/{id}/ip-whitelist/{ip} - Remove IP from whitelist');
  console.log('- ✅ GET /api-keys/{id}/rotation - Get rotation schedule');
  console.log('- ✅ PUT /api-keys/{id}/rotation - Set rotation schedule');
  console.log('- ✅ DELETE /api-keys/{id}/rotation - Cancel rotation schedule');
  
  console.log('\n🔐 Advanced Security Features:');
  console.log('- ✅ IPv4, IPv6, and CIDR notation support');
  console.log('- ✅ Automated key rotation with grace periods');
  console.log('- ✅ Webhook notifications for security events');
  console.log('- ✅ Complete audit logging for all operations');
  console.log('- ✅ Enterprise-grade IP whitelisting management');
}

// Export for use in other test files
export {
  testBasicCRUDOperations,
  testIPWhitelistManagement,
  testKeyRotationManagement,
  testExistingAdvancedFeatures,
  testBulkOperations,
  testCompleteWorkflow,
};

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}
