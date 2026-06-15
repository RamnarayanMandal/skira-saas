/**
 * @fileoverview Template Management System Usage Examples
 * @description Complete examples showing how to use the comprehensive template management system
 * @author Skira Team
 */

import { TemplateManagerService } from '../src/services/template-manager.service';
import { SMSTemplateService } from '../src/services/sms-template.service';
import { PrismaClient } from '@prisma/client';

// Initialize services
const prisma = new PrismaClient();
const templateManager = new TemplateManagerService();
const smsService = new SMSTemplateService();

/**
 * Example 1: Initialize template system and sync registry to database
 */
async function initializeTemplateSystem() {
  console.log('🔧 Initializing Template Management System...');
  
  try {
    // Initialize templates from registry to database
    const result = await templateManager.initializeTemplatesFromRegistry();
    
    console.log('✅ Template system initialized');
    console.log(`📄 Processed: ${result.processed} templates`);
    console.log(`✨ Created: ${result.created} new templates`);
    console.log(`🔄 Updated: ${result.updated} existing templates`);
    console.log(`⚠️  Errors: ${result.errors.length} error(s)`);
    
    if (result.errors.length > 0) {
      console.log('❌ Errors encountered:');
      result.errors.forEach(error => console.log(`   - ${error}`));
    }
  } catch (error) {
    console.error('❌ Failed to initialize template system:', error);
  }
}

/**
 * Example 2: Get and use templates with validation
 */
async function useTemplatesWithValidation() {
  console.log('\n📋 Using Templates with Validation...');
  
  try {
    // Get OTP login template
    const otpTemplate = await templateManager.getTemplate('otp_login');
    if (!otpTemplate) {
      console.log('❌ OTP template not found');
      return;
    }
    
    console.log(`📄 Found template: ${otpTemplate.name}`);
    console.log(`🔧 Variables: ${otpTemplate.variables.map(v => v.key).join(', ')}`);
    
    // Validate template variables
    const variables = {
      otp: '123456',
      userName: 'John Doe',
      appName: 'MyApp'
    };
    
    const validation = templateManager.validateTemplateVariables(otpTemplate, variables);
    
    if (validation.isValid) {
      console.log('✅ Variables are valid');
      
      // Use SMS service to send
      await smsService.sendTemplate('otp_login', '+1234567890', variables);
      console.log('📱 SMS sent successfully');
    } else {
      console.log('❌ Variable validation failed:');
      validation.errors.forEach(error => console.log(`   - ${error}`));
    }
    
  } catch (error) {
    console.error('❌ Error using template:', error);
  }
}

/**
 * Example 3: List and filter templates
 */
async function listAndFilterTemplates() {
  console.log('\n📋 Listing and Filtering Templates...');
  
  try {
    // List all SMS templates
    const smsTemplates = await templateManager.listTemplates({
      type: 'SMS',
      includeRegistry: true
    });
    
    console.log(`📱 Found ${smsTemplates.length} SMS templates:`);
    smsTemplates.forEach(template => {
      console.log(`   - ${template.name} (${template.category})`);
    });
    
    // List OTP category templates
    const otpTemplates = await templateManager.listTemplates({
      category: 'OTP',
      includeRegistry: true
    });
    
    console.log(`🔐 Found ${otpTemplates.length} OTP templates:`);
    otpTemplates.forEach(template => {
      console.log(`   - ${template.name} (${template.type})`);
    });
    
    // Search by organization (custom templates)
    const orgTemplates = await templateManager.listTemplates({
      organizationId: 'org_123',
      includeRegistry: false
    });
    
    console.log(`🏢 Found ${orgTemplates.length} organization-specific templates`);
    
  } catch (error) {
    console.error('❌ Error listing templates:', error);
  }
}

/**
 * Example 4: Create custom templates
 */
