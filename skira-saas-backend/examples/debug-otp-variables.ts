#!/usr/bin/env bun
/**
 * Debug OTP Variable Replacement Issue
 * Test to verify OTP template variable replacement is working
 */

import { SMSTemplateService } from '../src/services/sms-template.service';
import { PrismaClient } from '@prisma/client';

async function debugOTPVariableReplacement() {
  console.log('🔍 Debugging OTP Variable Replacement...\n');
  
  const smsService = new SMSTemplateService();
  const prisma = new PrismaClient();
  
  try {
    // First, check if OTP Login Template exists in database
    console.log('📋 Checking for OTP Login Template in database...');
    const otpTemplate = await prisma.notificationTemplate.findFirst({
      where: {
        name: 'OTP Login Template',
        type: 'SMS',
        isActive: true
      }
    });
    
    if (otpTemplate) {
      console.log('✅ Found OTP Login Template:', {
        id: otpTemplate.id,
        name: otpTemplate.name,
        content: otpTemplate.content,
        isActive: otpTemplate.isActive
      });
      
      // Check if template content contains ##var1##
      if (otpTemplate.content.includes('##var1##')) {
        console.log('✅ Template contains ##var1## placeholder');
      } else {
        console.log('❌ Template does NOT contain ##var1## placeholder');
        console.log('   Template content:', otpTemplate.content);
        console.log('   Looking for other variable patterns...');
        
        // Check for other common patterns
        const patterns = ['{{var1}}', '{var1}', '[var1]', '%var1%', '$var1$'];
        patterns.forEach(pattern => {
          if (otpTemplate.content.includes(pattern)) {
            console.log(`   Found pattern: ${pattern}`);
          }
        });
      }
    } else {
      console.log('❌ OTP Login Template NOT found in database');
      console.log('   Available SMS templates:');
      
      const allSmsTemplates = await prisma.notificationTemplate.findMany({
        where: {
          type: 'SMS',
          isActive: true
        },
        select: {
          id: true,
          name: true,
          content: true
        }
      });
      
      allSmsTemplates.forEach(template => {
        console.log(`   - ${template.name}: "${template.content}"`);
      });
    }
    
    // Test the OTP sending process
    console.log('\n📤 Testing OTP sending process...');
    const testNumber = '8652322085';
    const testOTP = '123456';
    
    console.log(`Sending OTP "${testOTP}" to ${testNumber}...`);
    
    const result = await smsService.sendOTPMessage(testNumber, testOTP);
    
    console.log('OTP Send Result:', {
      success: result.success,
      message: result.message,
      formattedMobile: result.formattedMobile
    });
    
    if (!result.success) {
      console.log('❌ OTP sending failed:', result.message);
    } else {
      console.log('✅ OTP sent - check if variables were replaced properly');
    }
    
  } catch (error) {
    console.error('❌ Error during debugging:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Execute debug
debugOTPVariableReplacement().catch(console.error);
