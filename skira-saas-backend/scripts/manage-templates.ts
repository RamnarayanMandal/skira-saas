#!/usr/bin/env bun

import { PrismaClient, NotificationType, TemplateCategory } from '@prisma/client';

const prisma = new PrismaClient();

interface TemplateData {
  name: string;
  type: NotificationType;
  category: TemplateCategory;
  subject?: string | null;
  content: string;
  variables: string[];
  isActive: boolean;
  externalId?: string | null;
  metadata?: any;
}

class TemplateManager {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = prisma;
  }

  /**
   * Create or update a notification template
   */
  async upsertTemplate(templateData: TemplateData, createdBy: string): Promise<any> {
    try {
      const template = await this.prisma.notificationTemplate.upsert({
        where: {
          name_type_version: {
            name: templateData.name,
            type: templateData.type,
            version: 1
          }
        },
        update: {
          content: templateData.content,
          variables: templateData.variables,
          isActive: templateData.isActive,
          subject: templateData.subject,
          ...(templateData.externalId && { externalId: templateData.externalId }),
          ...(templateData.metadata && { metadata: templateData.metadata })
        },
        create: {
          ...templateData,
          version: 1,
          createdBy,
          ...(templateData.metadata && { metadata: templateData.metadata })
        }
      });

      console.log(`✅ Template "${templateData.name}" (${templateData.type}) created/updated successfully`);
      return template;
    } catch (error) {
      console.error(`❌ Failed to create/update template "${templateData.name}":`, error);
      throw error;
    }
  }

  /**
   * Get all templates by type
   */
  async getTemplatesByType(type: NotificationType): Promise<any[]> {
    try {
      const templates = await this.prisma.notificationTemplate.findMany({
        where: {
          type,
          isActive: true
        },
        orderBy: { name: 'asc' }
      });

      console.log(`📋 Found ${templates.length} active ${type} templates`);
      return templates;
    } catch (error) {
      console.error(`❌ Failed to fetch ${type} templates:`, error);
      throw error;
    }
  }

  /**
   * Get template by name and type
   */
  async getTemplate(name: string, type: NotificationType): Promise<any> {
    try {
      const template = await this.prisma.notificationTemplate.findFirst({
        where: {
          name,
          type,
          isActive: true
        },
        orderBy: { version: 'desc' }
      });

      if (!template) {
        console.log(`⚠️ Template "${name}" (${type}) not found`);
        return null;
      }

      console.log(`📋 Found template "${name}" (${type})`);
      return template;
    } catch (error) {
      console.error(`❌ Failed to fetch template "${name}":`, error);
      throw error;
    }
  }

  /**
   * Update MSG91 template ID for SMS templates
   */
  async updateMsg91TemplateId(templateName: string, msg91TemplateId: string): Promise<any> {
    try {
      const template = await this.prisma.notificationTemplate.updateMany({
        where: {
          name: templateName,
          type: NotificationType.SMS
        },
        data: {
          metadata: {
            provider: 'MSG91',
            templateId: msg91TemplateId,
            externalId: msg91TemplateId,
            updatedAt: new Date().toISOString()
          }
        } as any
      });

      console.log(`✅ Updated MSG91 template ID for "${templateName}" to "${msg91TemplateId}"`);
      return template;
    } catch (error) {
      console.error(`❌ Failed to update MSG91 template ID for "${templateName}":`, error);
      throw error;
    }
  }

  /**
   * Test template with sample variables
   */
  async testTemplate(name: string, type: NotificationType, testVariables: Record<string, any>): Promise<string> {
    try {
      const template = await this.getTemplate(name, type);
      if (!template) {
        throw new Error(`Template "${name}" (${type}) not found`);
      }

      let processedContent = template.content;

      // Process template variables
      Object.entries(testVariables).forEach(([key, value]) => {
        const placeholder = `{{${key}}}`;
        const escapedPlaceholder = placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        processedContent = processedContent.replace(new RegExp(escapedPlaceholder, 'g'), String(value));
      });

      console.log(`🧪 Template test for "${name}" (${type}):`);
      console.log(`📝 Original: ${template.content}`);
      console.log(`✅ Processed: ${processedContent}`);

      return processedContent;
    } catch (error) {
      console.error(`❌ Failed to test template "${name}":`, error);
      throw error;
    }
  }

  /**
   * List all templates with their details
   */
  async listAllTemplates(): Promise<void> {
    try {
      const templates = await this.prisma.notificationTemplate.findMany({
        orderBy: [
          { type: 'asc' },
          { name: 'asc' }
        ]
      });

      console.log('\n📋 All Notification Templates:');
      console.log('================================');

      let currentType = '';
      templates.forEach(template => {
        if (template.type !== currentType) {
          currentType = template.type;
          console.log(`\n🔹 ${currentType} Templates:`);
        }

        const status = template.isActive ? '✅' : '❌';
        const externalId = (template as any).externalId ? ` (ID: ${(template as any).externalId})` : '';
        const variables = Array.isArray(template.variables) ? template.variables.join(', ') : 'No variables';
        console.log(`  ${status} ${template.name}${externalId}`);
        console.log(`     Category: ${template.category}`);
        console.log(`     Variables: ${variables}`);
      });

      console.log(`\n📊 Total: ${templates.length} templates`);
    } catch (error) {
      console.error('❌ Failed to list templates:', error);
      throw error;
    }
  }

  /**
   * Create system user for template ownership
   */
  async getOrCreateSystemUser(): Promise<string> {
    try {
      const systemUser = await this.prisma.user.upsert({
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

      return systemUser.id;
    } catch (error) {
      console.error('❌ Failed to create system user:', error);
      throw error;
    }
  }
}

// Example usage and master data creation
async function createMasterTemplates() {
  const manager = new TemplateManager();
  const systemUserId = await manager.getOrCreateSystemUser();

  console.log('🌱 Creating master notification templates...');

  // SMS Templates with MSG91 integration
  const smsTemplates: TemplateData[] = [
    {
      name: 'otp_verification',
      type: NotificationType.SMS,
      category: TemplateCategory.AUTH,
      content: 'Your Skira verification code is {{OTP}}. Valid for {{EXPIRY}} minutes. Do not share with anyone. #{{OTP}}',
      variables: ['OTP', 'EXPIRY'],
      isActive: true,
      externalId: '66fbafe9d6fc055a25456d42', // MSG91 Template ID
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
      type: NotificationType.SMS,
      category: TemplateCategory.AUTH,
      content: 'Your Skira password reset code is {{OTP}}. Valid for {{EXPIRY}} minutes. If you didn\'t request this, ignore this message.',
      variables: ['OTP', 'EXPIRY'],
      isActive: true,
      externalId: '66fbafe9d6fc055a25456d42', // Using same template ID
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
      type: NotificationType.SMS,
      category: TemplateCategory.AUTH,
      content: 'Welcome to Skira! Your account is now active. Start exploring our amazing features today.',
      variables: [],
      isActive: true,
      externalId: null,
      metadata: {
        provider: 'MSG91',
        templateId: null,
        variables: {}
      }
    },
    {
      name: 'order_shipped',
      type: NotificationType.SMS,
      category: TemplateCategory.TRANSACTIONAL,
      content: 'Great news! Your order #{{ORDER_ID}} has been shipped and will arrive by {{DELIVERY_DATE}}. Track: {{TRACKING_URL}}',
      variables: ['ORDER_ID', 'DELIVERY_DATE', 'TRACKING_URL'],
      isActive: true,
      externalId: null,
      metadata: {
        provider: 'MSG91',
        templateId: null,
        variables: {}
      }
    },
    {
      name: 'payment_confirmation',
      type: NotificationType.SMS,
      category: TemplateCategory.TRANSACTIONAL,
      content: 'Payment of ₹{{AMOUNT}} received for order #{{ORDER_ID}}. Thank you for choosing Skira!',
      variables: ['AMOUNT', 'ORDER_ID'],
      isActive: true,
      externalId: null,
      metadata: {
        provider: 'MSG91',
        templateId: null,
        variables: {}
      }
    },
    {
      name: 'security_alert',
      type: NotificationType.SMS,
      category: TemplateCategory.SYSTEM,
      content: 'Security Alert: New login detected from {{LOCATION}} at {{TIME}}. If this wasn\'t you, secure your account immediately.',
      variables: ['LOCATION', 'TIME'],
      isActive: true,
      externalId: null,
      metadata: {
        provider: 'MSG91',
        templateId: null,
        variables: {}
      }
    },
    {
      name: 'support_ticket_resolved',
      type: NotificationType.SMS,
      category: TemplateCategory.SUPPORT,
      content: 'Your support ticket #{{TICKET_ID}} has been resolved. Rate your experience: {{FEEDBACK_URL}}',
      variables: ['TICKET_ID', 'FEEDBACK_URL'],
      isActive: true,
      externalId: null,
      metadata: {
        provider: 'MSG91',
        templateId: null,
        variables: {}
      }
    }
  ];

  // Email Templates
  const emailTemplates: TemplateData[] = [
    {
      name: 'organization_invitation',
      type: NotificationType.EMAIL,
      category: TemplateCategory.AUTH,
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
      type: NotificationType.EMAIL,
      category: TemplateCategory.AUTH,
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
    }
  ];

  // Create SMS templates
  console.log('\n📱 Creating SMS templates...');
  for (const template of smsTemplates) {
    await manager.upsertTemplate(template, systemUserId);
  }

  // Create Email templates
  console.log('\n📧 Creating Email templates...');
  for (const template of emailTemplates) {
    await manager.upsertTemplate(template, systemUserId);
  }

  console.log('\n🎉 Master templates created successfully!');
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  const manager = new TemplateManager();

  try {
    switch (command) {
      case 'create':
        await createMasterTemplates();
        break;
      
      case 'list':
        await manager.listAllTemplates();
        break;
      
      case 'test':
        const [templateName, type, ...variables] = args.slice(1);
        if (!templateName || !type) {
          console.log('Usage: bun run scripts/manage-templates.ts test <template-name> <type> [variables...]');
          console.log('Example: bun run scripts/manage-templates.ts test otp_verification SMS OTP=123456 EXPIRY=5');
          process.exit(1);
        }
        
        const testVariables: Record<string, any> = {};
        variables.forEach(variable => {
          const [key, value] = variable.split('=');
          testVariables[key] = value;
        });
        
        await manager.testTemplate(templateName, type as NotificationType, testVariables);
        break;
      
      case 'update-msg91':
        const [templateName2, msg91Id] = args.slice(1);
        if (!templateName2 || !msg91Id) {
          console.log('Usage: bun run scripts/manage-templates.ts update-msg91 <template-name> <msg91-template-id>');
          process.exit(1);
        }
        await manager.updateMsg91TemplateId(templateName2, msg91Id);
        break;
      
      default:
        console.log('📋 Template Management Script');
        console.log('=============================');
        console.log('Commands:');
        console.log('  create                    - Create master templates');
        console.log('  list                      - List all templates');
        console.log('  test <name> <type> [vars] - Test template with variables');
        console.log('  update-msg91 <name> <id>  - Update MSG91 template ID');
        console.log('');
        console.log('Examples:');
        console.log('  bun run scripts/manage-templates.ts create');
        console.log('  bun run scripts/manage-templates.ts list');
        console.log('  bun run scripts/manage-templates.ts test otp_verification SMS OTP=123456 EXPIRY=5');
        console.log('  bun run scripts/manage-templates.ts update-msg91 otp_verification 66fbafe9d6fc055a25456d42');
        break;
    }
  } catch (error) {
    console.error('❌ Script execution failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main();
}

export { TemplateManager, createMasterTemplates };
