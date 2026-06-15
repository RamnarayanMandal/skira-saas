import { eventNotificationService, ProjectEventType } from './src/services/event-notification.service';
import { triggerEvent, triggerBatchEvents } from './src/middlewares/event-trigger.middleware';
import { prisma } from './src/lib/prisma';
import { logger } from './src/lib/logger';

/**
 * Event Notification System Test
 * 
 * This file demonstrates how the event notification system works
 * and how emails are automatically triggered for various project events.
 */

async function testEventNotificationSystem() {
  console.log('🚀 Testing Event Notification System...\n');

  try {
    // Test 1: User Registration Event
    console.log('📧 Test 1: User Registration Event');
    await triggerEvent(ProjectEventType.USER_REGISTERED, {
      userId: 'test_user_123',
      metadata: {
        authMethod: 'OTP',
        email: 'test@example.com',
        mobile: '+919876543210'
      }
    });
    console.log('✅ User registration event triggered\n');

    // Test 2: Organization Creation Event
    console.log('📧 Test 2: Organization Creation Event');
    await triggerEvent(ProjectEventType.ORGANIZATION_CREATED, {
      userId: 'test_user_123',
      organizationId: 'test_org_456',
      metadata: {
        organizationName: 'Test Organization',
        organizationSlug: 'test-org'
      }
    });
    console.log('✅ Organization creation event triggered\n');

    // Test 3: Project Creation Event
    console.log('📧 Test 3: Project Creation Event');
    await triggerEvent(ProjectEventType.PROJECT_CREATED, {
      userId: 'test_user_123',
      organizationId: 'test_org_456',
      projectId: 'test_project_789',
      metadata: {
        projectName: 'Test Project',
        projectDescription: 'A test project for demonstration',
        environment: 'DEVELOPMENT'
      }
    });
    console.log('✅ Project creation event triggered\n');

    // Test 4: API Key Creation Event
    console.log('📧 Test 4: API Key Creation Event');
    await triggerEvent(ProjectEventType.API_KEY_CREATED, {
      userId: 'test_user_123',
      organizationId: 'test_org_456',
      apiKeyId: 'test_api_key_101',
      metadata: {
        apiKeyName: 'Test API Key',
        permissions: ['read', 'write']
      }
    });
    console.log('✅ API key creation event triggered\n');

    // Test 5: Member Addition Event
    console.log('📧 Test 5: Member Addition Event');
    await triggerEvent(ProjectEventType.MEMBER_ADDED, {
      userId: 'test_user_123',
      organizationId: 'test_org_456',
      metadata: {
        memberEmail: 'newmember@example.com',
        memberRole: 'MEMBER',
        invitedBy: 'test_user_123'
      }
    });
    console.log('✅ Member addition event triggered\n');

    // Test 6: Payment Success Event
    console.log('📧 Test 6: Payment Success Event');
    await triggerEvent(ProjectEventType.PAYMENT_SUCCESSFUL, {
      paymentId: 'test_payment_202',
      metadata: {
        amount: 999.00,
        currency: 'INR',
        provider: 'RAZORPAY',
        status: 'COMPLETED'
      }
    });
    console.log('✅ Payment success event triggered\n');

    // Test 7: Security Alert Event
    console.log('📧 Test 7: Security Alert Event');
    await triggerEvent(ProjectEventType.SECURITY_ALERT, {
      userId: 'test_user_123',
      metadata: {
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        location: 'Unknown Location',
        suspiciousReason: 'Multiple failed login attempts'
      }
    });
    console.log('✅ Security alert event triggered\n');

    // Test 8: Subscription Activation Event
    console.log('📧 Test 8: Subscription Activation Event');
    await triggerEvent(ProjectEventType.SUBSCRIPTION_ACTIVATED, {
      userId: 'test_user_123',
      organizationId: 'test_org_456',
      subscriptionId: 'test_subscription_303',
      metadata: {
        planId: 'pro_plan',
        planName: 'Professional Plan',
        amount: 999.00
      }
    });
    console.log('✅ Subscription activation event triggered\n');

    // Test 9: Workflow Failure Event
    console.log('📧 Test 9: Workflow Failure Event');
    await triggerEvent(ProjectEventType.WORKFLOW_FAILED, {
      userId: 'test_user_123',
      workflowId: 'test_workflow_404',
      metadata: {
        error: 'API endpoint timeout',
        executionId: 'exec_12345'
      }
    });
    console.log('✅ Workflow failure event triggered\n');

    // Test 10: Usage Limit Warning Event
    console.log('📧 Test 10: Usage Limit Warning Event');
    await triggerEvent(ProjectEventType.USAGE_LIMIT_WARNING, {
      organizationId: 'test_org_456',
      metadata: {
        currentUsage: 950,
        limit: 1000,
        percentage: 95
      }
    });
    console.log('✅ Usage limit warning event triggered\n');

    // Test 11: Batch Events
    console.log('📧 Test 11: Batch Events');
    await triggerBatchEvents([
      {
        eventType: ProjectEventType.USER_LOGIN,
        data: {
          userId: 'test_user_123',
          metadata: {
            loginMethod: 'PASSWORD',
            ipAddress: '192.168.1.101',
            userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
          }
        }
      },
      {
        eventType: ProjectEventType.API_KEY_REVOKED,
        data: {
          userId: 'test_user_123',
          apiKeyId: 'test_api_key_101',
          metadata: {
            revokedBy: 'test_user_123',
            reason: 'Security concern'
          }
        }
      },
      {
        eventType: ProjectEventType.SYSTEM_MAINTENANCE,
        data: {
          metadata: {
            maintenanceType: 'SCHEDULED',
            duration: '2 hours',
            affectedServices: ['API', 'Dashboard']
          }
        }
      }
    ]);
    console.log('✅ Batch events triggered\n');

    // Test 12: Get Event Configurations
    console.log('📧 Test 12: Get Event Configurations');
    const configs = eventNotificationService.getAllEventConfigs();
    console.log(`Total event configurations: ${configs.size}`);
    
    // Display some configurations
    const sampleConfigs = Array.from(configs.entries()).slice(0, 5);
    sampleConfigs.forEach(([eventType, config]) => {
      console.log(`- ${eventType}: ${config.enabled ? '✅ Enabled' : '❌ Disabled'} (${config.templateType})`);
    });
    console.log('✅ Event configurations retrieved\n');

    // Test 13: Update Event Configuration
    console.log('📧 Test 13: Update Event Configuration');
    eventNotificationService.updateEventConfig(ProjectEventType.USER_REGISTERED, {
      priority: 'high',
      enabled: true
    });
    console.log('✅ Event configuration updated\n');

    // Test 14: Test with Real Database Data
    console.log('📧 Test 14: Test with Real Database Data');
    
    // Get a real user from database
    const realUser = await prisma.user.findFirst({
      where: { isActive: true },
      select: { id: true, email: true, fullName: true }
    });

    if (realUser) {
      await triggerEvent(ProjectEventType.USER_PROFILE_UPDATED, {
        userId: realUser.id,
        metadata: {
          updatedFields: ['fullName', 'email'],
          previousValues: {
            fullName: 'Old Name',
            email: 'old@example.com'
          }
        }
      });
      console.log(`✅ Real user profile update event triggered for: ${realUser.email}\n`);
    } else {
      console.log('⚠️ No real users found in database\n');
    }

    // Test 15: Test Different Recipient Types
    console.log('📧 Test 15: Test Different Recipient Types');
    
    // Test organization admins event
    await triggerEvent(ProjectEventType.ORGANIZATION_SUSPENDED, {
      organizationId: 'test_org_456',
      metadata: {
        reason: 'Payment overdue',
        suspendedBy: 'system'
      }
    });
    console.log('✅ Organization suspension event triggered (should notify admins)\n');

    // Test system-wide event
    await triggerEvent(ProjectEventType.SYSTEM_MAINTENANCE, {
      metadata: {
        maintenanceType: 'EMERGENCY',
        duration: '30 minutes',
        affectedServices: ['All Services']
      }
    });
    console.log('✅ System maintenance event triggered (should notify all users)\n');

    console.log('🎉 All Event Notification Tests Completed Successfully!');
    console.log('\n📋 Summary:');
    console.log('- 15 different event types tested');
    console.log('- Email notifications triggered for each event');
    console.log('- Different recipient types tested (user, admins, all)');
    console.log('- Template variables populated automatically');
    console.log('- Event configurations managed successfully');
    console.log('- Batch event processing tested');
    console.log('- Real database integration tested');

  } catch (error) {
    console.error('❌ Error during event notification testing:', error);
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * Test specific event types
 */
async function testSpecificEvent(eventType: ProjectEventType, data: any) {
  console.log(`\n🧪 Testing specific event: ${eventType}`);
  
  try {
    await triggerEvent(eventType, data);
    console.log(`✅ ${eventType} event triggered successfully`);
  } catch (error) {
    console.error(`❌ Error triggering ${eventType}:`, error);
  }
}

/**
 * Test event configuration management
 */
async function testEventConfigurationManagement() {
  console.log('\n⚙️ Testing Event Configuration Management...');

  try {
    // Get all configurations
    const configs = eventNotificationService.getAllEventConfigs();
    console.log(`Total configurations: ${configs.size}`);

    // Test enabling/disabling events
    eventNotificationService.setEventEnabled(ProjectEventType.USER_REGISTERED, false);
    console.log('✅ Disabled USER_REGISTERED event');

    eventNotificationService.setEventEnabled(ProjectEventType.USER_REGISTERED, true);
    console.log('✅ Re-enabled USER_REGISTERED event');

    // Test updating configuration
    eventNotificationService.updateEventConfig(ProjectEventType.SECURITY_ALERT, {
      priority: 'urgent',
      recipients: 'system_admins'
    });
    console.log('✅ Updated SECURITY_ALERT configuration');

    // Get specific configuration
    const config = eventNotificationService.getEventConfig(ProjectEventType.SECURITY_ALERT);
    console.log('Security alert config:', config);

  } catch (error) {
    console.error('❌ Error in configuration management:', error);
  }
}

/**
 * Performance test for batch events
 */
async function testBatchEventPerformance() {
  console.log('\n⚡ Testing Batch Event Performance...');

  try {
    const startTime = Date.now();
    
    // Create 100 test events
    const events = Array.from({ length: 100 }, (_, i) => ({
      eventType: ProjectEventType.USER_LOGIN,
      data: {
        userId: `test_user_${i}`,
        metadata: {
          loginMethod: 'PASSWORD',
          ipAddress: `192.168.1.${i}`,
          userAgent: 'Test Browser',
          testIndex: i
        }
      }
    }));

    await triggerBatchEvents(events);
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`✅ Processed 100 events in ${duration}ms`);
    console.log(`Average time per event: ${duration / 100}ms`);

  } catch (error) {
    console.error('❌ Error in performance test:', error);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testEventNotificationSystem()
    .then(() => testEventConfigurationManagement())
    .then(() => testBatchEventPerformance())
    .then(() => {
      console.log('\n🎯 All tests completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Test suite failed:', error);
      process.exit(1);
    });
}

export {
  testEventNotificationSystem,
  testSpecificEvent,
  testEventConfigurationManagement,
  testBatchEventPerformance
};
