#!/usr/bin/env bun

import { prisma } from '../src/lib/prisma';

async function updateMsg91Template() {
  console.log('🔄 Updating MSG91 Template Configuration');
  console.log('========================================');

  try {
    // Update the OTP verification template to use the correct template ID
    const updatedTemplate = await prisma.notificationTemplate.updateMany({
      where: {
        name: 'otp_verification',
        type: 'SMS',
      },
      data: {
        content: 'Your Skira verification code is {{OTP}}. Valid for {{EXPIRY}} minutes. Do not share with anyone. #{{OTP}}',
        externalId: '66fbafe9d6fc055a25456d42', // Your actual MSG91 template ID
        metadata: {
          provider: 'MSG91',
          templateId: '66fbafe9d6fc055a25456d42',
          senderId: 'MSGIND',
          variables: {
            var1: 'OTP',
            var2: 'EXPIRY'
          }
        }
      } as any
    });

    console.log('✅ Updated OTP verification template');
    console.log('   New External ID: 66fbafe9d6fc055a25456d42');
    console.log('   New Content: Your Skira verification code is {{OTP}}. Valid for {{EXPIRY}} minutes. Do not share with anyone. #{{OTP}}');
    console.log('   Sender ID: MSGIND');
    console.log('');

    // Also update password reset template if it exists
    const passwordResetTemplate = await prisma.notificationTemplate.updateMany({
      where: {
        name: 'password_reset_otp',
        type: 'SMS',
      },
      data: {
        content: 'Your Skira password reset code is {{OTP}}. Valid for {{EXPIRY}} minutes. If you didn\'t request this, ignore this message.',
        externalId: '66fbafe9d6fc055a25456d42', // Using same template ID
        metadata: {
          provider: 'MSG91',
          templateId: '66fbafe9d6fc055a25456d42',
          senderId: 'MSGIND',
          variables: {
            var1: 'OTP',
            var2: 'EXPIRY'
          }
        }
      } as any
    });

    console.log('✅ Updated password reset OTP template');
    console.log('   Using same MSG91 template ID: 66fbafe9d6fc055a25456d42');
    console.log('');

    // Verify the update
    const otpTemplate = await prisma.notificationTemplate.findFirst({
      where: {
        name: 'otp_verification',
        type: 'SMS',
        isActive: true,
      },
    });

    if (otpTemplate) {
      console.log('📋 Verification - Updated Template:');
      console.log(`   Name: ${otpTemplate.name}`);
      console.log(`   Content: ${otpTemplate.content}`);
      console.log(`   External ID: ${(otpTemplate as any).externalId}`);
      console.log(`   Variables: ${Array.isArray(otpTemplate.variables) ? otpTemplate.variables.join(', ') : 'None'}`);
      console.log(`   Active: ${otpTemplate.isActive ? 'Yes' : 'No'}`);
    }

    console.log('');
    console.log('🎉 Template update completed!');
    console.log('📱 Now test OTP generation again to verify SMS delivery.');

  } catch (error) {
    console.error('❌ Error updating template:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the update
updateMsg91Template().catch(console.error);
