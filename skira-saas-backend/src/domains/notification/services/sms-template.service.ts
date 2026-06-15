/**
 * @fileoverview SMS Template Management Service - Database Only
 * @description Centralized SMS template management with MSG91 integration and database-only storage
 * @author Skira Team
 */

import { externalLogger } from '../../../lib/logger';
import { PrismaClient } from '@prisma/client';
import { Config } from '../../../config';
import { SmsService } from './sms.service';

export interface SMSTemplateVariable {
  key: string;
  value: string;
  type?: 'string' | 'number' | 'date' | 'otp';
}

export interface SMSTemplateRequest {
  templateId?: string;
  templateName?: string;
  mobile: string;
  variables: SMSTemplateVariable[];
  organizationId?: string;
  teamId?: string;
  userId?: string;
}

export interface SMSTemplateConfig {
  id: string;
  name: string;
  content: string;
  variables: string[];
  msg91TemplateId: string;
  isActive: boolean;
  category: string;
}

export interface SendSMSResponse {
  success: boolean;
  messageId?: string;
  message: string;
  deliveryStatus?: string;
  timestamp: Date;
  formattedMobile?: string; // Added to show the formatted number
}

/**
 * SMS Template Management Service - Database Only
 * Provides centralized SMS template management with MSG91 integration
 */
export class SMSTemplateService {
  private readonly prisma: PrismaClient;
  private readonly smsService: SmsService;
  private readonly logger = externalLogger;

  constructor() {
    this.prisma = new PrismaClient({
      log: ['error'], // Only log errors, disable query logging
    });
    this.smsService = new SmsService();
  }

  /**
   * Validate and format phone number for MSG91 (Indian numbers)
   * Ensures +91 prefix is always present for 10-digit numbers
   */
  private validateAndFormatPhoneNumber(mobile: string): string {
    // Remove all spaces, hyphens, and other non-numeric characters except +
    const cleanedMobile = mobile.replace(/[\s\-()]/g, '');

    // Check various input formats and convert to +91XXXXXXXXXX
    if (/^\+91[1-9]\d{9}$/.test(cleanedMobile)) {
      // Already in correct format: +91XXXXXXXXXX
      return cleanedMobile;
    } else if (/^91[1-9]\d{9}$/.test(cleanedMobile)) {
      // Format: 91XXXXXXXXXX -> +91XXXXXXXXXX
      return `+${cleanedMobile}`;
    } else if (/^[1-9]\d{9}$/.test(cleanedMobile)) {
      // Format: XXXXXXXXXX (10 digits) -> +91XXXXXXXXXX
      return `+91${cleanedMobile}`;
    } else if (/^0[1-9]\d{9}$/.test(cleanedMobile)) {
      // Format: 0XXXXXXXXXX (11 digits with leading 0) -> +91XXXXXXXXXX
      return `+91${cleanedMobile.substring(1)}`;
    } else {
      // Invalid format
      throw new Error(
        `Invalid Indian mobile number format: ${mobile}. ` +
          'Expected 10-digit number (will be prefixed with +91) or number with +91 prefix.',
      );
    }
  }

