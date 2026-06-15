#!/usr/bin/env bun

import { prisma } from '../src/lib/prisma';
import { Config } from '../src/config/index';

async function checkOtpStatus() {
  console.log('🔍 Checking OTP Status and Configuration');
  console.log('========================================');

  const mobileNumber = '+918652322085';

  try {
    // Check 1: Database OTP records
    console.log('📊 Checking OTP records in database...');
    const otpRecords = await prisma.otp.findMany({
      where: {
        identifier: mobileNumber,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 5,
    });

    console.log(`📋 Found ${otpRecords.length} OTP records for ${mobileNumber}`);
    otpRecords.forEach((record, index) => {
      const isExpired = new Date() > record.expiresAt;
      const status = isExpired ? '❌ EXPIRED' : '✅ ACTIVE';
      console.log(`   ${index + 1}. OTP: ${record.code} | Status: ${status} | Created: ${record.createdAt.toISOString()} | Expires: ${record.expiresAt.toISOString()}`);
    });
    console.log('');

    // Check 2: Template configuration
    console.log('📝 Checking SMS template configuration...');
    const otpTemplate = await prisma.notificationTemplate.findFirst({
      where: {
        name: 'otp_verification',
        type: 'SMS',
        isActive: true,
      },
    });

    if (otpTemplate) {
      console.log('✅ OTP template found:');
      console.log(`   Name: ${otpTemplate.name}`);
      console.log(`   Content: ${otpTemplate.content}`);
      console.log(`   External ID: ${(otpTemplate as any).externalId || 'Not set'}`);
      console.log(`   Variables: ${Array.isArray(otpTemplate.variables) ? otpTemplate.variables.join(', ') : 'None'}`);
      console.log(`   Active: ${otpTemplate.isActive ? 'Yes' : 'No'}`);
    } else {
      console.log('❌ OTP template not found');
    }
    console.log('');

    // Check 3: MSG91 Configuration
    console.log('🔧 MSG91 Configuration:');
    console.log(`   Auth Key: ${Config.MSG91_AUTH_KEY ? '✅ Set' : '❌ Not set'}`);
    console.log(`   Template ID: ${Config.MSG91_TEMPLATE_ID ? '✅ Set' : '❌ Not set'}`);
    console.log(`   Sender ID: ${Config.MSG91_SENDER_ID}`);
    console.log(`   Base URL: ${Config.MSG91_BASE_URL}`);
    console.log('');

    // Check 4: Recent SMS logs (if available)
    console.log('📱 Checking recent SMS activity...');
    const recentOtps = await prisma.otp.findMany({
      where: {
        identifier: mobileNumber,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log(`📊 OTPs generated in last 24 hours: ${recentOtps.length}`);
    if (recentOtps.length > 0) {
      const latestOtp = recentOtps[0];
      const timeSinceLastOtp = Date.now() - latestOtp.createdAt.getTime();
      const minutesAgo = Math.floor(timeSinceLastOtp / (1000 * 60));
      console.log(`   Latest OTP: ${minutesAgo} minutes ago`);
    }
    console.log('');

    // Summary
    console.log('📋 Summary:');
    console.log(`   Database OTPs: ${otpRecords.length > 0 ? '✅ Found' : '❌ None'}`);
    console.log(`   Template Config: ${otpTemplate ? '✅ Active' : '❌ Missing'}`);
    console.log(`   MSG91 Config: ${Config.MSG91_AUTH_KEY ? '✅ Configured' : '❌ Not configured'}`);
    console.log(`   Recent Activity: ${recentOtps.length > 0 ? '✅ Active' : '❌ None'}`);

    if (otpRecords.length > 0 && otpTemplate && Config.MSG91_AUTH_KEY) {
      console.log('');
      console.log('🎉 OTP system appears to be working correctly!');
      console.log('📱 If you\'re not receiving SMS, check:');
      console.log('   1. MSG91 account balance');
      console.log('   2. Sender ID approval status');
      console.log('   3. Mobile number format and validity');
      console.log('   4. MSG91 template approval status');
    } else {
      console.log('');
      console.log('⚠️ Some configuration issues detected:');
      if (!otpTemplate) console.log('   - OTP template not found in database');
      if (!Config.MSG91_AUTH_KEY) console.log('   - MSG91 auth key not configured');
      if (otpRecords.length === 0) console.log('   - No OTP records found in database');
    }

  } catch (error) {
    console.error('❌ Error checking OTP status:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the check
checkOtpStatus().catch(console.error);
