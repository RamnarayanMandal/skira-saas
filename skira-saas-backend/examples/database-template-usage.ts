/**
 * @fileoverview Database-Only Template System Usage Examples
 * @description Complete examples of how to use the template management system
 * @author Skira Team
 */

import { TemplateIntegrationService } from '../src/services/template-integration-v2.service.js';
import { SMSTemplateService } from '../src/services/sms-template.service.js';
import { DatabaseTemplateManager } from '../src/services/database-template-manager.service.js';

/**
 * Example 1: Using the unified Template Integration Service
 */
async function exampleTemplateIntegration() {
  const templateService = new TemplateIntegrationService();

  try {
    // 1. Get template statistics
    console.log('=== Template Statistics ===');
    const stats = await templateService.getTemplateStats();
    console.log('Total Templates:', stats.totalTemplates);
    console.log('Active Templates:', stats.activeTemplates);
    console.log('SMS Templates:', stats.smsTemplates);
    console.log('Email Templates:', stats.emailTemplates);
    console.log('Push Templates:', stats.pushTemplates);

    // 2. Send SMS using template name
    console.log('\n=== Sending SMS with Template ===');
    const smsResult = await templateService.sendSMSByTemplateName(
      'OTP Login Template',
      '+1234567890',
      { 
        var1: '123456',
        organizationName: 'Skira Tech',
        appName: 'Skira App'
      },
      'org-123'
    );
    console.log('SMS Result:', smsResult);

    // 3. Send OTP directly
    console.log('\n=== Sending OTP ===');
    const otpResult = await templateService.sendOTP(
      '+1234567890',
      '654321',
      'org-123'
    );
    console.log('OTP Result:', otpResult);

    // 4. List all SMS templates
    console.log('\n=== Available SMS Templates ===');
    const smsTemplates = await templateService.listTemplates({
      type: 'SMS',
      isActive: true
    });
    smsTemplates.forEach(template => {
      console.log(`- ${template.name} (${template.id})`);
      console.log(`  Content: ${template.content.substring(0, 50)}...`);
    });

    // 5. Preview template
    console.log('\n=== Template Preview ===');
    if (smsTemplates.length > 0) {
      const preview = await templateService.previewTemplateByName(
        smsTemplates[0].name,
        { 
          var1: 'PREVIEW-CODE',
          organizationName: 'Demo Org'
        }
      );
      console.log('Preview:', preview.template.content);
    }

    // 6. Health check
    console.log('\n=== System Health Check ===');
    const health = await templateService.healthCheck();
    console.log('Health Status:', health.status);
    console.log('Services:', health.services);

  } catch (error) {
    console.error('Template Integration Example Error:', error);
  }
}

/**
 * Example 2: Direct SMS Template Service Usage
 */
async function exampleSMSService() {
  const smsService = new SMSTemplateService();

  try {
    console.log('\n=== Direct SMS Service Usage ===');
    
    // Send template message with variables
    const result = await smsService.sendTemplateMessage({
      templateName: 'OTP Login Template',
      mobile: '+1234567890',
      variables: [
        { key: 'var1', value: '999888', type: 'otp' },
        { key: 'organizationName', value: 'Skira Enterprise', type: 'string' }
      ],
      organizationId: 'enterprise-org',
      userId: 'user-123'
    });

    console.log('SMS Template Message Result:', result);

  } catch (error) {
    console.error('SMS Service Example Error:', error);
  }
}

/**
 * Example 3: Database Template Manager for Advanced Operations
 */
