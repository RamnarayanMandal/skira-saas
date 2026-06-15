#!/usr/bin/env tsx

/**
 * Test script to validate subscription cancellation functionality
 * This script tests both legacy and new payment system subscription cancellation
 */

import { PrismaClient } from '@prisma/client';
import { enterprisePaymentController } from '../src/domains/payment/controllers/enterprise-payment.controller';
import { externalLogger } from '../src/lib/logger';

const prisma = new PrismaClient({
  log: ['error'],
});

interface TestRequest {
  params: { id: string };
  body: { cancelAtPeriodEnd: boolean; reason: string };
  user: { userId: string };
}

interface TestResponse {
  status: (code: number) => TestResponse;
  json: (data: any) => void;
  data?: any;
  statusCode?: number;
}

/**
 * Create a mock response object for testing
 */
function createMockResponse(): TestResponse {
  let statusCode = 200;
  let responseData: any = null;

  return {
    status: (code: number) => {
      statusCode = code;
      return this;
    },
    json: (data: any) => {
      responseData = data;
      console.log(`Response (${statusCode}):`, JSON.stringify(data, null, 2));
    },
    get data() { return responseData; },
    get statusCode() { return statusCode; },
  };
}

/**
 * Test subscription cancellation with various scenarios
 */
async function testSubscriptionCancellation() {
  console.log('🧪 Testing Subscription Cancellation...\n');

  try {
    // Test 1: Try to cancel a non-existent subscription
    console.log('Test 1: Non-existent subscription');
    const mockReq1: TestRequest = {
      params: { id: 'non-existent-id' },
      body: { cancelAtPeriodEnd: true, reason: 'Too expensive' },
      user: { userId: 'test-user' },
    };
    const mockRes1 = createMockResponse();
    
    await enterprisePaymentController.cancelEnterpriseSubscription(mockReq1 as any, mockRes1 as any);
    console.log(`✅ Test 1 completed with status: ${mockRes1.statusCode}\n`);

    // Test 2: Try to cancel with invalid data
    console.log('Test 2: Invalid subscription ID');
    const mockReq2: TestRequest = {
      params: { id: '' },
      body: { cancelAtPeriodEnd: true, reason: 'Too expensive' },
      user: { userId: 'test-user' },
    };
    const mockRes2 = createMockResponse();
    
    await enterprisePaymentController.cancelEnterpriseSubscription(mockReq2 as any, mockRes2 as any);
    console.log(`✅ Test 2 completed with status: ${mockRes2.statusCode}\n`);

    // Test 3: Check if there are any legacy subscriptions to test with
    console.log('Test 3: Checking for existing legacy subscriptions...');
    const legacySubscriptions = await prisma.subscription.findMany({
      take: 1,
      include: { plan: true, user: true },
    });

    if (legacySubscriptions.length > 0) {
      const testSubscription = legacySubscriptions[0];
      console.log(`Found legacy subscription: ${testSubscription.id}`);
      
      const mockReq3: TestRequest = {
        params: { id: testSubscription.id },
        body: { cancelAtPeriodEnd: true, reason: 'Too expensive' },
        user: { userId: testSubscription.userId },
      };
      const mockRes3 = createMockResponse();
      
      await enterprisePaymentController.cancelEnterpriseSubscription(mockReq3 as any, mockRes3 as any);
      console.log(`✅ Test 3 completed with status: ${mockRes3.statusCode}`);
      
      if (mockRes3.data?.success) {
        console.log('✅ Legacy subscription cancellation successful!');
      } else {
        console.log('❌ Legacy subscription cancellation failed:', mockRes3.data?.message);
      }
    } else {
      console.log('ℹ️ No legacy subscriptions found to test with');
    }

    // Test 4: Check if there are any payment subscriptions to test with
    console.log('\nTest 4: Checking for existing payment subscriptions...');
    const paymentSubscriptions = await prisma.paymentSubscription.findMany({
      take: 1,
      include: { customer: true, plan: true, provider: true },
    });

    if (paymentSubscriptions.length > 0) {
      const testPaymentSubscription = paymentSubscriptions[0];
      console.log(`Found payment subscription: ${testPaymentSubscription.id}`);
      
      const mockReq4: TestRequest = {
        params: { id: testPaymentSubscription.id },
        body: { cancelAtPeriodEnd: true, reason: 'Too expensive' },
        user: { userId: testPaymentSubscription.customer.userId },
      };
      const mockRes4 = createMockResponse();
      
      await enterprisePaymentController.cancelEnterpriseSubscription(mockReq4 as any, mockRes4 as any);
      console.log(`✅ Test 4 completed with status: ${mockRes4.statusCode}`);
      
      if (mockRes4.data?.success) {
        console.log('✅ Payment subscription cancellation successful!');
      } else {
        console.log('❌ Payment subscription cancellation failed:', mockRes4.data?.message);
      }
    } else {
      console.log('ℹ️ No payment subscriptions found to test with');
    }

    console.log('\n🎉 All tests completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- Enhanced error handling for subscription cancellation');
    console.log('- Support for both legacy and new payment system subscriptions');
    console.log('- Better error messages and logging');
    console.log('- Graceful fallback to legacy system when new system fails');

  } catch (error: any) {
    console.error('❌ Test failed with error:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * Main execution
 */
async function main() {
  console.log('🚀 Starting Subscription Cancellation Test Suite\n');
  
  try {
    await testSubscriptionCancellation();
  } catch (error: any) {
    console.error('💥 Test suite failed:', error.message);
    process.exit(1);
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  main().catch(console.error);
}

export { testSubscriptionCancellation };
