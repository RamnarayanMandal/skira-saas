import { Request, Response } from 'express';
import { z } from 'zod';
import { smsService, SmsTemplateRequest } from '../services/sms.service';
import { prisma } from '../../../lib/prisma';
import { NotificationType } from '@prisma/client';
import { externalLogger as logger } from '../../../lib/logger';

// Validation schemas
const sendSmsTemplateSchema = z.object({
  templateName: z.string().min(1, 'Template name is required'),
  mobileNumber: z.string().min(10, 'Valid mobile number is required'),
  variables: z.record(z.any()).optional(),
  templateId: z.string().optional(), // Optional MSG91 template ID override
});

const testSmsTemplateSchema = z.object({
  templateName: z.string().min(1, 'Template name is required'),
  mobileNumber: z.string().min(10, 'Valid mobile number is required'),
  testVariables: z.record(z.any()).optional(),
});

const createSmsTemplateSchema = z.object({
  name: z.string().min(1, 'Template name is required'),
  category: z.enum(['AUTH', 'MARKETING', 'TRANSACTIONAL', 'SYSTEM', 'SUPPORT']),
  content: z.string().min(1, 'Template content is required'),
  variables: z.array(z.string()).optional(),
  isActive: z.boolean().optional().default(true),
});

const updateSmsTemplateSchema = z.object({
  name: z.string().min(1, 'Template name is required'),
  category: z.enum(['AUTH', 'MARKETING', 'TRANSACTIONAL', 'SYSTEM', 'SUPPORT']).optional(),
  content: z.string().min(1, 'Template content is required').optional(),
  variables: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export class SmsController {
  /**
   * Get all SMS templates from database
   */
  async getSmsTemplates(_req: Request, res: Response) {
    try {
      const result = await smsService.getSmsTemplates();

      if (result.success) {
        res.json({
          success: true,
          data: result.data,
          message: 'SMS templates retrieved successfully',
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error || 'Failed to retrieve SMS templates',
        });
      }
    } catch (error) {
      logger.error('Error getting SMS templates:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * Get a specific SMS template by name
   */
  async getSmsTemplate(req: Request, res: Response): Promise<Response> {
    try {
      const { templateName } = req.params;

      if (!templateName) {
        return res.status(400).json({
          success: false,
          error: 'Template name is required',
        });
      }

      const template = await prisma.notificationTemplate.findFirst({
        where: {
          name: templateName,
          type: NotificationType.SMS,
          isActive: true,
        },
        orderBy: { version: 'desc' },
      });

      if (!template) {
        return res.status(404).json({
          success: false,
          error: `SMS template '${templateName}' not found`,
        });
      }

      return res.json({
        success: true,
        data: template,
        message: 'SMS template retrieved successfully',
      });
    } catch (error) {
      logger.error('Error getting SMS template:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * Send SMS using database template
   */
  async sendSmsWithTemplate(req: Request, res: Response): Promise<Response> {
    try {
      const validation = sendSmsTemplateSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validation.error.errors,
        });
      }

      const { templateName, mobileNumber, variables = {}, templateId } = validation.data;

      // Verify template exists
      const template = await prisma.notificationTemplate.findFirst({
        where: {
          name: templateName,
          type: NotificationType.SMS,
          isActive: true,
        },
      });

      if (!template) {
        return res.status(404).json({
          success: false,
          error: `SMS template '${templateName}' not found or inactive`,
        });
      }

      // Build request object, omitting templateId if undefined
      const smsTemplateRequest: SmsTemplateRequest = {
        templateName,
        mobileNumber,
        variables,
        ...(templateId !== undefined && { templateId }),
      };

      // Send SMS using template
      const result = await smsService.sendSmsWithTemplate(smsTemplateRequest);

      if (result.success) {
        return res.json({
          success: true,
          data: result.data,
          message: 'SMS sent successfully with template',
        });
      } else {
        return res.status(400).json({
          success: false,
          error: result.message || 'Failed to send SMS',
          data: result.data,
        });
      }
    } catch (error) {
      logger.error('Error sending SMS with template:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * Test SMS template with sample variables
   */
  async testSmsTemplate(req: Request, res: Response): Promise<Response> {
    try {
      const validation = testSmsTemplateSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validation.error.errors,
        });
      }

      const { templateName, mobileNumber, testVariables = {} } = validation.data;

      const result = await smsService.testSmsTemplate(templateName, mobileNumber, testVariables);

      if (result.success) {
        return res.json({
          success: true,
          data: result.data,
          message: 'SMS template test sent successfully',
        });
      } else {
        return res.status(400).json({
          success: false,
          error: result.message || 'Failed to test SMS template',
          data: result.data,
        });
      }
    } catch (error) {
      logger.error('Error testing SMS template:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * Create a new SMS template
   */
  async createSmsTemplate(req: Request, res: Response): Promise<Response> {
    try {
      const validation = createSmsTemplateSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validation.error.errors,
        });
      }

      const { name, category, content, variables = [], isActive = true } = validation.data;

      // Check if template already exists
      const existingTemplate = await prisma.notificationTemplate.findFirst({
        where: {
          name,
          type: NotificationType.SMS,
          isActive: true,
        },
      });

      if (existingTemplate) {
        return res.status(409).json({
          success: false,
          error: `SMS template '${name}' already exists`,
        });
      }

      // Create new template
      const template = await prisma.notificationTemplate.create({
        data: {
          name,
          type: NotificationType.SMS,
          category,
          content,
          variables,
          isActive,
          createdBy: req.user?.userId || 'system',
        },
      });

      return res.status(201).json({
        success: true,
        data: template,
        message: 'SMS template created successfully',
      });
    } catch (error) {
      logger.error('Error creating SMS template:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * Update an existing SMS template
   */
  async updateSmsTemplate(req: Request, res: Response): Promise<Response> {
    try {
      const { templateName } = req.params;

      if (!templateName) {
        return res.status(400).json({
          success: false,
          error: 'Template name is required',
        });
      }

      const validation = updateSmsTemplateSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validation.error.errors,
        });
      }

      const updateData = validation.data;

      // Find existing template
      const existingTemplate = await prisma.notificationTemplate.findFirst({
        where: {
          name: templateName,
          type: NotificationType.SMS,
          isActive: true,
        },
        orderBy: { version: 'desc' },
      });

      if (!existingTemplate) {
        return res.status(404).json({
          success: false,
          error: `SMS template '${templateName}' not found`,
        });
      }

      // Create new version of template
      const newTemplate = await prisma.notificationTemplate.create({
        data: {
          name: templateName,
          type: NotificationType.SMS,
          category: updateData.category ?? existingTemplate.category,
          content: updateData.content ?? existingTemplate.content,
          variables: updateData.variables ?? (existingTemplate.variables as string[]),
          isActive: updateData.isActive ?? existingTemplate.isActive,
          version: existingTemplate.version + 1,
          createdBy: req.user?.userId || 'system',
        },
      });

      return res.json({
        success: true,
        data: newTemplate,
        message: 'SMS template updated successfully',
      });
    } catch (error) {
      logger.error('Error updating SMS template:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * Delete/Deactivate an SMS template
   */
  async deleteSmsTemplate(req: Request, res: Response): Promise<Response> {
    try {
      const { templateName } = req.params;

      if (!templateName) {
        return res.status(400).json({
          success: false,
          error: 'Template name is required',
        });
      }

      // Find and deactivate template
      const template = await prisma.notificationTemplate.findFirst({
        where: {
          name: templateName,
          type: NotificationType.SMS,
          isActive: true,
        },
      });

      if (!template) {
        return res.status(404).json({
          success: false,
          error: `SMS template '${templateName}' not found`,
        });
      }

      // Deactivate template
      const updatedNotification = await prisma.notificationTemplate.update({
        where: { id: template.id },
        data: { isActive: false },
      });

      return res.json({
        success: true,
        data: updatedNotification,
        message: `SMS template '${templateName}' deactivated successfully`,
      });
    } catch (error) {
      logger.error('Error deleting SMS template:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * Get SMS delivery status
   */
  async getSmsDeliveryStatus(req: Request, res: Response): Promise<Response<any> | undefined> {
    try {
      const { requestId } = req.params;

      if (!requestId) {
        return res.status(400).json({
          success: false,
          error: 'Request ID is required',
        });
      }

      const result = await smsService.getDeliveryStatus(requestId);

      if (result.success) {
        return res.json({
          success: true,
          data: result.data,
          message: 'SMS delivery status retrieved successfully',
        });
      } else {
        return res.status(400).json({
          success: false,
          error: result.message || 'Failed to get delivery status',
          data: result.data,
        });
      }
    } catch (error) {
      logger.error('Error getting SMS delivery status:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }


  /**
   * Get SMS analytics and statistics
   */
  async getSmsAnalytics(req: Request, res: Response) {
    try {
      const { startDate, endDate, templateName } = req.query;

      const where: any = {
        type: NotificationType.SMS,
      };

      if (startDate && endDate) {
        where.createdAt = {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string),
        };
      }

      if (templateName) {
        where.template = {
          name: templateName as string,
        };
      }

      const [totalSent, statusBreakdown, templateBreakdown, costAnalysis] = await Promise.all([
        // Total SMS sent
        prisma.notification.count({ where }),

        // Status breakdown
        prisma.notification.groupBy({
          by: ['status'],
          where,
          _count: { _all: true },
        }),

        // Template breakdown
        prisma.notification.groupBy({
          by: ['templateId'],
          where,
          _count: { _all: true },
        }),

        // Cost analysis
        prisma.notificationDelivery.aggregate({
          where: {
            notification: where,
            provider: 'MSG91',
          },
          _sum: { cost: true },
          _avg: { cost: true },
        }),
      ]);

      res.json({
        success: true,
        data: {
          totalSent,
          statusBreakdown,
          templateBreakdown,
          costAnalysis: {
            totalCost: costAnalysis._sum.cost || 0,
            averageCost: costAnalysis._avg.cost || 0,
          },
        },
        message: 'SMS analytics retrieved successfully',
      });
    } catch (error) {
      logger.error('Error getting SMS analytics:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }
}

export const smsController = new SmsController();
