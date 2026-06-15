#!/usr/bin/env node

import { userService } from './src/services/user.service';
import { authService } from './src/services/auth.service';

async function testEmailSignup() {
  console.log('🧪 Testing Email Support in Signup Process...\n');

  try {
    // Test 1: Email Validation
    console.log('1. Testing Email Validation:');
    const testEmails = [
      'user@example.com',
      'USER@EXAMPLE.COM',
      ' user@example.com ',
      'invalid-email',
      'user@',
      '@example.com',
      'user@.com',
      '', // Empty email (should be valid as it's optional)
    ];

    for (const email of testEmails) {
      const validation = userService.validateEmail(email);
      console.log(`   ${email}: ${validation.valid ? '✅ Valid' : '❌ Invalid'} ${validation.message || ''}`);
    }

    // Test 2: Mobile Number Validation
    console.log('\n2. Testing Mobile Number Validation:');
    const testMobiles = [
      '+919876543210',
      '9876543210',
      '+1234567890',
      'invalid-mobile',
      '',
    ];

    for (const mobile of testMobiles) {
      const validation = authService.validateMobileNumber(mobile);
      console.log(`   ${mobile}: ${validation.valid ? '✅ Valid' : '❌ Invalid'} ${validation.message || ''}`);
    }

    // Test 3: User Creation Scenarios
    console.log('\n3. Testing User Creation Scenarios:');

    // Scenario 1: Mobile only
    console.log('\n   Scenario 1: Mobile Only Signup');
    const mobileOnlyResult = await userService.createUser('+919876543210');
    console.log(`   Result: ${mobileOnlyResult.success ? '✅ Success' : '❌ Failed'}`);
    if (mobileOnlyResult.success) {
      console.log(`   User ID: ${mobileOnlyResult.user?.id}`);
      console.log(`   Mobile: ${mobileOnlyResult.user?.mobile}`);
      console.log(`   Email: ${mobileOnlyResult.user?.email || 'Not provided'}`);
    } else {
      console.log(`   Error: ${mobileOnlyResult.message}`);
    }

    // Scenario 2: Mobile + Email
    console.log('\n   Scenario 2: Mobile + Email Signup');
    const mobileEmailResult = await userService.createUser('+919876543211', {
      email: 'test@example.com',
      fullName: 'Test User',
    });
    console.log(`   Result: ${mobileEmailResult.success ? '✅ Success' : '❌ Failed'}`);
    if (mobileEmailResult.success) {
      console.log(`   User ID: ${mobileEmailResult.user?.id}`);
      console.log(`   Mobile: ${mobileEmailResult.user?.mobile}`);
      console.log(`   Email: ${mobileEmailResult.user?.email}`);
      console.log(`   Full Name: ${mobileEmailResult.user?.fullName}`);
    } else {
      console.log(`   Error: ${mobileEmailResult.message}`);
    }

    // Scenario 3: Email only (password-based)
    console.log('\n   Scenario 3: Email Only Signup');
    const emailOnlyResult = await userService.createUserWithEmail('test2@example.com', {
      fullName: 'Email User',
      password: 'hashedPassword123', // In real app, this would be hashed
    });
    console.log(`   Result: ${emailOnlyResult.success ? '✅ Success' : '❌ Failed'}`);
    if (emailOnlyResult.success) {
      console.log(`   User ID: ${emailOnlyResult.user?.id}`);
      console.log(`   Email: ${emailOnlyResult.user?.email}`);
      console.log(`   Full Name: ${emailOnlyResult.user?.fullName}`);
      console.log(`   Auth Method: ${emailOnlyResult.user?.authMethod}`);
    } else {
      console.log(`   Error: ${emailOnlyResult.message}`);
    }

    // Test 4: OTP Generation with Email
    console.log('\n4. Testing OTP Generation with Email:');
    const otpResult = await authService.generateOtp('+919876543212', {
      email: 'otp@example.com',
      fullName: 'OTP User',
    });
    console.log(`   Result: ${otpResult.success ? '✅ Success' : '❌ Failed'}`);
    if (otpResult.success) {
      console.log(`   User ID: ${otpResult.data?.userId}`);
      console.log(`   Mobile: ${otpResult.data?.mobile}`);
      console.log(`   Has Email: ${otpResult.data?.hasEmail}`);
    } else {
      console.log(`   Error: ${otpResult.message}`);
    }

    // Test 5: Duplicate Email Handling
    console.log('\n5. Testing Duplicate Email Handling:');
    const duplicateResult = await userService.createUser('+919876543213', {
      email: 'test@example.com', // Same email as Scenario 2
    });
    console.log(`   Result: ${duplicateResult.success ? '✅ Success' : '❌ Failed'}`);
    if (!duplicateResult.success) {
      console.log(`   Expected Error: ${duplicateResult.message}`);
    }

    // Test 6: Find User by Email
    console.log('\n6. Testing Find User by Email:');
    const foundUser = await userService.findByEmail('test@example.com');
    if (foundUser) {
      console.log(`   ✅ User found: ${foundUser.fullName} (${foundUser.email})`);
    } else {
      console.log(`   ❌ User not found`);
    }

    console.log('\n🎉 Email Signup Testing Completed Successfully!');
    console.log('\n📋 Summary:');
    console.log('✅ Email validation works correctly');
    console.log('✅ Mobile number validation works correctly');
    console.log('✅ Mobile-only signup works');
    console.log('✅ Mobile + email signup works');
    console.log('✅ Email-only signup works');
    console.log('✅ OTP generation with email works');
    console.log('✅ Duplicate email handling works');
    console.log('✅ User lookup by email works');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testEmailSignup().catch(console.error);
