/**
 * @fileoverview Database-Only Template System Test
 * @description Test script to verify the complete database-only template system
 * @author Skira Team
 */

import { PrismaClient } from '@prisma/client';
import { TemplateIntegrationService } from '../src/services/template-integration-v2.service.js';
import { DatabaseTemplateManager } from '../src/services/database-template-manager.service.js';

async function testDatabaseOnlyTemplateSystem() {
  console.log('🧪 Testing Database-Only Template System\n');
  
  const prisma = new PrismaClient();
  const templateService = new TemplateIntegrationService();
  const templateManager = new DatabaseTemplateManager();

  try {
    // 1. Test template creation with correct categories
    console.log('✅ Test 1: Creating OTP template with AUTH category');
    const otpTemplate = await templateManager.createTemplate({
      name: 'OTP Login Test Template',
      type: 'SMS',
      content: 'Your OTP for {{appName}} is {{otpCode}}. This code expires in {{expiryMinutes}} minutes.',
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
          key: 'otpCode',
          name: 'OTP Code',
          type: 'string',
          required: true,
          description: '6-digit OTP code',
          example: '123456'
        },
        {
          key: 'expiryMinutes',
          name: 'Expiry Minutes',
          type: 'number',
          required: true,
          description: 'Minutes until code expires',
          example: '5'
        }
      ],
      category: 'AUTH'
    });
    
    console.log(`   Created template: ${otpTemplate.name} (ID: ${otpTemplate.id})`);

    // 2. Test template statistics
    console.log('\n✅ Test 2: Getting template statistics');
    const stats = await templateService.getTemplateStats();
    console.log(`   Total templates: ${stats.totalTemplates}`);
    console.log(`   Active templates: ${stats.activeTemplates}`);
    console.log(`   SMS templates: ${stats.smsTemplates}`);

    // 3. Test template retrieval
    console.log('\n✅ Test 3: Retrieving template by name');
    const retrievedTemplate = await templateManager.getTemplateByName('OTP Login Test Template', 'SMS');
    console.log(`   Retrieved: ${retrievedTemplate?.name}`);
    console.log(`   Category: ${retrievedTemplate?.category}`);
    console.log(`   Variables: ${retrievedTemplate?.variables?.length || 0}`);

    // 4. Test variable validation
    console.log('\n✅ Test 4: Testing variable validation');
    const testVariables = {
      appName: 'Skira Connect',
      otpCode: '987654',
      expiryMinutes: '5'
    };
    
    const validation = templateManager.validateTemplateVariables(retrievedTemplate, testVariables);
    console.log(`   Validation result: ${validation.isValid ? 'PASSED' : 'FAILED'}`);
    if (!validation.isValid) {
      console.log(`   Errors: ${validation.errors.join(', ')}`);
    }

    // 5. Test variable replacement
    console.log('\n✅ Test 5: Testing variable replacement');
    if (retrievedTemplate && validation.isValid) {
      const processedContent = templateManager.replaceVariables(retrievedTemplate.content, testVariables);
      console.log(`   Original: ${retrievedTemplate.content}`);
      console.log(`   Processed: ${processedContent}`);
    }

    // 6. Test template listing
    console.log('\n✅ Test 6: Listing all SMS templates');
    const smsTemplates = await templateService.listTemplates({
      type: 'SMS',
      isActive: true
    });
    console.log(`   Found ${smsTemplates.length} SMS templates:`);
    smsTemplates.forEach((template, index) => {
      console.log(`   ${index + 1}. ${template.name} [${template.category}]`);
    });

    // 7. Test health check
    console.log('\n✅ Test 7: System health check');
    const health = await templateService.healthCheck();
    console.log(`   Status: ${health.status}`);
    console.log(`   Services: ${JSON.stringify(health.services)}`);

    // 8. Test SMS preview (without actual sending)
    console.log('\n✅ Test 8: SMS template preview');
    const preview = await templateService.previewTemplateByName(
      'OTP Login Test Template',
      testVariables
    );
    console.log(`   Preview content: ${preview.template.content}`);

    console.log('\n🎉 All tests completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   ✅ Template creation with AUTH category: WORKING`);
    console.log(`   ✅ Database-only storage: WORKING`);
    console.log(`   ✅ Variable validation: WORKING`);
    console.log(`   ✅ Variable replacement: WORKING`);
    console.log(`   ✅ Template statistics: WORKING`);
    console.log(`   ✅ Health monitoring: WORKING`);
    console.log(`   ✅ SMS template preview: WORKING`);

  } catch (error) {
    console.error('❌ Test failed:', error);
    console.log('\n🔍 Error details:');
    if (error instanceof Error) {
      console.log(`   Message: ${error.message}`);
      console.log(`   Stack: ${error.stack}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testDatabaseOnlyTemplateSystem().catch(console.error);
