import { Request, Response } from 'express';
import { emailTemplateService } from '../services/email-template.service';
import { logger } from '../../../lib/logger';
import { z } from 'zod';

// Validation schemas
const createTemplateSchema = z.object({
  name: z.string().min(1, 'Template name is required'),
  subject: z.string().min(1, 'Subject is required'),
  htmlContent: z.string().min(1, 'HTML content is required'),
  textContent: z.string().optional(),
  variables: z.array(z.string()).default([]),
  category: z.enum(['AUTH', 'TRANSACTIONAL', 'MARKETING', 'SYSTEM', 'SUPPORT']),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

const updateTemplateSchema = createTemplateSchema.partial();

const getTemplatesSchema = z.object({
  category: z.enum(['AUTH', 'TRANSACTIONAL', 'MARKETING', 'SYSTEM', 'SUPPORT']).optional(),
  isActive: z.boolean().optional(),
  search: z.string().optional(),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
});

class EmailTemplateController {
  /**
   * Create a new email template
   */
  async createTemplate(req: Request, res: Response) {
    try {
      const validation = createTemplateSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          error: {
            code: 'VALIDATION_ERROR',
            details: validation.error.errors,
          },
        });
      }

      const templateData = {
        ...validation.data,
        textContent: validation.data.textContent || '',
        description: validation.data.description || '',
        createdBy: req.user?.id || 'system',
        ...(req.user?.organizationId && { organizationId: req.user.organizationId }),
      };

      const result = await emailTemplateService.createTemplate(templateData);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error,
        });
      }

      logger.info('Email template created', {
        templateId: result.data?.id,
        templateName: result.data?.name,
        organizationId: req.user?.organizationId,
        userId: req.user?.id,
      });

      return res.status(201).json({
        success: true,
        message: 'Email template created successfully',
        data: result.data,
      });
    } catch (error) {
      logger.error('Failed to create email template', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.id,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to create email template',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Get all email templates
   */
  async getTemplates(req: Request, res: Response) {
    try {
      const validation = getTemplatesSchema.safeParse(req.query);
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          error: {
            code: 'VALIDATION_ERROR',
            details: validation.error.errors,
          },
        });
      }

      const filters: any = {
        ...validation.data,
        ...(req.user?.organizationId && { organizationId: req.user.organizationId }),
        ...(validation.data.category && { category: validation.data.category }),
        ...(validation.data.isActive !== undefined && { isActive: validation.data.isActive }),
      };

      const result = await emailTemplateService.getTemplates(filters);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Email templates retrieved successfully',
        data: result.data,
      });
    } catch (error) {
      logger.error('Failed to get email templates', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.id,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to get email templates',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Get a specific email template by ID
   */
  async getTemplateById(req: Request, res: Response) {
    try {
      const { templateId } = req.params;

      if (!templateId) {
        return res.status(400).json({
          success: false,
          message: 'Template ID is required',
        });
      }

      const result = await emailTemplateService.getTemplateById(
        templateId,
        req.user?.organizationId,
      );

      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.error,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Email template retrieved successfully',
        data: result.data,
      });
    } catch (error) {
      logger.error('Failed to get email template', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateId: req.params['templateId'],
        userId: req.user?.id,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to get email template',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Update an email template
   */
  async updateTemplate(req: Request, res: Response) {
    try {
      const { templateId } = req.params;

      if (!templateId) {
        return res.status(400).json({
          success: false,
          message: 'Template ID is required',
        });
      }

      const validation = updateTemplateSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          error: {
            code: 'VALIDATION_ERROR',
            details: validation.error.errors,
          },
        });
      }

      const updateData: any = {
        ...validation.data,
        ...(validation.data.name && { name: validation.data.name }),
        ...(validation.data.subject && { subject: validation.data.subject }),
        ...(validation.data.isActive !== undefined && { isActive: validation.data.isActive }),
      };

      const result = await emailTemplateService.updateTemplate(
        templateId,
        updateData,
        req.user?.organizationId,
      );

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error,
        });
      }

      logger.info('Email template updated', {
        templateId: result.data?.id,
        templateName: result.data?.name,
        organizationId: req.user?.organizationId,
        userId: req.user?.id,
      });

      return res.status(200).json({
        success: true,
        message: 'Email template updated successfully',
        data: result.data,
      });
    } catch (error) {
      logger.error('Failed to update email template', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateId: req.params['templateId'],
        userId: req.user?.id,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to update email template',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Delete an email template
   */
  async deleteTemplate(req: Request, res: Response) {
    try {
      const { templateId } = req.params;

      if (!templateId) {
        return res.status(400).json({
          success: false,
          message: 'Template ID is required',
        });
      }

      const result = await emailTemplateService.deleteTemplate(
        templateId,
        req.user?.organizationId,
      );

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error,
        });
      }

      logger.info('Email template deleted', {
        templateId,
        organizationId: req.user?.organizationId,
        userId: req.user?.id,
      });

      return res.status(200).json({
        success: true,
        message: result.message || 'Email template deleted successfully',
      });
    } catch (error) {
      logger.error('Failed to delete email template', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateId: req.params['templateId'],
        userId: req.user?.id,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to delete email template',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Get template statistics
   */
  async getTemplateStats(req: Request, res: Response) {
    try {
      const { templateId } = req.params;

      if (!templateId) {
        return res.status(400).json({
          success: false,
          message: 'Template ID is required',
        });
      }

      if (!req.user?.organizationId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const result = await emailTemplateService.getTemplateStats(
        templateId,
        req.user?.organizationId,
      );

      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.error,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Template statistics retrieved successfully',
        data: result.data,
      });
    } catch (error) {
      logger.error('Failed to get template statistics', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateId: req.params['templateId'],
        userId: req.user?.id,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to get template statistics',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Get predefined template variables
   */
  async getPredefinedVariables(req: Request, res: Response) {
    try {
      const variables = emailTemplateService.getPredefinedVariables();

      return res.status(200).json({
        success: true,
        message: 'Predefined variables retrieved successfully',
        data: variables,
      });
    } catch (error) {
      logger.error('Failed to get predefined variables', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.id,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to get predefined variables',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Process a template with variables (for preview)
   */
  async processTemplate(req: Request, res: Response) {
    try {
      const { templateName } = req.params;
      const { variables } = req.body;

      if (!templateName) {
        return res.status(400).json({
          success: false,
          message: 'Template name is required',
        });
      }

      if (!variables || typeof variables !== 'object') {
        return res.status(400).json({
          success: false,
          message: 'Variables object is required',
        });
      }

      const result = await emailTemplateService.processTemplate(
        templateName,
        variables,
        req.user?.organizationId,
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Template not found or inactive',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Template processed successfully',
        data: result,
      });
    } catch (error) {
      logger.error('Failed to process template', {
        error: error instanceof Error ? error.message : 'Unknown error',
        templateName: req.params['templateName'],
        userId: req.user?.id,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to process template',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }
}

export const emailTemplateController = new EmailTemplateController();