async function exampleDatabaseTemplateManager() {
  const templateManager = new DatabaseTemplateManager();

  try {
    console.log('\n=== Database Template Manager Usage ===');
    
    // 1. Create a new template
    console.log('Creating new template...');
    const newTemplate = await templateManager.createTemplate({
      name: 'Welcome SMS Template',
      type: 'SMS',
      content: 'Welcome to {{organizationName}}! Your account has been created successfully. Login at {{loginUrl}}',
      variables: [
        {
          key: 'organizationName',
          name: 'Organization Name',
          type: 'string',
          required: true,
          description: 'Name of the organization',
          example: 'Demo Corp'
        },
        {
          key: 'loginUrl',
          name: 'Login URL',
          type: 'url',
          required: true,
          description: 'URL for user login',
          example: 'https://app.demo.com/login'
        }
      ],
      category: 'AUTH',
      organizationId: 'demo-org'
    });
    console.log('Created Template:', newTemplate.name);

    // 2. Get template by name
    const template = await templateManager.getTemplateByName('Welcome SMS Template', 'SMS');
    console.log('Retrieved Template:', template?.name);

    // 3. Validate variables
    const validation = templateManager.validateTemplateVariables(template, {
      organizationName: 'Demo Company',
      loginUrl: 'https://app.demo.com/login'
    });
    console.log('Validation Result:', validation);

    // 4. Replace variables
    if (validation.isValid && template) {
      const processedContent = templateManager.replaceVariables(template.content, {
        organizationName: 'Demo Company',
        loginUrl: 'https://app.demo.com/login'
      });
      console.log('Processed Content:', processedContent);
    }

    // 5. Update template
    if (template) {
      await templateManager.updateTemplate(template.id, {
        content: 'Welcome to {{organizationName}}! Your account is ready. Login: {{loginUrl}} - Support: {{supportEmail}}',
        variables: [
          ...template.variables as any[],
          {
            key: 'supportEmail',
            name: 'Support Email',
            type: 'email',
            required: false,
            description: 'Support contact email',
            example: 'support@demo.com'
          }
        ]
      });
      console.log('Template updated successfully');
    }

  } catch (error) {
    console.error('Database Template Manager Example Error:', error);
  }
}

/**
 * Example 4: Complete Workflow - Create, Test, and Send
 */
async function exampleCompleteWorkflow() {
  const templateService = new TemplateIntegrationService();
  const templateManager = new DatabaseTemplateManager();

  try {
    console.log('\n=== Complete Template Workflow ===');
    
    // 1. Create password reset template
    const passwordResetTemplate = await templateManager.createTemplate({
      name: 'Password Reset SMS',
      type: 'SMS',
      content: 'Your password reset code for {{appName}} is: {{resetCode}}. This code expires in {{expiryMinutes}} minutes.',
      variables: [
        {
          key: 'appName',
          name: 'Application Name',
          type: 'string',
          required: true,
          description: 'Name of the application',
          example: 'Skira App'
        },
        {
          key: 'resetCode',
          name: 'Reset Code',
          type: 'string',
          required: true,
          description: '6-digit reset code',
          example: '123456',
          validation: {
            pattern: '^[0-9]{6}$',
            minLength: 6,
            maxLength: 6
          }
        },
        {
          key: 'expiryMinutes',
          name: 'Expiry Minutes',
          type: 'number',
          required: true,
          description: 'Minutes until code expires',
          example: '15'
        }
      ],
      category: 'AUTH'
    });

    console.log('Created Password Reset Template:', passwordResetTemplate.name);

    // 2. Test template validation
    const testVariables = {
      appName: 'Skira App',
      resetCode: '123456',
      expiryMinutes: '15'
    };

    const validation = templateManager.validateTemplateVariables(passwordResetTemplate, testVariables);
    console.log('Template Validation:', validation.isValid ? 'PASSED' : 'FAILED');
    
    if (!validation.isValid) {
      console.log('Validation Errors:', validation.errors);
      return;
    }

    // 3. Preview the template
    const preview = await templateService.previewTemplateByName(
      'Password Reset SMS',
      testVariables
    );
    console.log('Template Preview:', preview.template.content);

    // 4. Send the SMS
    const smsResult = await templateService.sendSMSByTemplateName(
      'Password Reset SMS',
      '+1234567890',
      testVariables,
      'demo-org'
    );
    
    console.log('SMS Sent:', smsResult.success ? 'SUCCESS' : 'FAILED');
    console.log('Message ID:', smsResult.messageId);

    // 5. Get final statistics
    const finalStats = await templateService.getTemplateStats();
    console.log('Final Template Count:', finalStats.totalTemplates);

  } catch (error) {
    console.error('Complete Workflow Example Error:', error);
  }
}

/**
 * Run all examples
 */
export async function runAllExamples() {
  console.log('🚀 Database-Only Template System Examples\n');
  
  await exampleTemplateIntegration();
  await exampleSMSService();
  await exampleDatabaseTemplateManager();
  await exampleCompleteWorkflow();
  
  console.log('\n✅ All examples completed!');
}
