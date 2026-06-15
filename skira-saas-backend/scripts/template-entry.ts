/**
 * @fileoverview Template Entry Script - Database Only
 * @description Easy interface for adding new SMS and Email templates directly to the database
 * @author Skira Team
 */

import { PrismaClient, NotificationType, TemplateCategory } from '@prisma/client';
import * as readline from 'readline';

interface TemplateVariable {
  key: string;
  name: string;
  type: 'string' | 'number' | 'email' | 'phone' | 'url' | 'date' | 'boolean';
  required: boolean;
  description: string;
  example: string;
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    allowedValues?: string[];
    numericRange?: { min: number; max: number };
  };
}

interface NewTemplateData {
  name: string;
  type: NotificationType;
  category: TemplateCategory;
  subject?: string;
  content: string;
  description?: string;
  variables: TemplateVariable[];
  tags?: string[];
  externalId?: string;
  organizationId?: string;
  teamId?: string;
}

class TemplateEntryManager {
  private rl: readline.Interface;
  private prisma: PrismaClient;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    this.prisma = new PrismaClient();
  }

  /**
   * Main entry point
   */
  async run(): Promise<void> {
    console.log('\n🔧 Template Entry Manager (Database Only)');
    console.log('==========================================');
    console.log('Add new SMS or Email templates directly to database!\n');

    try {
      const action = await this.askQuestion('Choose action: (1) Add Template, (2) List Templates, (3) Exit: ');
      
      switch (action) {
        case '1':
          await this.addNewTemplate();
          break;
        case '2':
          await this.listExistingTemplates();
          break;
        case '3':
          console.log('👋 Goodbye!');
          break;
        default:
          console.log('❌ Invalid option');
      }
    } catch (error) {
      console.error('❌ Error:', error);
    } finally {
      this.rl.close();
      await this.prisma.$disconnect();
    }
  }

  /**
   * Add new template to database
   */
  private async addNewTemplate(): Promise<void> {
    console.log('\n📝 Creating New Template');
    console.log('========================\n');

    const templateData: NewTemplateData = {
      name: await this.askQuestion('Template Name (e.g., Order Shipped Notification): '),
      type: await this.askQuestion('Type (SMS/EMAIL): ') as NotificationType,
      category: await this.askQuestion('Category (AUTH/MARKETING/TRANSACTIONAL/SYSTEM/SUPPORT): ') as TemplateCategory,
      content: await this.askQuestion('Template Content (use {variableName} for variables): '),
      description: await this.askQuestion('Description: '),
      variables: [],
      tags: [],
      organizationId: await this.askQuestion('Organization ID (optional): ') || undefined,
      teamId: await this.askQuestion('Team ID (optional): ') || undefined,
      externalId: await this.askQuestion('External Service Template ID (optional): ') || undefined
    };

    // Add subject for email templates
    if (templateData.type === 'EMAIL') {
      templateData.subject = await this.askQuestion('Email Subject: ');
    }

    // Add variables
    await this.addVariables(templateData);

    // Add tags
    const tagsInput = await this.askQuestion('Tags (comma-separated): ');
    templateData.tags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag);

    // Save to database
    const savedTemplate = await this.saveTemplateToDatabase(templateData);
    
    if (savedTemplate) {
      console.log('\n✅ Template added successfully!');
      console.log(`📄 Template ID: ${savedTemplate.id}`);
      console.log(`📋 Template Name: ${savedTemplate.name}`);
      console.log(`💾 Saved to database`);
    }
  }

  /**
   * Add variables to template
   */
  private async addVariables(templateData: NewTemplateData): Promise<void> {
    console.log('\n🔧 Adding Variables');
    console.log('===================');

    while (true) {
      const addVariable = await this.askQuestion('\nAdd variable? (y/n): ');
      if (addVariable.toLowerCase() !== 'y') break;

      const variable = await this.createVariable();
      templateData.variables.push(variable);
      console.log(`✅ Added variable: ${variable.key}`);
    }
  }

  /**
   * Create a single variable with validation
   */
  private async createVariable(): Promise<TemplateVariable> {
    const key = await this.askQuestion('Variable key (e.g., userName): ');
    const variable: TemplateVariable = {
      key,
      name: key,
      type: await this.askQuestion('Type (string/number/email/phone/url/date/boolean): ') as any,
      required: (await this.askQuestion('Required? (y/n): ')).toLowerCase() === 'y',
      description: await this.askQuestion('Description: '),
      example: await this.askQuestion('Example value: ')
    };

    // Add validation if requested
    const addValidation = await this.askQuestion('Add validation rules? (y/n): ');
    if (addValidation.toLowerCase() === 'y') {
      variable.validation = await this.createValidation(variable.type);
    }

    return variable;
  }

  /**
   * Create validation rules based on variable type
   */
  private async createValidation(type: string): Promise<TemplateVariable['validation']> {
    const validation: TemplateVariable['validation'] = {};

    if (type === 'string') {
      await this.addStringValidation(validation);
    } else if (type === 'number') {
      await this.addNumberValidation(validation);
    }

    return validation;
  }

  /**
   * Add string validation rules
   */
  private async addStringValidation(validation: any): Promise<void> {
    const minLength = await this.askQuestion('Min length (optional): ');
    const maxLength = await this.askQuestion('Max length (optional): ');
    const pattern = await this.askQuestion('Regex pattern (optional): ');
    const allowedValues = await this.askQuestion('Allowed values (comma-separated, optional): ');

    if (minLength) validation.minLength = parseInt(minLength);
    if (maxLength) validation.maxLength = parseInt(maxLength);
    if (pattern) validation.pattern = pattern;
    if (allowedValues) {
      validation.allowedValues = allowedValues.split(',').map(v => v.trim()).filter(v => v);
    }
  }

  /**
   * Add number validation rules
   */
  private async addNumberValidation(validation: any): Promise<void> {
    const min = await this.askQuestion('Min value (optional): ');
    const max = await this.askQuestion('Max value (optional): ');

    if (min || max) {
      validation.numericRange = {
        min: min ? parseInt(min) : 0,
        max: max ? parseInt(max) : 999999
      };
    }
  }

  /**
   * Save template to database
   */
  private async saveTemplateToDatabase(templateData: NewTemplateData): Promise<any> {
    try {
      const template = await this.prisma.notificationTemplate.create({
        data: {
          name: templateData.name,
          type: templateData.type,
          category: templateData.category,
          subject: templateData.subject,
          content: templateData.content,
          variables: templateData.variables as any,
          isActive: true,
          version: 1,
          organizationId: templateData.organizationId,
          teamId: templateData.teamId,
          createdBy: 'template-entry-cli'
        }
      });

      return template;
    } catch (error) {
      console.error('❌ Error saving template to database:', error);
      return null;
    }
  }

  /**
   * List existing templates from database
   */
  private async listExistingTemplates(): Promise<void> {
    try {
      const templates = await this.prisma.notificationTemplate.findMany({
        select: {
          id: true,
          name: true,
          type: true,
          category: true,
          isActive: true,
          createdAt: true,
          organizationId: true
        },
        orderBy: { createdAt: 'desc' }
      });

      if (templates.length === 0) {
        console.log('📋 No templates found in database');
        return;
      }

      console.log('\n📋 Existing Templates');
      console.log('====================');
      
      templates.forEach((template, index) => {
        const status = template.isActive ? '✅' : '❌';
        const org = template.organizationId ? ` (Org: ${template.organizationId})` : '';
        console.log(`${index + 1}. ${status} ${template.name} [${template.type}/${template.category}]${org}`);
        console.log(`   ID: ${template.id}`);
        console.log(`   Created: ${template.createdAt.toLocaleDateString()}`);
        console.log('');
      });

      console.log(`📄 Total: ${templates.length} templates`);
      console.log(`� Source: Database`);

    } catch (error) {
      console.error('❌ Error listing templates:', error);
    }
  }

  /**
   * Ask question and wait for answer
   */
  private askQuestion(question: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(question, (answer) => {
        resolve(answer.trim());
      });
    });
  }
}

// Run the script
if (require.main === module) {
  const manager = new TemplateEntryManager();
  manager.run().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

export default TemplateEntryManager;
