#!/usr/bin/env bun

import { Config } from '../src/config/index';

async function testMsg91Direct() {
  console.log('🧪 Testing MSG91 API Directly');
  console.log('==============================');

  const mobileNumber = '+918652322085';
  const testOtp = '987634';
  const templateId = '66fbafe9d6fc055a25456d42'; // Your actual MSG91 template ID

  console.log(`📱 Testing with mobile: ${mobileNumber}`);
  console.log(`🔐 Test OTP: ${testOtp}`);
  console.log(`🆔 Template ID: ${templateId}`);
  console.log('');

  // Check configuration
//   console.log('🔧 MSG91 Configuration:');
//   console.log(`   Auth Key: ${'430354AoRdh161z66e572b3P1'? '✅ Set' : '❌ Not set'}`);
//   console.log(`   Base URL: ${Config.MSG91_BASE_URL}`);
//   console.log('');

//   if (!Config.MSG91_AUTH_KEY) {
//     console.log('❌ MSG91 Auth Key not configured. Cannot test.');
//     return;
//   }

  try {
    // Test 1: Direct MSG91 API call with template
    console.log('📤 Testing MSG91 Template API...');
    
    const payload = {
      template_id: templateId,
      short_url: 0,
      recipients: [
               {
           mobiles: mobileNumber,
           var1: testOtp, // OTP
        },
       ],
    };

    // console.log('📤 Payload:', JSON.stringify(payload, null, 2));
    console.log('');

         const response = await fetch(`https://api.msg91.com/api/v5/flow/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authkey': '430354AoRdh161z66e572b3P1',
      },
      body: JSON.stringify(payload),
    });

    console.log('📊 Response Status:', response.status);
    console.log('📊 Response Headers:', Object.fromEntries(response.headers.entries()));
    
    const result = await response.json();
    console.log('📊 Response Body:', JSON.stringify(result, null, 2));
    console.log('');

    if (response.ok && (result?.type === 'success' || result?.message)) {
      console.log('✅ MSG91 API call successful!');
      console.log('📱 Check your mobile for the test OTP message.');
    } else {
      console.log('❌ MSG91 API call failed');
      console.log('🔍 Error details:', result);
    }

    // Test 2: Check MSG91 account balance (if API supports it)
    console.log('');
    console.log('💰 Checking MSG91 account balance...');
    
    try {
      const balanceResponse = await fetch(`${Config.MSG91_BASE_URL}/balance.php?authkey=${Config.MSG91_AUTH_KEY}&type=4`);
      const balanceResult = await balanceResponse.text();
      console.log('💰 Balance Response:', balanceResult);
    } catch (balanceError) {
      console.log('⚠️ Could not check balance:', balanceError);
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testMsg91Direct().catch(console.error);
