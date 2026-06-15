#!/usr/bin/env bun

import { prisma } from '../src/lib/prisma';

async function checkDatabaseOperations() {
  console.log('🔍 Checking Database Operations & Audit Data');
  console.log('=============================================');

  const mobileNumber = '+918652322085';
  const email = 'test@example.com';

  try {
    // Check 1: User Records
    console.log('📊 Checking User Records...');
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { mobile: mobileNumber },
          { email: email }
        ]
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    console.log(`📋 Found ${users.length} user records:`);
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. ID: ${user.id}`);
      console.log(`      Email: ${user.email || 'Not set'}`);
      console.log(`      Mobile: ${user.mobile || 'Not set'}`);
      console.log(`      Full Name: ${user.fullName || 'Not set'}`);
      console.log(`      Auth Method: ${user.authMethod}`);
      console.log(`      Active: ${user.isActive ? 'Yes' : 'No'}`);
      console.log(`      Role: ${user.role}`);
      console.log(`      Created: ${user.createdAt.toISOString()}`);
      console.log('');
    });

    // Check 2: OTP Records
    console.log('📊 Checking OTP Records...');
    const otpRecords = await prisma.otp.findMany({
      where: {
        identifier: mobileNumber
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    console.log(`📋 Found ${otpRecords.length} OTP records:`);
    otpRecords.forEach((otp, index) => {
      const isExpired = new Date() > otp.expiresAt;
      const status = isExpired ? '❌ EXPIRED' : '✅ ACTIVE';
      console.log(`   ${index + 1}. Code: ${otp.code.substring(0, 10)}... | Status: ${status}`);
      console.log(`      Identifier: ${otp.identifier}`);
      console.log(`      Used: ${otp.isUsed ? 'Yes' : 'No'}`);
      console.log(`      Created: ${otp.createdAt.toISOString()}`);
      console.log(`      Expires: ${otp.expiresAt.toISOString()}`);
      console.log('');
    });

    // Check 3: Audit Log Records
    console.log('📊 Checking Audit Log Records...');
    const auditLogs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        user: {
          select: {
            email: true,
            mobile: true,
            fullName: true
          }
        }
      }
    });

    console.log(`📋 Found ${auditLogs.length} audit log records:`);
    auditLogs.forEach((log, index) => {
      console.log(`   ${index + 1}. Action: ${log.action}`);
      console.log(`      Resource: ${log.resource}`);
      console.log(`      User: ${log.user?.email || log.user?.mobile || 'Unknown'}`);
      console.log(`      IP: ${log.ipAddress}`);
      console.log(`      User Agent: ${log.userAgent || 'Not set'}`);
      console.log(`      Status: ${log.status}`);
      console.log(`      Created: ${log.createdAt.toISOString()}`);
      if (log.metadata && typeof log.metadata === 'object') {
        console.log(`      Metadata: ${JSON.stringify(log.metadata)}`);
      }
      console.log('');
    });

    // Check 4: User Sessions
    console.log('📊 Checking User Sessions...');
    const sessions = await prisma.userSession.findMany({
      where: {
        user: {
          OR: [
            { mobile: mobileNumber },
            { email: email }
          ]
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        user: {
          select: {
            email: true,
            mobile: true,
            fullName: true
          }
        }
      }
    });

    console.log(`📋 Found ${sessions.length} user session records:`);
    sessions.forEach((session, index) => {
      const isActive = new Date() < session.expiresAt && session.isActive;
      const status = isActive ? '✅ ACTIVE' : '❌ EXPIRED/INACTIVE';
      console.log(`   ${index + 1}. Session ID: ${session.id}`);
      console.log(`      User: ${session.user?.email || session.user?.mobile}`);
      console.log(`      Status: ${status}`);
      console.log(`      IP: ${session.ipAddress}`);
      console.log(`      User Agent: ${session.userAgent || 'Not set'}`);
      console.log(`      Created: ${session.createdAt.toISOString()}`);
      console.log(`      Expires: ${session.expiresAt.toISOString()}`);
      console.log('');
    });

    // Check 5: API Usage Records
    console.log('📊 Checking API Usage Records...');
    const apiUsage = await prisma.apiUsage.findMany({
      orderBy: { createdAt: 'desc' },
      take: 15,
      include: {
        user: {
          select: {
            email: true,
            mobile: true,
            fullName: true
          }
        }
      }
    });

    console.log(`📋 Found ${apiUsage.length} API usage records:`);
    apiUsage.forEach((usage, index) => {
      console.log(`   ${index + 1}. Endpoint: ${usage.endpoint}`);
      console.log(`      Method: ${usage.method}`);
      console.log(`      Status: ${usage.statusCode}`);
      console.log(`      User: ${usage.user?.email || usage.user?.mobile || 'Anonymous'}`);
      console.log(`      Response Time: ${usage.responseTime}ms`);
      console.log(`      Created: ${usage.createdAt.toISOString()}`);
      console.log('');
    });

    // Check 6: Notification Template Usage
    console.log('📊 Checking Notification Template Records...');
    const templates = await prisma.notificationTemplate.findMany({
      where: {
        isActive: true
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    console.log(`📋 Found ${templates.length} active notification templates:`);
    templates.forEach((template, index) => {
      console.log(`   ${index + 1}. Name: ${template.name}`);
      console.log(`      Type: ${template.type}`);
      console.log(`      Category: ${template.category}`);
      console.log(`      External ID: ${(template as any).externalId || 'Not set'}`);
      console.log(`      Variables: ${Array.isArray(template.variables) ? template.variables.join(', ') : 'None'}`);
      console.log(`      Created: ${template.createdAt.toISOString()}`);
      console.log('');
    });

    // Check 7: Analytics Events
    console.log('📊 Checking Analytics Events...');
    const analyticsEvents = await prisma.analyticsEvent.findMany({
      orderBy: { timestamp: 'desc' },
      take: 10,
      include: {
        user: {
          select: {
            email: true,
            mobile: true,
            fullName: true
          }
        }
      }
    });

    console.log(`📋 Found ${analyticsEvents.length} analytics event records:`);
    analyticsEvents.forEach((event, index) => {
      console.log(`   ${index + 1}. Event: ${event.eventType}`);
      console.log(`      User: ${event.user?.email || event.user?.mobile || 'Anonymous'}`);
      console.log(`      IP: ${event.ipAddress || 'Not set'}`);
      console.log(`      Timestamp: ${event.timestamp.toISOString()}`);
      if (event.eventData && typeof event.eventData === 'object') {
        console.log(`      Data: ${JSON.stringify(event.eventData)}`);
      }
      console.log('');
    });

    // Summary
    console.log('📋 Database Operations Summary:');
    console.log(`   Users: ${users.length} records`);
    console.log(`   OTPs: ${otpRecords.length} records`);
    console.log(`   Audit Logs: ${auditLogs.length} records`);
    console.log(`   User Sessions: ${sessions.length} records`);
    console.log(`   API Usage: ${apiUsage.length} records`);
    console.log(`   Templates: ${templates.length} records`);
    console.log(`   Analytics: ${analyticsEvents.length} records`);
    console.log('');

    const hasData = users.length > 0 || otpRecords.length > 0 || auditLogs.length > 0;
    if (hasData) {
      console.log('✅ Database operations are working correctly!');
      console.log('📊 Data is being stored and tracked properly.');
    } else {
      console.log('⚠️ No data found in database.');
      console.log('🔍 Check if the application is running and processing requests.');
    }

  } catch (error) {
    console.error('❌ Database check failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the check
checkDatabaseOperations().catch(console.error);
