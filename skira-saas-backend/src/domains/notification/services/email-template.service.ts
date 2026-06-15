import { prisma } from '../../../lib/prisma';
import { logger } from '../../../lib/logger';
import { Config } from '../../../config';
import { TemplateCategory, NotificationType } from '@prisma/client';

export interface EmailTemplateData {
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  variables: string[];
  category: TemplateCategory;
  isActive?: boolean;
  description?: string;
  organizationId?: string;
  createdBy: string;
}

export interface TemplateVariable {
  name: string;
  description: string;
  required: boolean;
  defaultValue?: string;
  type: 'string' | 'number' | 'date' | 'boolean' | 'url';
}

export interface ProcessedTemplate {
  subject: string;
  htmlContent: string;
  textContent: string;
  variables: Record<string, any>;
}

class EmailTemplateService {
  /**
   * Create a new email template
   */
  async createTemplate(templateData: EmailTemplateData) {
    try {
      // Validate template data
      this.validateTemplateData(templateData);

      // Check if template with same name exists
      const existingTemplate = await prisma.notificationTemplate.findFirst({
        where: {
          name: templateData.name,
          type: NotificationType.EMAIL,
          organizationId: templateData.organizationId || null,
          isActive: true,
        },
      });

      if (existingTemplate) {
        throw new Error(`Template '${templateData.name}' already exists`);
      }

      const template = await prisma.notificationTemplate.create({
        data: {
          name: templateData.name,
          type: NotificationType.EMAIL,
          category: templateData.category,
          subject: templateData.subject,
          content: templateData.htmlContent,
          variables: templateData.variables,
          isActive: templateData.isActive ?? true,
          organizationId: templateData.organizationId || null,
          createdBy: templateData.createdBy,
        },
        include: {
          creator: {
            select: { id: true, fullName: true, email: true },
          },
          organization: {
            select: { id: true, name: true },
          },
        },
      });

      logger.info('Email template created successfully', {
        templateId: template.id,
        templateName: template.name,
        organizationId: template.organizationId || undefined,
      });

      return {
        success: true,
        data: template,
      };
    } catch (error) {
      logger.error('Failed to create email template', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateName: templateData.name,
        organizationId: templateData.organizationId,
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create template',
      };
    }
  }

