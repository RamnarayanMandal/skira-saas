/**
 * Test script for Organization Management endpoints
 * 
 * This script demonstrates the new member management and organization settings endpoints.
 * Use this to verify the implementation works correctly.
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api/v1';
const TEST_ORG_ID = 'org_123456789';
const TEST_MEMBER_ID = 'member_123456789';

// Mock JWT token for testing (replace with actual token)
const TEST_TOKEN = 'your-jwt-token-here';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Authorization': `Bearer ${TEST_TOKEN}`,
    'Content-Type': 'application/json',
  },
});

async function testMemberManagement() {
  console.log('\n=== Testing Member Management Endpoints ===\n');

  try {
    // Test 1: List members (existing functionality)
    console.log('1. Testing list members...');
    const listResponse = await api.get(`/organizations/${TEST_ORG_ID}/members`);
    console.log('✅ List members:', listResponse.status, listResponse.data.message);

    // Test 2: Invite member (existing functionality)
    console.log('\n2. Testing invite member...');
    const inviteResponse = await api.post(`/organizations/${TEST_ORG_ID}/members/invite`, {
      email: 'newmember@example.com',
      role: 'DEVELOPER',
      message: 'Welcome to our team!',
    });
    console.log('✅ Invite member:', inviteResponse.status, inviteResponse.data.message);

    // Test 3: Update member role (NEW FUNCTIONALITY)
    console.log('\n3. Testing update member role...');
    const updateResponse = await api.patch(`/organizations/${TEST_ORG_ID}/members/${TEST_MEMBER_ID}`, {
      role: 'ADMIN',
    });
    console.log('✅ Update member role:', updateResponse.status, updateResponse.data.message);

    // Test 4: Remove member (NEW FUNCTIONALITY)
    console.log('\n4. Testing remove member...');
    const removeResponse = await api.delete(`/organizations/${TEST_ORG_ID}/members/${TEST_MEMBER_ID}`);
    console.log('✅ Remove member:', removeResponse.status, removeResponse.data.message);

  } catch (error: any) {
    console.error('❌ Member management test failed:', error.response?.data || error.message);
  }
}

async function testOrganizationSettings() {
  console.log('\n=== Testing Organization Settings Endpoints ===\n');

  try {
    // Test 1: Get organization settings (NEW FUNCTIONALITY)
    console.log('1. Testing get organization settings...');
    const getSettingsResponse = await api.get(`/organizations/${TEST_ORG_ID}/settings`);
    console.log('✅ Get settings:', getSettingsResponse.status, getSettingsResponse.data.message);
    console.log('Settings data:', JSON.stringify(getSettingsResponse.data.data, null, 2));

    // Test 2: Update organization settings (NEW FUNCTIONALITY)
    console.log('\n2. Testing update organization settings...');
    const updateSettingsResponse = await api.patch(`/organizations/${TEST_ORG_ID}/settings`, {
      general: {
        allowInvitations: true,
        requireApproval: true,
        defaultRole: 'DEVELOPER',
        sessionTimeout: 12,
      },
      branding: {
        primaryColor: '#ff6b35',
        secondaryColor: '#2c3e50',
        customDomain: 'api.mycompany.com',
      },
      security: {
        enforceSSO: true,
        require2FA: true,
        allowedDomains: ['company.com', 'subsidiary.com'],
      },
      notifications: {
        emailNotifications: true,
        slackWebhook: 'https://hooks.slack.com/services/example',
      },
    });
    console.log('✅ Update settings:', updateSettingsResponse.status, updateSettingsResponse.data.message);

  } catch (error: any) {
    console.error('❌ Organization settings test failed:', error.response?.data || error.message);
  }
}

async function testCompleteWorkflow() {
  console.log('\n=== Testing Complete Organization Management Workflow ===\n');

  try {
    // Step 1: Get current settings
    console.log('1. Getting current organization settings...');
    const currentSettings = await api.get(`/organizations/${TEST_ORG_ID}/settings`);
    console.log('Current settings retrieved successfully');

    // Step 2: Update settings to allow invitations
    console.log('\n2. Updating settings to enable member invitations...');
    await api.patch(`/organizations/${TEST_ORG_ID}/settings`, {
      general: {
        allowInvitations: true,
        requireApproval: false,
        defaultRole: 'MEMBER',
      },
    });
    console.log('Settings updated successfully');

    // Step 3: Invite a new member
    console.log('\n3. Inviting a new member...');
    await api.post(`/organizations/${TEST_ORG_ID}/members/invite`, {
      email: 'workflow-test@example.com',
      role: 'MEMBER',
      message: 'Welcome! Please join our organization.',
    });
    console.log('Member invited successfully');

    // Step 4: List all members
    console.log('\n4. Listing all organization members...');
    const members = await api.get(`/organizations/${TEST_ORG_ID}/members`);
    console.log('Members listed successfully');

    // Step 5: Update member role
    console.log('\n5. Promoting member to developer...');
    await api.patch(`/organizations/${TEST_ORG_ID}/members/${TEST_MEMBER_ID}`, {
      role: 'DEVELOPER',
    });
    console.log('Member role updated successfully');

    console.log('\n✅ Complete workflow test passed!');

  } catch (error: any) {
    console.error('❌ Complete workflow test failed:', error.response?.data || error.message);
  }
}

async function runAllTests() {
  console.log('🚀 Starting Organization Management Endpoint Tests');
  console.log('==================================================');

  await testMemberManagement();
  await testOrganizationSettings();
  await testCompleteWorkflow();

  console.log('\n==================================================');
  console.log('✨ All tests completed!');
  console.log('\nNew endpoints implemented:');
  console.log('- DELETE /organizations/{orgId}/members/{memberId} - Remove member');
  console.log('- PATCH /organizations/{orgId}/members/{memberId} - Update member role');
  console.log('- GET /organizations/{orgId}/settings - Get organization settings');
  console.log('- PATCH /organizations/{orgId}/settings - Update organization settings');
}

// Export for use in other files
export {
  testMemberManagement,
  testOrganizationSettings,
  testCompleteWorkflow,
};

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}
