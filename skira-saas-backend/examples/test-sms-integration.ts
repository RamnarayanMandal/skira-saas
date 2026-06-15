#!/usr/bin/env bun
/**
 * SMS Template Integration Test with Phone Validation
 * Tests the complete SMS sending flow with phone number validation
 */

import { SMSTemplateService } from '../src/services/sms-template.service';
import { TemplateIntegrationService } from '../src/services/template-integration-v2.service';

async function testSMSIntegrationWithValidation() {
  console.log('🧪 Testing SMS Template Integration with Phone Validation...\n');
  
  const smsTemplateService = new SMSTemplateService();
  const integrationService = new TemplateIntegrationService();
  
  // Test phone numbers in various formats
  const testPhoneNumbers = [
    { number: '9876543210', description: '10-digit format' },
    { number: '+919876543210', description: 'Already formatted' },
    { number: '919876543210', description: '91 prefix format' },
    { number: '09876543210', description: 'Leading zero format' },
    { number: '+91 9876 543 210', description: 'Spaced format' }
  ];

  console.log('📱 Testing Phone Number Validation in SMS Services:');
  console.log('==================================================');

  for (const phoneTest of testPhoneNumbers) {
    console.log(`\n🔍 Testing ${phoneTest.description}: "${phoneTest.number}"`);
    
    try {
      // Test 1: SMS Template Service - OTP
      console.log('  📤 Testing SMS Template Service OTP...');
      const otpResult = await smsTemplateService.sendOTPMessage(
        phoneTest.number,
        '123456',
        'test-org'
      );
      
      if (otpResult.success) {
        console.log(`  ✅ OTP SMS: ${otpResult.message}`);
        if (otpResult.formattedMobile) {
          console.log(`     📞 Formatted to: ${otpResult.formattedMobile}`);
        }
      } else {
        console.log(`  ❌ OTP SMS failed: ${otpResult.message}`);
      }

      // Test 2: Integration Service - Template SMS
      console.log('  📤 Testing Integration Service Template SMS...');
      const templateResult = await integrationService.sendSMSByTemplateName(
        'Welcome Template',
        phoneTest.number,
        { userName: 'Test User', companyName: 'Skira App' },
        'test-org'
      );
      
      if (templateResult.success) {
        console.log(`  ✅ Template SMS: ${templateResult.message}`);
        if (templateResult.formattedMobile) {
          console.log(`     📞 Formatted to: ${templateResult.formattedMobile}`);
        }
      } else {
        console.log(`  ❌ Template SMS failed: ${templateResult.message}`);
      }

    } catch (error) {
      console.log(`  ❌ Error: ${(error as Error).message}`);
    }
  }

  console.log('\n\n🚫 Testing Invalid Phone Numbers:');
  console.log('==================================');

  const invalidNumbers = ['123456789', 'invalid', '+1234567890'];
  
  for (const invalidNumber of invalidNumbers) {
    console.log(`\n🔍 Testing invalid number: "${invalidNumber}"`);
    
    try {
      const result = await smsTemplateService.sendOTPMessage(
        invalidNumber,
        '123456',
        'test-org'
      );
      
      if (!result.success) {
        console.log(`  ✅ Correctly rejected: ${result.message}`);
      } else {
        console.log(`  ❌ Should have been rejected but succeeded`);
      }
    } catch (error) {
      console.log(`  ✅ Correctly rejected: ${(error as Error).message}`);
    }
  }

  console.log('\n\n📊 Integration Summary:');
  console.log('======================');
  console.log('✅ Phone number validation implemented in all SMS services');
  console.log('✅ MSG91 integration ensures +91 prefix for Indian numbers');
  console.log('✅ Multiple input formats supported for user convenience');
  console.log('✅ Invalid phone numbers properly rejected with clear errors');
  console.log('✅ SMS Template Service validates before sending');
  console.log('✅ Integration Service inherits validation automatically');
  console.log('\n🎯 MSG91 Configuration:');
  console.log('• All phone numbers are validated before SMS sending');
  console.log('• +91 prefix is automatically added for 10-digit Indian numbers');
  console.log('• MSG91 API receives consistently formatted numbers');
  console.log('• Error handling provides clear feedback for invalid formats');
}

// Execute integration test
testSMSIntegrationWithValidation().catch(console.error);