  /**
   * Get all email templates with filtering
   */
  async getTemplates(filters?: {
    organizationId?: string;
    category?: TemplateCategory;
    isActive?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    try {
      const where: any = {
        type: NotificationType.EMAIL,
        ...(filters?.organizationId && { organizationId: filters.organizationId }),
        ...(filters?.category && { category: filters.category }),
        ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
        ...(filters?.search && {
          OR: [
            { name: { contains: filters.search, mode: 'insensitive' } },
            { description: { contains: filters.search, mode: 'insensitive' } },
          ],
        }),
      };

      const [templates, total] = await Promise.all([
        prisma.notificationTemplate.findMany({
          where,
          include: {
            creator: {
              select: { id: true, fullName: true, email: true },
            },
            organization: {
              select: { id: true, name: true },
            },
            _count: {
              select: {
                notifications: true,
                deliveries: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: filters?.limit || 50,
          skip: filters?.offset || 0,
        }),
        prisma.notificationTemplate.count({ where }),
      ]);

      return {
        success: true,
        data: {
          templates,
          pagination: {
            total,
            limit: filters?.limit || 50,
            offset: filters?.offset || 0,
          },
        },
      };
    } catch (error) {
      logger.error('Failed to fetch email templates', {
        error: error instanceof Error ? error.message : 'Unknown error',
        filters,
      });

      return {
        success: false,
        error: 'Failed to fetch templates',
      };
    }
  }

  /**
   * Get a specific email template by ID
   */
  async getTemplateById(templateId: string, organizationId?: string) {
    try {
      const template = await prisma.notificationTemplate.findFirst({
        where: {
          id: templateId,
          type: NotificationType.EMAIL,
          ...(organizationId && { organizationId }),
        },
        include: {
          creator: {
            select: { id: true, fullName: true, email: true },
          },
          organization: {
            select: { id: true, name: true },
          },
          _count: {
            select: {
              notifications: true,
              deliveries: true,
            },
          },
        },
      });

      if (!template) {
        return {
          success: false,
          error: 'Template not found',
        };
      }

      return {
        success: true,
        data: template,
      };
    } catch (error) {
      logger.error('Failed to fetch email template', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateId,
        organizationId,
      });

      return {
        success: false,
        error: 'Failed to fetch template',
      };
    }
  }

  /**
   * Update an email template
   */
  async updateTemplate(
    templateId: string,
    updates: Partial<EmailTemplateData>,
    organizationId?: string,
  ) {
    try {
      // Check if template exists and user has access
      const existingTemplate = await prisma.notificationTemplate.findFirst({
        where: {
          id: templateId,
          type: NotificationType.EMAIL,
          ...(organizationId && { organizationId }),
        },
      });

      if (!existingTemplate) {
        return {
          success: false,
          error: 'Template not found or access denied',
        };
      }

      // Validate updates if provided
      if (updates.name || updates.subject || updates.htmlContent) {
        this.validateTemplateData({
          name: updates.name || existingTemplate.name,
          subject: updates.subject || existingTemplate.subject || '',
          htmlContent: updates.htmlContent || existingTemplate.content,
          textContent: '',
          variables: updates.variables || (existingTemplate.variables as string[]),
          category: updates.category || existingTemplate.category,
          createdBy: existingTemplate.createdBy,
        });
      }

      const updatedTemplate = await prisma.notificationTemplate.update({
        where: { id: templateId },
        data: {
          ...(updates.name && { name: updates.name }),
          ...(updates.subject && { subject: updates.subject }),
          ...(updates.htmlContent && { content: updates.htmlContent }),
          ...(updates.variables && { variables: updates.variables }),
          ...(updates.category && { category: updates.category }),
          ...(updates.description && { description: updates.description }),
          ...(updates.isActive !== undefined && { isActive: updates.isActive }),
        },
        include: {
          creator: {
            select: { id: true, fullName: true, email: true },
          },
          organization: {
            select: { id: true, name: true },
          },
        },
      });

      logger.info('Email template updated successfully', {
        templateId: updatedTemplate.id,
        templateName: updatedTemplate.name,
        organizationId: updatedTemplate.organizationId || undefined,
      });

      return {
        success: true,
        data: updatedTemplate,
      };
    } catch (error) {
      logger.error('Failed to update email template', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateId,
        organizationId,
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update template',
      };
    }
  }

  /**
   * Delete an email template
   */
  async deleteTemplate(templateId: string, organizationId?: string) {
    try {
      // Check if template exists and user has access
      const existingTemplate = await prisma.notificationTemplate.findFirst({
        where: {
          id: templateId,
          type: NotificationType.EMAIL,
          ...(organizationId && { organizationId }),
        },
      });

      if (!existingTemplate) {
        return {
          success: false,
          error: 'Template not found or access denied',
        };
      }

      // Check if template is being used
      const usageCount = await prisma.notification.count({
        where: { templateId },
      });

      if (usageCount > 0) {
        return {
          success: false,
          error: `Cannot delete template. It is being used by ${usageCount} notifications.`,
        };
      }

      await prisma.notificationTemplate.delete({
        where: { id: templateId },
      });

      logger.info('Email template deleted successfully', {
        templateId,
        templateName: existingTemplate.name,
        organizationId: existingTemplate.organizationId || undefined,
      });

      return {
        success: true,
        message: 'Template deleted successfully',
      };
    } catch (error) {
      logger.error('Failed to delete email template', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateId,
        organizationId,
      });

      return {
        success: false,
        error: 'Failed to delete template',
      };
    }
  }

  /**
   * Process a template with variables
   */
  async processTemplate(
    templateName: string,
    variables: Record<string, any>,
    organizationId?: string,
  ): Promise<ProcessedTemplate | null> {
    try {
      const template = await prisma.notificationTemplate.findFirst({
        where: {
          name: templateName,
          type: NotificationType.EMAIL,
          isActive: true,
          ...(organizationId && { organizationId }),
        },
      });

      if (!template) {
        logger.warn('Email template not found', {
          templateName,
          organizationId,
        });
        return null;
      }

      // Validate required variables
      const missingVariables = (template.variables as string[]).filter(
        (varName: string) => !variables[varName] && !this.hasDefaultValue(varName),
      );

      if (missingVariables.length > 0) {
        logger.error('Missing required template variables', {
          templateName,
          missingVariables,
          providedVariables: Object.keys(variables),
        });
        throw new Error(`Missing required variables: ${missingVariables.join(', ')}`);
      }

      // Process template with variables
      const processedSubject = this.processTemplateContent(template.subject || '', variables);
      const processedHtmlContent = this.processTemplateContent(template.content, variables);
      const processedTextContent = this.htmlToText(processedHtmlContent);

      return {
        subject: processedSubject,
        htmlContent: processedHtmlContent,
        textContent: processedTextContent,
        variables,
      };
    } catch (error) {
      logger.error('Failed to process email template', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateName,
        organizationId,
        variables: Object.keys(variables),
      });

      throw error;
    }
  }

  /**
   * Get template statistics
   */
  async getTemplateStats(templateId: string, organizationId?: string) {
    try {
      const [template, notifications, deliveries] = await Promise.all([
        prisma.notificationTemplate.findFirst({
          where: {
            id: templateId,
            type: NotificationType.EMAIL,
            ...(organizationId && { organizationId }),
          },
        }),
        prisma.notification.findMany({
          where: { templateId },
          select: { status: true, createdAt: true },
        }),
        prisma.notificationDelivery.findMany({
          where: { templateId },
          select: { status: true, cost: true, deliveredAt: true },
        }),
      ]);

      if (!template) {
        return {
          success: false,
          error: 'Template not found',
        };
      }

      const stats = {
        totalNotifications: notifications.length,
        sentNotifications: notifications.filter(n => n.status === 'SENT').length,
        failedNotifications: notifications.filter(n => n.status === 'FAILED').length,
        totalDeliveries: deliveries.length,
        successfulDeliveries: deliveries.filter(d => d.status === 'SENT').length,
        failedDeliveries: deliveries.filter(d => d.status === 'FAILED').length,
        totalCost: deliveries.reduce((sum, d) => sum + Number(d.cost || 0), 0),
        averageDeliveryTime: this.calculateAverageDeliveryTime(deliveries),
      };

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      logger.error('Failed to get template statistics', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateId,
        organizationId,
      });

      return {
        success: false,
        error: 'Failed to get template statistics',
      };
    }
  }