  /**
   * Send SMS using template
   */
  async sendTemplateMessage(request: SMSTemplateRequest): Promise<SendSMSResponse> {
    try {
      this.logger.info('Sending SMS template message');

      // Validate and format phone number for MSG91
      const formattedMobile = this.validateAndFormatPhoneNumber(request.mobile);
      this.logger.info('Phone number validated and formatted for MSG91');

      // Get template configuration
      const template = await this.getTemplate(request.templateId, request.templateName);
      if (!template) {
        return {
          success: false,
          message: 'Template not found',
          timestamp: new Date(),
        };
      }

      // Validate template is active
      if (!template.isActive) {
        return {
          success: false,
          message: 'Template is inactive',
          timestamp: new Date(),
        };
      }

      // Process content with variable replacement
      const processedContent = this.replaceVariables(template.content, request.variables);

      // Send SMS using formatted mobile number
      const smsResponse = await this.smsService.sendCustomMessage(
        formattedMobile,
        processedContent,
      );

      // Log notification to database
      await this.logNotification(request, template, smsResponse);

      return {
        success: smsResponse.success,
        messageId: smsResponse.data?.requestId,
        message: smsResponse.message,
        deliveryStatus: 'SENT',
        timestamp: new Date(),
        formattedMobile: formattedMobile,
      };
    } catch (error) {
      this.logger.error('Error sending SMS template message', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send SMS',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Send OTP using default template
   */
  async sendOTPMessage(
    mobile: string,
    otpCode: string,
    organizationId?: string,
  ): Promise<SendSMSResponse> {
    try {
      // Validate and format phone number for MSG91
      const formattedMobile = this.validateAndFormatPhoneNumber(mobile);

      // Prepare the request data, filtering out undefined values
      const requestData: any = {
        templateName: 'OTP Login Template',
        mobile: formattedMobile,
        variables: [{ key: 'var1', value: otpCode, type: 'otp' }],
      };

      if (organizationId !== undefined) {
        requestData.organizationId = organizationId;
      }

      return this.sendTemplateMessage(requestData);
    } catch (error) {
      this.logger.error('Error in sendOTPMessage', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send OTP SMS',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Get template by ID or name from database only
   */
  private async getTemplate(
    templateId?: string,
    templateName?: string,
  ): Promise<SMSTemplateConfig | null> {
    try {
      let dbTemplate = null;

      // If template ID is provided, look for it in database
      if (templateId) {
        dbTemplate = await this.prisma.notificationTemplate.findFirst({
          where: {
            id: templateId,
            type: 'SMS',
            isActive: true,
          },
        });
      }

      // If template name is provided, look for it in database
      if (!dbTemplate && templateName) {
        dbTemplate = await this.prisma.notificationTemplate.findFirst({
          where: {
            name: templateName,
            type: 'SMS',
            isActive: true,
          },
        });
      }

      // If no specific template found, get the first available SMS template
      if (!dbTemplate && !templateId && !templateName) {
        dbTemplate = await this.prisma.notificationTemplate.findFirst({
          where: {
            type: 'SMS',
            isActive: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        });
      }

      if (dbTemplate) {
        return this.mapDBTemplateToConfig(dbTemplate);
      }

      return null;
    } catch (error) {
      this.logger.error('Error getting template from database', error);
      return null;
    }
  }

  /**
   * Replace variables in template content
   */
  private replaceVariables(content: string, variables: SMSTemplateVariable[]): string {
    let processedContent = content;

    variables.forEach(variable => {
      const placeholder = `##${variable.key}##`;
      // Secure RegExp construction by escaping special characters
      const escapedPlaceholder = placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      processedContent = processedContent.replace(
        new RegExp(escapedPlaceholder, 'g'),
        variable.value,
      );
    });

    // Log if there are unreplaced variables
    const remainingPlaceholders = processedContent.match(/##\w+##/g);
    if (remainingPlaceholders) {
      this.logger.warn('Unreplaced variables found in template');
    }

    return processedContent;
  }

  /**
   * Map database template to config
   */
  private mapDBTemplateToConfig(dbTemplate: any): SMSTemplateConfig {
    const variables = Array.isArray(dbTemplate.variables)
      ? dbTemplate.variables.map((v: any) => v.key || v.name || v)
      : [];

    return {
      id: dbTemplate.id,
      name: dbTemplate.name,
      content: dbTemplate.content,
      variables,
      msg91TemplateId: dbTemplate.externalId || Config.MSG91_TEMPLATE_ID,
      isActive: dbTemplate.isActive,
      category: dbTemplate.category || 'general',
    };
  }

  /**
   * Log notification to database
   */
  private async logNotification(
    request: SMSTemplateRequest,
    template: SMSTemplateConfig,
    smsResponse: any,
  ): Promise<void> {
    try {
      // Filter undefined values for Prisma compatibility
      const notificationData: any = {
        type: 'SMS',
        recipient: request.mobile,
        subject: `SMS from template: ${template.name}`,
        content: this.replaceVariables(template.content, request.variables),
        status: smsResponse.success ? 'SENT' : 'FAILED',
        channel: 'SMS',
        metadata: JSON.stringify({
          templateId: template.id,
          templateName: template.name,
          msg91TemplateId: template.msg91TemplateId,
          messageId: smsResponse.messageId,
        }),
      };

      if (request.organizationId !== undefined) {
        notificationData.organizationId = request.organizationId;
      }
      if (request.teamId !== undefined) {
        notificationData.teamId = request.teamId;
      }
      if (request.userId !== undefined) {
        notificationData.userId = request.userId;
      }

      await this.prisma.notification.create({
        data: notificationData,
      });
    } catch (error) {
      this.logger.error('Error logging notification', error);
    }
  }

  /**
   * Create new SMS template
   */
  async createTemplate(
    name: string,
    content: string,
    variables: string[],
    _msg91TemplateId: string,
    organizationId?: string,
    teamId?: string,
    userId?: string,
  ): Promise<SMSTemplateConfig | null> {
    try {
      // Filter undefined values for Prisma compatibility
      const templateData: any = {
        name,
        type: 'SMS',
        category: 'AUTH',
        content,
        variables: variables.map(v => ({ key: v, type: 'string' })),
        isActive: true,
        version: 1,
        createdBy: userId || 'system',
      };

      if (organizationId !== undefined) {
        templateData.organizationId = organizationId;
      }
      if (teamId !== undefined) {
        templateData.teamId = teamId;
      }

      const template = await this.prisma.notificationTemplate.create({
        data: templateData,
      });

      return this.mapDBTemplateToConfig(template);
    } catch (error) {
      this.logger.error('Error creating template', error);
      return null;
    }
  }

  /**
   * List available templates
   */
  async listTemplates(organizationId?: string, teamId?: string): Promise<SMSTemplateConfig[]> {
    try {
      const templates = await this.prisma.notificationTemplate.findMany({
        where: {
          type: 'SMS',
          isActive: true,
          ...(organizationId && { organizationId }),
          ...(teamId && { teamId }),
        },
        orderBy: { createdAt: 'desc' },
      });

      return templates.map(t => this.mapDBTemplateToConfig(t));
    } catch (error) {
      this.logger.error('Error listing templates from database', error);
      return [];
    }
  }

  /**
   * Update template
   */
  async updateTemplate(
    templateId: string,
    updates: Partial<{
      name: string;
      content: string;
      variables: string[];
      msg91TemplateId: string;
      isActive: boolean;
    }>,
  ): Promise<SMSTemplateConfig | null> {
    try {
      const template = await this.prisma.notificationTemplate.update({
        where: { id: templateId },
        data: {
          ...(updates.name && { name: updates.name }),
          ...(updates.content && { content: updates.content }),
          ...(updates.variables && {
            variables: updates.variables.map(v => ({ key: v, type: 'string' })),
          }),
          ...(updates.msg91TemplateId && { externalId: updates.msg91TemplateId }),
          ...(updates.isActive !== undefined && { isActive: updates.isActive }),
          version: { increment: 1 },
          updatedAt: new Date(),
        },
      });

      return this.mapDBTemplateToConfig(template);
    } catch (error) {
      this.logger.error('Error updating template', error);
      return null;
    }
  }

  /**
   * Delete template (soft delete by deactivating)
   */
  async deleteTemplate(templateId: string): Promise<boolean> {
    try {
      await this.prisma.notificationTemplate.update({
        where: { id: templateId },
        data: {
          isActive: false,
        },
      });
      return true;
    } catch (error) {
      this.logger.error('Error deleting template', error);
      return false;
    }
  }

  /**
   * Get template statistics (simplified version)
   */
  async getTemplateStats(templateId: string, days: number = 30): Promise<any> {
    try {
      const since = new Date();
      since.setDate(since.getDate() - days);

      const totalNotifications = await this.prisma.notification.count({
        where: {
          type: 'SMS',
          templateId: templateId,
          createdAt: { gte: since },
        },
      });

      const sentNotifications = await this.prisma.notification.count({
        where: {
          type: 'SMS',
          templateId: templateId,
          status: 'SENT',
          createdAt: { gte: since },
        },
      });

      const failedNotifications = await this.prisma.notification.count({
        where: {
          type: 'SMS',
          templateId: templateId,
          status: 'FAILED',
          createdAt: { gte: since },
        },
      });

      return {
        templateId,
        period: `${days} days`,
        statistics: {
          total: totalNotifications,
          sent: sentNotifications,
          failed: failedNotifications,
          successRate:
            totalNotifications > 0
              ? ((sentNotifications / totalNotifications) * 100).toFixed(2) + '%'
              : '0%',
        },
      };
    } catch (error) {
      this.logger.error('Error getting template stats', error);
      return null;
    }
  }
}

export default SMSTemplateService;
