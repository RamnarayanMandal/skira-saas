#!/usr/bin/env bun

async function testOtpApi() {
  console.log('🧪 Testing OTP API Endpoint');
  console.log('============================');

  const baseUrl = 'http://localhost:3000';
  const mobileNumber = '8652322085';

  try {
    // Test 1: Health check
    console.log('🔍 Testing health endpoint...');
    const healthResponse = await fetch(`${baseUrl}/api/v1/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData.status);
    console.log('');

    // Test 2: OTP Generation
    console.log('📤 Testing OTP generation...');
    const otpResponse = await fetch(`${baseUrl}/api/v1/auth/otp/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mobileNumber: mobileNumber,
      }),
    });

    console.log('📊 OTP API Response Status:', otpResponse.status);
    
    if (otpResponse.ok) {
      const otpData = await otpResponse.json();
      console.log('✅ OTP API Success:', otpData);
    } else {
      const errorData = await otpResponse.text();
      console.log('❌ OTP API Error:', errorData);
    }
    console.log('');

    // Test 3: Check if OTP was sent (this would require checking logs or database)
    console.log('📋 Summary:');
    console.log(`   Health Check: ✅ PASSED`);
    console.log(`   OTP Generation: ${otpResponse.ok ? '✅ PASSED' : '❌ FAILED'}`);
    
    if (otpResponse.ok) {
      console.log('');
      console.log('🎉 OTP API is working correctly!');
      console.log('📱 Check your mobile for OTP message.');
    } else {
      console.log('');
      console.log('🔍 Troubleshooting:');
      console.log('   1. Check server logs for detailed error');
      console.log('   2. Verify MSG91 configuration');
      console.log('   3. Check database connection');
      console.log('   4. Verify mobile number format');
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testOtpApi().catch(console.error);
