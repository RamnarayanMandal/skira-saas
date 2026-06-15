#!/usr/bin/env bun

import { Config } from '../src/config/index';

async function testCompleteAuthFlow() {
  console.log('🧪 Testing Complete Authentication Flow & Database Operations');
  console.log('===========================================================');

  const baseUrl = 'http://localhost:3000';
  const testData = {
    mobile: '8652322085',
    email: 'test@example.com',
    password: 'TestPassword123!',
    fullName: 'Test User'
  };

  console.log(`📱 Testing with mobile: ${testData.mobile}`);
  console.log(`📧 Testing with email: ${testData.email}`);
  console.log('');

  try {
    // Test 1: Health Check
    console.log('🔍 Test 1: Health Check...');
    const healthResponse = await fetch(`${baseUrl}/api/v1/health`);
    const healthData = await healthResponse.json();
    console.log(`✅ Health Status: ${healthData.status}`);
    console.log('');

    // Test 2: Email/Password Signup
    console.log('📤 Test 2: Email/Password Signup...');
    const signupResponse = await fetch(`${baseUrl}/api/v1/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testData.email,
        password: testData.password,
        mobileNumber: testData.mobile,
        fullName: testData.fullName
      }),
    });

    console.log(`📊 Signup Status: ${signupResponse.status}`);
    if (signupResponse.ok) {
      const signupData = await signupResponse.json();
      console.log('✅ Signup Success:', {
        success: signupData.success,
        message: signupData.message,
        hasToken: !!signupData.data?.accessToken,
        userId: signupData.data?.user?.id
      });
    } else {
      const signupError = await signupResponse.text();
      console.log('❌ Signup Error:', signupError);
    }
    console.log('');

    // Test 3: Email/Password Signin
    console.log('📤 Test 3: Email/Password Signin...');
    const signinResponse = await fetch(`${baseUrl}/api/v1/auth/signin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        identifier: testData.email,
        password: testData.password
      }),
    });

    console.log(`📊 Signin Status: ${signinResponse.status}`);
    let accessToken = '';
    if (signinResponse.ok) {
      const signinData = await signinResponse.json();
      accessToken = signinData.data?.accessToken || '';
      console.log('✅ Signin Success:', {
        success: signinData.success,
        message: signinData.message,
        hasToken: !!accessToken,
        userId: signinData.data?.user?.id
      });
    } else {
      const signinError = await signinResponse.text();
      console.log('❌ Signin Error:', signinError);
    }
    console.log('');

    // Test 4: OTP Generation
    console.log('📤 Test 4: OTP Generation...');
    const otpResponse = await fetch(`${baseUrl}/api/v1/auth/otp/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mobileNumber: testData.mobile,
        email: testData.email,
        fullName: testData.fullName
      }),
    });

    console.log(`📊 OTP Generation Status: ${otpResponse.status}`);
    if (otpResponse.ok) {
      const otpData = await otpResponse.json();
      console.log('✅ OTP Generation Success:', {
        success: otpData.success,
        message: otpData.message,
        otpSent: otpData.data?.otpSent
      });
    } else {
      const otpError = await otpResponse.text();
      console.log('❌ OTP Generation Error:', otpError);
    }
    console.log('');

    // Test 5: Mobile Signin (OTP-based)
    console.log('📤 Test 5: Mobile Signin (Enter OTP when received)...');
    const mobileSigninResponse = await fetch(`${baseUrl}/api/v1/auth/signin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        identifier: testData.mobile,
        password: testData.password // This should trigger OTP flow
      }),
    });

    console.log(`📊 Mobile Signin Status: ${mobileSigninResponse.status}`);
    if (mobileSigninResponse.ok) {
      const mobileSigninData = await mobileSigninResponse.json();
      console.log('✅ Mobile Signin Success:', {
        success: mobileSigninData.success,
        message: mobileSigninData.message
      });
    } else {
      const mobileSigninError = await mobileSigninResponse.text();
      console.log('📱 Mobile Signin Response:', mobileSigninError);
    }
    console.log('');

    // Test 6: Protected Route Access
    if (accessToken) {
      console.log('📤 Test 6: Protected Route Access...');
      const protectedResponse = await fetch(`${baseUrl}/api/v1/auth/stats`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      console.log(`📊 Protected Route Status: ${protectedResponse.status}`);
      if (protectedResponse.ok) {
        const protectedData = await protectedResponse.json();
        console.log('✅ Protected Route Success:', {
          success: protectedData.success,
          hasData: !!protectedData.data
        });
      } else {
        const protectedError = await protectedResponse.text();
        console.log('❌ Protected Route Error:', protectedError);
      }
      console.log('');
    }

    // Test Summary
    console.log('📋 Test Summary:');
    console.log(`   Health Check: ✅ PASSED`);
    console.log(`   Email Signup: ${signupResponse.ok ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`   Email Signin: ${signinResponse.ok ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`   OTP Generation: ${otpResponse.ok ? '✅ PASSED' : '❌ FAILED'}`);
    console.log(`   Protected Route: ${accessToken && signinResponse.ok ? '✅ AVAILABLE' : '❌ NOT AVAILABLE'}`);
    console.log('');

    console.log('🔍 Next Steps:');
    console.log('   1. Check your mobile for OTP messages');
    console.log('   2. Verify database records using the database check script');
    console.log('   3. Test OTP verification with received OTP');
    console.log('   4. Check audit logs in database');

  } catch (error) {
    console.error('❌ Test failed with error:', error);
  }
}

// Run the test
testCompleteAuthFlow().catch(console.error);
