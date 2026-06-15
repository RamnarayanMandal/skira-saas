#!/usr/bin/env bun
/**
 * Debug MSG91 Phone Number Issue
 * Test to verify where the +91 validation is failing
 */

import { SmsService } from '../src/services/sms.service';

async function debugMsg91PhoneIssue() {
  console.log('🔍 Debugging MSG91 Phone Number Issue...\n');
  
  const smsService = new SmsService();
  
  // Test the phone number from your screenshot
  const testNumber = '8652322085';
  
  console.log(`Testing phone number: "${testNumber}"`);
  console.log('This should be formatted to +918652322085 before MSG91 API call\n');

  try {
    // Test direct SMS service call
    console.log('📤 Testing SmsService.sendOtp() directly...');
    
    // This should trigger our validation
    const result = await smsService.sendOtp(testNumber, '123456');
    
    console.log('Result:', {
      success: result.success,
      message: result.message,
      data: result.data
    });
    
    if (result.success) {
      console.log('✅ SMS sent successfully with validation');
    } else {
      console.log('❌ SMS failed:', result.message);
    }
    
  } catch (error) {
    console.log('❌ Error occurred:', (error as Error).message);
    
    // Check if it's a validation error (which would be good)
    if ((error as Error).message.includes('Invalid Indian mobile number')) {
      console.log('✅ Validation is working - phone number rejected correctly');
    } else {
      console.log('❌ Unexpected error - validation might not be working');
    }
  }

  // Test with proper +91 format
  console.log('\n📤 Testing with proper +91 format...');
  try {
    const properNumber = '+918652322085';
    const result = await smsService.sendOtp(properNumber, '123456');
    
    console.log('Result with +91:', {
      success: result.success,
      message: result.message
    });
  } catch (error) {
    console.log('Error with +91:', (error as Error).message);
  }

  console.log('\n🔍 Analysis:');
  console.log('If validation is working properly:');
  console.log('• 8652322085 should be converted to +918652322085');
  console.log('• MSG91 API should receive 8652322085 (without +91)');
  console.log('• Your logs should show the formatted number');
}

// Execute debug
debugMsg91PhoneIssue().catch(console.error);
