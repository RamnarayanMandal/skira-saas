#!/usr/bin/env bun
/**
 * Test OTP Rate Limiting - Development Mode
 * Verify that rate limiting is disabled for faster testing
 */

async function testOTPRateLimiting() {
  console.log('🧪 Testing OTP Rate Limiting in Development Mode...\n');
  
  const testNumber = '+918652322085';
  const baseURL = 'http://localhost:3000/api/v1/auth/otp';
  
  console.log('📞 Testing rapid OTP generation requests...');
  
  try {
    // Test multiple rapid OTP generation requests
    const generatePromises = [];
    for (let i = 0; i < 3; i++) {
      generatePromises.push(
        fetch(`${baseURL}/generate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            mobileNumber: testNumber,
            fullName: 'Test User'
          })
        })
      );
    }
    
    const generateResults = await Promise.all(generatePromises);
    
    let successCount = 0;
    let rateLimitCount = 0;
    
    for (let i = 0; i < generateResults.length; i++) {
      const result = generateResults[i];
      console.log(`Request ${i + 1}: Status ${result.status}`);
      
      if (result.status === 200) successCount++;
      if (result.status === 429) rateLimitCount++;
    }
    
    console.log(`\n📊 Results:`);
    console.log(`✅ Successful requests: ${successCount}`);
    console.log(`❌ Rate limited requests: ${rateLimitCount}`);
    
    if (rateLimitCount === 0) {
      console.log('🎉 SUCCESS: Rate limiting is disabled for development!');
    } else {
      console.log('⚠️  WARNING: Rate limiting is still active.');
    }
    
  } catch (error) {
    console.log('❌ Error testing rate limiting:', (error as Error).message);
  }
}

// Execute test
testOTPRateLimiting().catch(console.error);