async function createCustomTemplates() {
  console.log('\n✨ Creating Custom Templates...');
  
  try {
    // Create a custom order status template
    const orderStatusTemplate = await templateManager.createCustomTemplate({
      name: 'Order Status Update',
      type: 'SMS',
      category: 'TRANSACTIONAL',
      content: 'Hi {customerName}, your order #{orderNumber} status: {status}. {additionalInfo}',
      variables: [
        {
          key: 'customerName',
          type: 'string',
          required: true,
          description: 'Customer full name',
          example: 'Jane Doe',
          validation: {
            minLength: 2,
            maxLength: 50
          }
        },
        {
          key: 'orderNumber',
          type: 'string',
          required: true,
          description: 'Order identifier',
          example: 'ORD-12345',
          validation: {
            pattern: '^ORD-\\d+$'
          }
        },
        {
          key: 'status',
          type: 'string',
          required: true,
          description: 'Order status',
          example: 'shipped',
          validation: {
            allowedValues: ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
          }
        },
        {
          key: 'additionalInfo',
          type: 'string',
          required: false,
          description: 'Additional information',
          example: 'Track at: https://track.example.com/12345'
        }
      ],
      organizationId: 'org_123',
      description: 'Custom template for order status updates',
      tags: ['order', 'status', 'custom']
    });
    
    if (orderStatusTemplate) {
      console.log(`✅ Created custom template: ${orderStatusTemplate.name}`);
      console.log(`🆔 Template ID: ${orderStatusTemplate.id}`);
    }
    
    // Create a custom email welcome template
    const emailTemplate = await templateManager.createCustomTemplate({
      name: 'Custom Welcome Email',
      type: 'EMAIL',
      category: 'NOTIFICATION',
      subject: 'Welcome to {companyName}, {userName}!',
      content: `
        <h1>Welcome {userName}!</h1>
        <p>Thank you for joining {companyName}. We're excited to have you on board!</p>
        <p>Your account details:</p>
        <ul>
          <li>Email: {userEmail}</li>
          <li>Account Type: {accountType}</li>
          <li>Member Since: {joinDate}</li>
        </ul>
        <p>Get started by visiting your dashboard: {dashboardUrl}</p>
        <p>Best regards,<br>The {companyName} Team</p>
      `,
      variables: [
        {
          key: 'userName',
          type: 'string',
          required: true,
          description: 'User display name',
          example: 'John Smith'
        },
        {
          key: 'userEmail',
          type: 'email',
          required: true,
          description: 'User email address',
          example: 'john.smith@example.com'
        },
        {
          key: 'companyName',
          type: 'string',
          required: true,
          description: 'Company name',
          example: 'Skira Technologies'
        },
        {
          key: 'accountType',
          type: 'string',
          required: true,
          description: 'Account type',
          example: 'Premium',
          validation: {
            allowedValues: ['Basic', 'Premium', 'Enterprise']
          }
        },
        {
          key: 'joinDate',
          type: 'date',
          required: true,
          description: 'Account creation date',
          example: '2024-01-15'
        },
        {
          key: 'dashboardUrl',
          type: 'url',
          required: true,
          description: 'Dashboard URL',
          example: 'https://app.example.com/dashboard'
        }
      ],
      organizationId: 'org_123',
      description: 'Custom welcome email for new users',
      tags: ['welcome', 'email', 'onboarding']
    });
    
    if (emailTemplate) {
      console.log(`✅ Created email template: ${emailTemplate.name}`);
    }
    
  } catch (error) {
    console.error('❌ Error creating custom templates:', error);
  }
}

/**
 * Example 5: Update templates and get statistics
 */
