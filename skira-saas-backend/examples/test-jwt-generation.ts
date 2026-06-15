#!/usr/bin/env bun
/**
 * Quick JWT Generation Test
 * Test JWT generation to ensure no more duplicate property errors
 */

import { generateTokens } from '../src/utils/jwt';

async function testJWTGeneration() {
  console.log('🧪 Testing JWT Generation...\n');
  
  try {
    console.log('📝 Generating tokens for test user...');
    
    const testUserId = 'test-user-123';
    const testMobile = '+918652322085';
    
    const tokens = generateTokens(testUserId, testMobile);
    
    console.log('✅ JWT Generation Success!');
    console.log('🔑 Access Token Generated:', !!tokens.accessToken);
    console.log('🔄 Refresh Token Generated:', !!tokens.refreshToken);
    console.log('📏 Access Token Length:', tokens.accessToken.length);
    console.log('📏 Refresh Token Length:', tokens.refreshToken.length);
    
    console.log('\n✅ JWT generation is working properly - no duplicate property errors!');
    
  } catch (error) {
    console.log('❌ JWT Generation Failed:', (error as Error).message);
    console.log('🔍 Error Details:', error);
  }
}

// Execute test
testJWTGeneration().catch(console.error);
