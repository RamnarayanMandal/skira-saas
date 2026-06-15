import { prisma } from '../../src/lib/prisma';

// Default notification templates for the system
const defaultTemplates = [
  // Authentication Templates
  {
    name: 'otp_verification',
    type: 'SMS',
    category: 'AUTH',
    subject: null,
    content: 'Your Skira verification code is {{OTP}}. Valid for {{EXPIRY}} minutes. Do not share with anyone. #{{OTP}}',
    variables: ['OTP', 'EXPIRY'],
    isActive: true,
    externalId: '66fbafe9d6fc055a25456d42', // MSG91 Template ID for OTP
    metadata: {
      provider: 'MSG91',
      templateId: '66fbafe9d6fc055a25456d42',
      variables: {
        var1: 'OTP',
        var2: 'EXPIRY'
      }
    }
  },
  {
    name: 'password_reset_otp',
    type: 'SMS',
    category: 'AUTH',
    subject: null,
    content: 'Your Skira password reset code is {{OTP}}. Valid for {{EXPIRY}} minutes. If you didn\'t request this, ignore this message.',
    variables: ['OTP', 'EXPIRY'],
    isActive: true,
    externalId: '66fbafe9d6fc055a25456d42', // Using same template ID for password reset
    metadata: {
      provider: 'MSG91',
      templateId: '66fbafe9d6fc055a25456d42',
      variables: {
        var1: 'OTP',
        var2: 'EXPIRY'
      }
    }
  },
  {
    name: 'welcome_sms',
    type: 'SMS',
    category: 'AUTH',
    subject: null,
    content: 'Welcome to Skira! Your account is now active. Start exploring our amazing features today.',
    variables: [],
    isActive: true,
    externalId: null, // Custom message, no template ID needed
    metadata: {
      provider: 'MSG91',
      templateId: null,
      variables: {}
    }
  },
  {
    name: 'organization_invitation',
    type: 'EMAIL',
    category: 'AUTH',
    subject: 'You\'re invited to join {{ORGANIZATION_NAME}} on Skira',
    content: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Organization Invitation</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; background: #f9fafb; }
    .button { display: inline-block; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 You're Invited!</h1>
    </div>
    <div class="content">
      <h2>Join {{ORGANIZATION_NAME}} on Skira</h2>
      <p>Hi there!</p>
      <p><strong>{{INVITER_NAME}}</strong> has invited you to join <strong>{{ORGANIZATION_NAME}}</strong> on Skira.</p>
      <p>Skira is a powerful platform for workflow automation and API management.</p>
      
      <div style="text-align: center;">
        <a href="{{INVITATION_URL}}" class="button">Accept Invitation</a>
      </div>
      
      <p><strong>What you'll get:</strong></p>
      <ul>
        <li>Access to {{ORGANIZATION_NAME}}'s workflows and APIs</li>
        <li>Collaborate with team members</li>
        <li>Manage and monitor integrations</li>
        <li>Advanced analytics and reporting</li>
      </ul>
      
      <p><strong>Important:</strong> This invitation expires on {{EXPIRES_AT}}.</p>
      
      <p>If you have any questions, feel free to reach out to {{INVITER_NAME}} or our support team.</p>
    </div>
    <div class="footer">
      <p>This invitation was sent by Skira Enterprise Platform</p>
      <p>If you didn't expect this invitation, you can safely ignore this email.</p>
    </div>
  </div>
</body>
</html>`,
    variables: ['ORGANIZATION_NAME', 'INVITER_NAME', 'INVITATION_URL', 'EXPIRES_AT'],
    isActive: true,
    externalId: null,
    metadata: {
      provider: 'SMTP',
      templateId: null,
      variables: {}
    }
  },
  {
    name: 'welcome_organization_member',
    type: 'EMAIL',
    category: 'AUTH',
    subject: 'Welcome to {{ORGANIZATION_NAME}} on Skira!',
    content: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Skira</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #10b981; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; background: #f9fafb; }
    .button { display: inline-block; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 Welcome to Skira!</h1>
    </div>
    <div class="content">
      <h2>Hello {{USER_NAME}}!</h2>
      <p>Welcome to <strong>{{ORGANIZATION_NAME}}</strong> on Skira!</p>
      <p>Your account has been successfully created and you now have access to all the powerful features of our enterprise platform.</p>
      
      <div style="text-align: center;">
        <a href="{{DASHBOARD_URL}}" class="button">Go to Dashboard</a>
      </div>
      
      <p><strong>What you can do now:</strong></p>
      <ul>
        <li>📊 View analytics and reports</li>
        <li>🔗 Manage API integrations</li>
        <li>⚡ Create automated workflows</li>
        <li>👥 Collaborate with team members</li>
        <li>🔐 Manage security settings</li>
      </ul>
      
      <p><strong>Getting Started:</strong></p>
      <ol>
        <li>Explore your dashboard</li>
        <li>Set up your first API integration</li>
        <li>Create automated workflows</li>
        <li>Invite team members</li>
      </ol>
      
      <p>If you need help getting started, check out our documentation or contact our support team.</p>
    </div>
    <div class="footer">
      <p>Welcome to the Skira family! 🚀</p>
      <p>This email was sent to you as a new member of {{ORGANIZATION_NAME}}.</p>
    </div>
  </div>
</body>
</html>`,
    variables: ['USER_NAME', 'ORGANIZATION_NAME', 'LOGIN_URL', 'DASHBOARD_URL'],
    isActive: true,
    externalId: null,
    metadata: {
      provider: 'SMTP',
      templateId: null,
      variables: {}
    }
  },
  {
    name: 'welcome_email',
    type: 'EMAIL',
    category: 'AUTH',
    subject: 'Welcome to Skira - Your Account is Ready!',
    content: `Hi {{NAME}},

Welcome to Skira! We're excited to have you on board.

Your account has been successfully created and verified. You can now:
- Access your dashboard
- Explore our features
- Connect with your team

If you have any questions, feel free to reach out to our support team.

Best regards,
The Skira Team

---
This email was sent to {{EMAIL}}. If you didn't create this account, please contact support.`,
    variables: ['NAME', 'EMAIL'],
    isActive: true,
    externalId: null,
    metadata: {
      provider: 'SMTP',
      templateId: null,
      variables: {}
    }
  },

  // Transactional Templates
  {
    name: 'order_confirmation',
    type: 'EMAIL',
    category: 'TRANSACTIONAL',
    subject: 'Order Confirmation - #{{ORDER_ID}}',
    content: `Hi {{CUSTOMER_NAME}},

Thank you for your order! Here are the details:

Order ID: {{ORDER_ID}}
Order Total: ₹{{AMOUNT}}
Estimated Delivery: {{DELIVERY_DATE}}

You can track your order status in your account dashboard.

Best regards,
The Skira Team`,
    variables: ['CUSTOMER_NAME', 'ORDER_ID', 'AMOUNT', 'DELIVERY_DATE'],
    isActive: true,
    externalId: null,
    metadata: {
      provider: 'SMTP',
      templateId: null,
      variables: {}
    }
  },
  {
    name: 'order_shipped',
    type: 'SMS',
    category: 'TRANSACTIONAL',
    subject: null,
    content: 'Great news! Your order #{{ORDER_ID}} has been shipped and will arrive by {{DELIVERY_DATE}}. Track: {{TRACKING_URL}}',
    variables: ['ORDER_ID', 'DELIVERY_DATE', 'TRACKING_URL'],
    isActive: true,
    externalId: '66fbafe9d6fc055a25456d43', // MSG91 Template ID for order shipped
    metadata: {
      provider: 'MSG91',
      templateId: '66fbafe9d6fc055a25456d43',
      variables: {
        var1: 'ORDER_ID',
        var2: 'DELIVERY_DATE',
        var3: 'TRACKING_URL'
      }
    }
  },
  {
    name: 'payment_confirmation',
    type: 'SMS',
    category: 'TRANSACTIONAL',
    subject: null,
    content: 'Payment of ₹{{AMOUNT}} received for order #{{ORDER_ID}}. Thank you for choosing Skira!',
    variables: ['AMOUNT', 'ORDER_ID'],
    isActive: true,
    externalId: '66fbafe9d6fc055a25456d44', // MSG91 Template ID for payment confirmation
    metadata: {
      provider: 'MSG91',
      templateId: '66fbafe9d6fc055a25456d44',
      variables: {
        var1: 'AMOUNT',
        var2: 'ORDER_ID'
      }
    }
  },

  // System Templates
  {
    name: 'system_maintenance',
    type: 'EMAIL',
    category: 'SYSTEM',
    subject: 'Scheduled Maintenance Notice - {{DATE}}',
    content: `Dear {{NAME}},

We're writing to inform you about scheduled maintenance on our platform.

Maintenance Window: {{START_TIME}} to {{END_TIME}} on {{DATE}}
Expected Downtime: {{DURATION}}

During this time, you may experience:
- Temporary service unavailability
- Slower response times

We apologize for any inconvenience and appreciate your patience.

Best regards,
The Skira Team`,
    variables: ['NAME', 'DATE', 'START_TIME', 'END_TIME', 'DURATION'],
    isActive: true,
    externalId: null,
    metadata: {
      provider: 'SMTP',
      templateId: null,
      variables: {}
    }
  },
  {
    name: 'security_alert',
    type: 'SMS',
    category: 'SYSTEM',
    subject: null,
    content: 'Security Alert: New login detected from {{LOCATION}} at {{TIME}}. If this wasn\'t you, secure your account immediately.',
    variables: ['LOCATION', 'TIME'],
    isActive: true,
    externalId: '66fbafe9d6fc055a25456d45', // MSG91 Template ID for security alert
    metadata: {
      provider: 'MSG91',
      templateId: '66fbafe9d6fc055a25456d45',
      variables: {
        var1: 'LOCATION',
        var2: 'TIME'
      }
    }
  },
  {
    name: 'multi_variable_notification',
    type: 'SMS',
    category: 'SYSTEM',
    subject: null,
    content: 'Hi {{NAME}}, your {{SERVICE_TYPE}} service will expire on {{EXPIRY_DATE}}. Current plan: {{PLAN_NAME}}, Price: ₹{{AMOUNT}}. Renew at {{RENEWAL_URL}}',
    variables: ['NAME', 'SERVICE_TYPE', 'EXPIRY_DATE', 'PLAN_NAME', 'AMOUNT', 'RENEWAL_URL'],
    isActive: true,
    externalId: '66fbafe9d6fc055a25456d46', // MSG91 Template ID for multi-variable notification
    metadata: {
      provider: 'MSG91',
      templateId: '66fbafe9d6fc055a25456d46',
      variables: {
        var1: 'NAME',
        var2: 'SERVICE_TYPE',
        var3: 'EXPIRY_DATE',
        var4: 'PLAN_NAME',
        var5: 'AMOUNT',
        var6: 'RENEWAL_URL'
      }
    }
  },

  // Marketing Templates
  {
    name: 'promotional_offer',
    type: 'EMAIL',
    category: 'MARKETING',
    subject: '🎉 Special Offer Just for You - {{DISCOUNT}}% Off!',
    content: `Hi {{NAME}},

We have an exclusive offer just for you!

Get {{DISCOUNT}}% off on {{PRODUCT_CATEGORY}} 
Valid until: {{EXPIRY_DATE}}
Use code: {{PROMO_CODE}}

Shop now and save big!

[Shop Now]({{SHOP_URL}})

Best regards,
The Skira Team

Unsubscribe: {{UNSUBSCRIBE_URL}}`,
    variables: ['NAME', 'DISCOUNT', 'PRODUCT_CATEGORY', 'EXPIRY_DATE', 'PROMO_CODE', 'SHOP_URL', 'UNSUBSCRIBE_URL'],
    isActive: false, // Disabled by default for marketing
    externalId: null,
    metadata: {
      provider: 'SMTP',
      templateId: null,
      variables: {}
    }
  },
  {
    name: 'newsletter',
    type: 'EMAIL',
    category: 'MARKETING',
    subject: 'Skira Weekly Newsletter - {{WEEK_DATE}}',
    content: `Hi {{NAME}},

Here's what's new this week at Skira:

{{CONTENT_SECTION_1}}

{{CONTENT_SECTION_2}}

{{CONTENT_SECTION_3}}

Stay tuned for more updates!

Best regards,
The Skira Team

Manage preferences: {{PREFERENCES_URL}}
Unsubscribe: {{UNSUBSCRIBE_URL}}`,
    variables: ['NAME', 'WEEK_DATE', 'CONTENT_SECTION_1', 'CONTENT_SECTION_2', 'CONTENT_SECTION_3', 'PREFERENCES_URL', 'UNSUBSCRIBE_URL'],
    isActive: false,
    externalId: null,
    metadata: {
      provider: 'SMTP',
      templateId: null,
      variables: {}
    }
  },

  // Support Templates
  {
    name: 'support_ticket_created',
    type: 'EMAIL',
    category: 'SUPPORT',
    subject: 'Support Ticket Created - #{{TICKET_ID}}',
    content: `Hi {{CUSTOMER_NAME}},

Your support ticket has been created successfully.

Ticket ID: {{TICKET_ID}}
Subject: {{TICKET_SUBJECT}}
Priority: {{PRIORITY}}
Status: {{STATUS}}

Our support team will respond within {{RESPONSE_TIME}} hours.

You can track your ticket status at: {{TICKET_URL}}

Best regards,
The Skira Support Team`,
    variables: ['CUSTOMER_NAME', 'TICKET_ID', 'TICKET_SUBJECT', 'PRIORITY', 'STATUS', 'RESPONSE_TIME', 'TICKET_URL'],
    isActive: true,
    externalId: null,
    metadata: {
      provider: 'SMTP',
      templateId: null,
      variables: {}
    }
  },
  {
    name: 'support_ticket_resolved',
    type: 'SMS',
    category: 'SUPPORT',
    subject: null,
    content: 'Your support ticket #{{TICKET_ID}} has been resolved. Rate your experience: {{FEEDBACK_URL}}',
    variables: ['TICKET_ID', 'FEEDBACK_URL'],
    isActive: true,
    externalId: null, // Custom message
    metadata: {
      provider: 'MSG91',
      templateId: null,
      variables: {}
    }
  },

  // Push Notification Templates
  {
    name: 'new_message',
    type: 'PUSH',
    category: 'TRANSACTIONAL',
    subject: 'New Message from {{SENDER_NAME}}',
    content: '{{MESSAGE_PREVIEW}}',
    variables: ['SENDER_NAME', 'MESSAGE_PREVIEW'],
    isActive: true,
    externalId: null,
    metadata: {
      provider: 'FCM',
      templateId: null,
      variables: {}
    }
  },
  {
    name: 'reminder_notification',
    type: 'PUSH',
    category: 'SYSTEM',
    subject: 'Reminder: {{TITLE}}',
    content: '{{REMINDER_TEXT}}',
    variables: ['TITLE', 'REMINDER_TEXT'],
    isActive: true,
    externalId: null,
    metadata: {
      provider: 'FCM',
      templateId: null,
      variables: {}
    }
  }
];

async function seedNotificationTemplates() {
  console.log('🌱 Seeding notification templates...');

  try {
    // Create a system user if it doesn't exist (for template ownership)
    const systemUser = await prisma.user.upsert({
      where: { email: 'system@skira.com' },
      update: {},
      create: {
        email: 'system@skira.com',
        mobile: '+919999999999',
        fullName: 'System User',
        authMethod: 'PASSWORD',
        isActive: true
      }
    });

    console.log('📝 Creating notification templates...');

    for (const template of defaultTemplates) {
      try {
        await prisma.notificationTemplate.upsert({
          where: {
            name_type_version: {
              name: template.name,
              type: template.type as any,
              version: 1
            }
          },
          update: {
            content: template.content,
            variables: template.variables,
            isActive: template.isActive,
            subject: template.subject,
            metadata: template.metadata
          },
          create: {
            ...template,
            type: template.type as any,
            category: template.category as any,
            createdBy: systemUser.id,
            metadata: template.metadata
          }
        });

        console.log(`✅ Created/Updated template: ${template.name} (${template.type})`);
      } catch (error) {
        console.error(`❌ Failed to create template ${template.name}:`, error);
      }
    }

    console.log(`🎉 Successfully seeded ${defaultTemplates.length} notification templates!`);

    // Create default notification preferences for existing users
    console.log('👤 Setting up default notification preferences for existing users...');
    
    const existingUsers = await prisma.user.findMany({
      where: {
        id: { not: systemUser.id }
      }
    });

    for (const user of existingUsers) {
      try {
        await prisma.notificationPreference.upsert({
          where: { userId: user.id },
          update: {},
          create: {
            userId: user.id,
            smsEnabled: true,
            emailEnabled: true,
            pushEnabled: true,
            authNotifications: true,
            marketingNotifications: false,
            transactionalNotifications: true,
            systemNotifications: true,
            timezone: 'Asia/Kolkata'
          }
        });
        console.log(`✅ Set up preferences for user: ${user.id}`);
      } catch (error) {
        console.error(`❌ Failed to create preferences for user ${user.id}:`, error);
      }
    }

    console.log('🚀 Notification system seeding completed successfully!');

  } catch (error) {
    console.error('❌ Error during notification template seeding:', error);
    throw error;
  }
}

async function main() {
  try {
    await seedNotificationTemplates();
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Only run if this file is executed directly
if (require.main === module) {
  main();
}

export { seedNotificationTemplates };
