#!/usr/bin/env bun

import { SmsService } from '../src/domains/notification/services/sms.service';
import { Config } from '../src/config/index';

async function testSmsService() {
  console.log('🧪 Testing SMS Service with Updated Template');
  console.log('============================================');

  const mobileNumber = '8652322085';
  const testOtp = '123456';

  console.log(`📱 Testing with mobile: ${mobileNumber}`);
  console.log(`🔐 Test OTP: ${testOtp}`);
  console.log('');

  // Check configuration
  console.log('🔧 Configuration Check:');
  console.log(`   MSG91 Auth Key: ${Config.MSG91_AUTH_KEY ? '✅ Set' : '❌ Not set'}`);
  console.log(`   MSG91 Template ID: ${Config.MSG91_TEMPLATE_ID || 'Not set'}`);
  console.log(`   MSG91 Sender ID: ${Config.MSG91_SENDER_ID}`);
  console.log(`   MSG91 Base URL: ${Config.MSG91_BASE_URL}`);
  console.log('');

  // Initialize SMS service
  const smsService = new SmsService();

  try {
    // Test 1: Send OTP via SMS service
    console.log('📤 Test 1: Sending OTP via SMS service...');
    const otpResult = await smsService.sendOtp(mobileNumber, testOtp);
    
    console.log('📊 OTP Send Result:');
    console.log(`   Success: ${otpResult.success ? '✅' : '❌'}`);
    console.log(`   Message: ${otpResult.message}`);
    if (otpResult.data) {
      console.log(`   Response Data:`, JSON.stringify(otpResult.data, null, 2));
    }
    console.log('');

    // Test 2: Send template-based SMS
    console.log('📤 Test 2: Sending template-based SMS...');
    const templateResult = await smsService.sendSmsWithTemplate({
      templateName: 'otp_verification',
      mobileNumber: mobileNumber,
      variables: {
        OTP: testOtp,
        EXPIRY: Config.OTP_EXPIRY_MINUTES,
      },
    });

    console.log('📊 Template SMS Result:');
    console.log(`   Success: ${templateResult.success ? '✅' : '❌'}`);
    console.log(`   Message: ${templateResult.message}`);
    if (templateResult.data) {
      console.log(`   Response Data:`, JSON.stringify(templateResult.data, null, 2));
    }
    console.log('');

    // Test 3: Test custom message
    console.log('📤 Test 3: Sending custom message...');
    const customResult = await smsService.sendCustomMessage(
      mobileNumber,
      `Test message from Skira - ${new Date().toISOString()}`
    );

    console.log('📊 Custom SMS Result:');
    console.log(`   Success: ${customResult.success ? '✅' : '❌'}`);
    console.log(`   Message: ${customResult.message}`);
    if (customResult.data) {
      console.log(`   Response Data:`, JSON.stringify(customResult.data, null, 2));
    }
    console.log('');

    // Summary
    console.log('📋 Test Summary:');
    console.log(`   OTP SMS: ${otpResult.success ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`   Template SMS: ${templateResult.success ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`   Custom SMS: ${customResult.success ? '✅ PASSED' : '❌ FAILED'}`);

    if (otpResult.success && templateResult.success) {
      console.log('');
      console.log('🎉 SMS Service is working correctly!');
      console.log('📱 Check your mobile for OTP messages.');
      console.log('');
      console.log('🔍 If you\'re still not receiving SMS:');
      console.log('   1. Check MSG91 dashboard for delivery reports');
      console.log('   2. Verify template ID 66fbafe9d6fc055a25456d42 is approved');
      console.log('   3. Check MSG91 account balance');
      console.log('   4. Verify sender ID MSGIND is approved');
      console.log('   5. Try from a different mobile number');
    } else {
      console.log('');
      console.log('❌ Some tests failed. Check the error messages above.');
    }

  } catch (error) {
    console.error('❌ Test failed with error:', error);
  }
}

// Run the test
testSmsService().catch(console.error);