  /**
   * Validate template data
   */
  private validateTemplateData(templateData: EmailTemplateData) {
    if (!templateData.name || templateData.name.trim().length === 0) {
      throw new Error('Template name is required');
    }

    if (!templateData.subject || templateData.subject.trim().length === 0) {
      throw new Error('Template subject is required');
    }

    if (!templateData.htmlContent || templateData.htmlContent.trim().length === 0) {
      throw new Error('Template HTML content is required');
    }

    if (!templateData.variables || !Array.isArray(templateData.variables)) {
      throw new Error('Template variables must be an array');
    }

    // Validate variable names in content
    const contentVariables = this.extractVariablesFromContent(templateData.htmlContent);
    const subjectVariables = this.extractVariablesFromContent(templateData.subject);

    const allVariables = [...new Set([...contentVariables, ...subjectVariables])];
    const missingVariables = allVariables.filter(v => !templateData.variables.includes(v));

    if (missingVariables.length > 0) {
      throw new Error(
        `Variables used in template but not declared: ${missingVariables.join(', ')}`,
      );
    }
  }

  /**
   * Extract variables from template content
   */
  private extractVariablesFromContent(content: string): string[] {
    const variableRegex = /\{\{(\w+)\}\}/g;
    const variables: string[] = [];
    let match;

    while ((match = variableRegex.exec(content)) !== null) {
      if (match[1]) {
        variables.push(match[1]);
      }
    }

    return [...new Set(variables)];
  }

  /**
   * Process template content with variables
   */
  private processTemplateContent(content: string, variables: Record<string, any>): string {
    let processed = content;

    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      processed = processed.replace(new RegExp(placeholder, 'g'), String(value));
    });

    return processed;
  }

  /**
   * Convert HTML to plain text
   */
  private htmlToText(html: string): string {
    return html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<p[^>]*>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/\n\s*\n/g, '\n')
      .trim();
  }

  /**
   * Check if variable has default value
   */
  private hasDefaultValue(variableName: string): boolean {
    const defaultValues: Record<string, any> = {
      ORGANIZATION_NAME: 'Your Organization',
      USER_NAME: 'User',
      CURRENT_DATE: new Date().toLocaleDateString(),
      CURRENT_TIME: new Date().toLocaleTimeString(),
      SITE_URL: Config.CORS_ORIGIN,
    };

    return Object.hasOwn(defaultValues, variableName);
  }

  /**
   * Calculate average delivery time
   */
  private calculateAverageDeliveryTime(deliveries: Array<{ deliveredAt: Date | null }>): number {
    const successfulDeliveries = deliveries.filter(d => d.deliveredAt);

    if (successfulDeliveries.length === 0) {
      return 0;
    }

    const totalTime = successfulDeliveries.reduce((sum, _delivery) => {
      // This is a simplified calculation - in real implementation,
      // you'd need to track when the notification was created
      return sum + 1000; // Assuming 1 second average
    }, 0);

    return totalTime / successfulDeliveries.length;
  }

  /**
   * Get predefined template variables
   */
  getPredefinedVariables(): TemplateVariable[] {
    return [
      {
        name: 'USER_NAME',
        description: 'Full name of the user',
        required: true,
        type: 'string',
      },
      {
        name: 'USER_EMAIL',
        description: 'Email address of the user',
        required: true,
        type: 'string',
      },
      {
        name: 'ORGANIZATION_NAME',
        description: 'Name of the organization',
        required: true,
        type: 'string',
      },
      {
        name: 'ORGANIZATION_ID',
        description: 'Unique identifier of the organization',
        required: false,
        type: 'string',
      },
      {
        name: 'INVITER_NAME',
        description: 'Name of the person sending the invitation',
        required: false,
        type: 'string',
      },
      {
        name: 'INVITATION_URL',
        description: 'URL for accepting the invitation',
        required: false,
        type: 'url',
      },
      {
        name: 'EXPIRES_AT',
        description: 'Expiration date of the invitation',
        required: false,
        type: 'date',
      },
      {
        name: 'CURRENT_DATE',
        description: 'Current date',
        required: false,
        defaultValue: new Date().toLocaleDateString(),
        type: 'date',
      },
      {
        name: 'SITE_URL',
        description: 'Main website URL',
        required: false,
        defaultValue: Config.CORS_ORIGIN,
        type: 'url',
      },
      {
        name: 'SUPPORT_EMAIL',
        description: 'Support email address',
        required: false,
        defaultValue: 'support@skira.tech',
        type: 'string',
      },
    ];
  }
}

export const emailTemplateService = new EmailTemplateService();