async function updateTemplatesAndStats() {
  console.log('\n🔄 Updating Templates and Getting Statistics...');
  
  try {
    // Find a custom template to update
    const templates = await templateManager.listTemplates({
      organizationId: 'org_123'
    });
    
    if (templates.length > 0) {
      const template = templates[0];
      console.log(`🔄 Updating template: ${template.name}`);
      
      // Update the template
      const updated = await templateManager.updateCustomTemplate(template.id!, {
        content: template.content + ' Updated content!',
        tags: [...(template.tags || []), 'updated'],
        isActive: true
      });
      
      if (updated) {
        console.log(`✅ Template updated to version ${updated.version}`);
      }
    }
    
    // Get template statistics
    const stats = await templateManager.getTemplateStatistics('otp_login');
    if (stats) {
      console.log('\n📊 Template Statistics:');
      console.log(`   📄 Template: otp_login`);
      console.log(`   📈 Total Sent: ${stats.totalSent}`);
      console.log(`   ✅ Success Rate: ${stats.successRate}%`);
      console.log(`   🕐 Last Used: ${stats.lastUsed}`);
      console.log(`   ⚡ Avg Processing Time: ${stats.avgProcessingTime}ms`);
      console.log(`   ❌ Error Count: ${stats.errorCount}`);
    }
    
  } catch (error) {
    console.error('❌ Error updating templates or getting stats:', error);
  }
}

/**
 * Example 6: Advanced template search and validation
 */
async function advancedTemplateFeatures() {
  console.log('\n🔍 Advanced Template Features...');
  
  try {
    // Search templates by tags
    const marketingTemplates = await templateManager.listTemplates({
      tags: ['marketing', 'promotional'],
      includeRegistry: true
    });
    
    console.log(`🎯 Found ${marketingTemplates.length} marketing templates`);
    
    // Search templates by multiple criteria
    const transactionalSMS = await templateManager.listTemplates({
      type: 'SMS',
      category: 'TRANSACTIONAL',
      includeRegistry: true
    });
    
    console.log(`💳 Found ${transactionalSMS.length} transactional SMS templates`);
    
    // Complex validation example
    if (transactionalSMS.length > 0) {
      const template = transactionalSMS[0];
      
      // Test with invalid data
      const invalidValidation = templateManager.validateTemplateVariables(template, {
        // Missing required variables or invalid formats
      });
      
      console.log(`❌ Invalid data validation: ${invalidValidation.isValid ? 'Passed' : 'Failed'}`);
      if (!invalidValidation.isValid) {
        console.log('   Errors:');
        invalidValidation.errors.forEach(error => console.log(`     - ${error}`));
      }
      
      // Test with valid data
      const validData: Record<string, string> = {};
      template.variables.forEach(variable => {
        if (variable.required) {
          validData[variable.key] = variable.example;
        }
      });
      
      const validValidation = templateManager.validateTemplateVariables(template, validData);
      console.log(`✅ Valid data validation: ${validValidation.isValid ? 'Passed' : 'Failed'}`);
    }
    
  } catch (error) {
    console.error('❌ Error in advanced features:', error);
  }
}

/**
 * Main execution function
 */
async function runExamples() {
  console.log('🚀 Template Management System Examples');
  console.log('=====================================\n');
  
  try {
    // Run all examples
    await initializeTemplateSystem();
    await useTemplatesWithValidation();
    await listAndFilterTemplates();
    await createCustomTemplates();
    await updateTemplatesAndStats();
    await advancedTemplateFeatures();
    
    console.log('\n✅ All examples completed successfully!');
    console.log('\n📚 Next Steps:');
    console.log('   1. Run the interactive template entry: ./scripts/run-template-entry.ps1');
    console.log('   2. Check the documentation: docs/TEMPLATE_MANAGEMENT_SYSTEM.md');
    console.log('   3. Integrate template management into your application');
    
  } catch (error) {
    console.error('❌ Example execution failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Export for use in other files
export {
  initializeTemplateSystem,
  useTemplatesWithValidation,
  listAndFilterTemplates,
  createCustomTemplates,
  updateTemplatesAndStats,
  advancedTemplateFeatures,
  runExamples
};

// Run examples if this file is executed directly
if (require.main === module) {
  runExamples().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}
