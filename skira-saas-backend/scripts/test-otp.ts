#!/usr/bin/env bun

import { SmsService } from '../src/domains/notification/services/sms.service';
import { Config } from '../src/config/index';
import { logger } from '../src/lib/logger';

async function testOtpSending() {
  console.log('🧪 Testing OTP SMS Functionality');
  console.log('================================');

  // Test mobile number
  const testMobile = '8652322085';
  
  console.log(`📱 Testing with mobile number: ${testMobile}`);
  console.log('');

  // Check MSG91 configuration
  console.log('🔧 MSG91 Configuration Check:');
  console.log(`   Auth Key: ${Config.MSG91_AUTH_KEY ? '✅ Set' : '❌ Not set'}`);
  console.log(`   Template ID: ${Config.MSG91_TEMPLATE_ID ? '✅ Set' : '❌ Not set'}`);
  console.log(`   Sender ID: ${Config.MSG91_SENDER_ID}`);
  console.log(`   Base URL: ${Config.MSG91_BASE_URL}`);
  console.log('');

  // Check OTP configuration
  console.log('🔧 OTP Configuration Check:');
  console.log(`   OTP Length: ${Config.OTP_LENGTH}`);
  console.log(`   OTP Expiry: ${Config.OTP_EXPIRY_MINUTES} minutes`);
  console.log(`   OTP Max Attempts: ${Config.OTP_MAX_ATTEMPTS}`);
  console.log('');

  // Initialize SMS service
  const smsService = new SmsService();

  try {
    // Test 1: Generate a test OTP
    const testOtp = Math.random().toString().slice(2, 2 + Config.OTP_LENGTH);
    console.log(`🔐 Generated test OTP: ${testOtp}`);
    console.log('');

    // Test 2: Send OTP via SMS
    console.log('📤 Sending OTP via SMS...');
    const otpResult = await smsService.sendOtp(testMobile, testOtp);
    
    console.log('📊 OTP Send Result:');
    console.log(`   Success: ${otpResult.success ? '✅' : '❌'}`);
    console.log(`   Message: ${otpResult.message}`);
    if (otpResult.data) {
      console.log(`   Response Data:`, JSON.stringify(otpResult.data, null, 2));
    }
    console.log('');

    // Test 3: Test template-based SMS
    console.log('📤 Testing template-based SMS...');
    const templateResult = await smsService.sendSmsWithTemplate({
      templateName: 'otp_verification',
      mobileNumber: testMobile,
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

    // Test 4: Test custom message
    console.log('📤 Testing custom message...');
    const customResult = await smsService.sendCustomMessage(
      testMobile,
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

    if (!otpResult.success || !templateResult.success || !customResult.success) {
      console.log('');
      console.log('🔍 Troubleshooting Tips:');
      console.log('   1. Check MSG91_AUTH_KEY in environment variables');
      console.log('   2. Verify MSG91_TEMPLATE_ID is correct');
      console.log('   3. Ensure MSG91 account has sufficient balance');
      console.log('   4. Check if the mobile number is valid for testing');
      console.log('   5. Verify MSG91 sender ID is approved');
    }

  } catch (error) {
    console.error('❌ Test failed with error:', error);
  }
}

// Run the test
testOtpSending().catch(console.error);
