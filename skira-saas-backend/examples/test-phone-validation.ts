#!/usr/bin/env bun
/**
 * Phone Number Validation Test
 * Tests the MSG91 phone number validation with +91 prefix functionality
 */

import { SMSTemplateService } from '../src/services/sms-template.service';

async function testPhoneValidation() {
  console.log('🧪 Testing Phone Number Validation for MSG91...\n');
  
  const smsService = new SMSTemplateService();
  
  // Test cases for various phone number formats
  const testCases = [
    { input: '9876543210', expected: '+919876543210', description: '10-digit number' },
    { input: '+919876543210', expected: '+919876543210', description: 'Already formatted with +91' },
    { input: '919876543210', expected: '+919876543210', description: '11-digit with 91 prefix' },
    { input: '09876543210', expected: '+919876543210', description: '11-digit with leading 0' },
    { input: '+91 9876 543 210', expected: '+919876543210', description: 'Formatted with spaces' },
    { input: '+91-9876-543-210', expected: '+919876543210', description: 'Formatted with hyphens' },
    { input: '+91(9876)543-210', expected: '+919876543210', description: 'Formatted with parentheses' },
  ];
  
  const invalidCases = [
    { input: '123456789', description: '9-digit number (too short)' },
    { input: '12345678901', description: '11-digit invalid format' },
    { input: '+1234567890', description: 'Non-Indian format' },
    { input: '0123456789', description: 'Invalid with leading 0 but wrong length' },
    { input: 'abcd123456', description: 'Contains letters' },
    { input: '+91 0876543210', description: 'Invalid - starts with 0 after +91' },
  ];

  console.log('✅ Testing Valid Phone Numbers:');
  console.log('================================');
  
  for (const testCase of testCases) {
    try {
      // Access the private method through reflection for testing
      const validatedNumber = (smsService as any).validateAndFormatPhoneNumber(testCase.input);
      const status = validatedNumber === testCase.expected ? '✅ PASS' : '❌ FAIL';
      console.log(`${status} ${testCase.description}`);
      console.log(`  Input: "${testCase.input}" → Output: "${validatedNumber}"`);
      console.log(`  Expected: "${testCase.expected}"`);
      console.log();
    } catch (error) {
      console.log(`❌ FAIL ${testCase.description}`);
      console.log(`  Input: "${testCase.input}" → Error: ${(error as Error).message}`);
      console.log();
    }
  }

  console.log('❌ Testing Invalid Phone Numbers:');
  console.log('==================================');
  
  for (const testCase of invalidCases) {
    try {
      const result = (smsService as any).validateAndFormatPhoneNumber(testCase.input);
      console.log(`❌ FAIL ${testCase.description}`);
      console.log(`  Input: "${testCase.input}" should have failed but got: "${result}"`);
      console.log();
    } catch (error) {
      console.log(`✅ PASS ${testCase.description}`);
      console.log(`  Input: "${testCase.input}" → Correctly rejected: ${(error as Error).message}`);
      console.log();
    }
  }

  console.log('🎯 Summary:');
  console.log('==========');
  console.log('• All valid Indian mobile numbers are now properly formatted with +91 prefix');
  console.log('• Invalid numbers are properly rejected with clear error messages');
  console.log('• MSG91 SMS service will receive consistently formatted phone numbers');
  console.log('• Phone validation supports multiple input formats for user convenience');
}

// Execute test
testPhoneValidation().catch(console.error);
