/**
 * @fileoverview SMS Template Controller
 * @description Handles SMS template management API endpoints
 * @author Skira Team
 */

import { Request, Response } from 'express';
import { SMSTemplateService } from '../services/sms-template.service';
import { successResponse, errorResponse } from '../../../shared/utils/response';
import { externalLogger } from '../../../lib/logger';

export class SMSTemplateController {
  private smsTemplateService: SMSTemplateService;
  private logger = externalLogger;

  constructor() {
    this.smsTemplateService = new SMSTemplateService();
  }

  /**
   * Send SMS using template
   */
  sendTemplateMessage = async (req: Request, res: Response) => {
    try {
      const { templateId, templateName, mobile, variables, organizationId, teamId } = req.body;

      // Validate required fields
      if (!mobile) {
        return res.status(400).json(errorResponse('Mobile number is required'));
      }

      if (!variables || !Array.isArray(variables)) {
        return res.status(400).json(errorResponse('Variables array is required'));
      }

      // Send SMS using template
      const result = await this.smsTemplateService.sendTemplateMessage({
        templateId,
        templateName,
        mobile,
        variables,
        organizationId,
        teamId,
        userId: req.user?.userId || 'system',
      });

      if (result.success) {
        return res.status(200).json(successResponse('SMS sent successfully', result));
      } else {
        return res.status(400).json(errorResponse(result.message));
      }
    } catch (error) {
      this.logger.error('Error in sendTemplateMessage', error);
      return res.status(500).json(errorResponse('Failed to send SMS'));
    }
  };

  /**
   * Send OTP message
   */
  sendOTP = async (req: Request, res: Response) => {
    try {
      const { mobile, otpCode, organizationId } = req.body;

      // Validate required fields
      if (!mobile) {
        return res.status(400).json(errorResponse('Mobile number is required'));
      }

      if (!otpCode) {
        return res.status(400).json(errorResponse('OTP code is required'));
      }

      // Send OTP using default template
      const result = await this.smsTemplateService.sendOTPMessage(mobile, otpCode, organizationId);

      if (result.success) {
        return res.status(200).json(successResponse('OTP sent successfully', result));
      } else {
        return res.status(400).json(errorResponse(result.message));
      }
    } catch (error) {
      this.logger.error('Error in sendOTP', error);
      return res.status(500).json(errorResponse('Failed to send OTP'));
    }
  };

  /**
   * Create new SMS template
   */
  createTemplate = async (req: Request, res: Response) => {
    try {
      const { name, content, variables, msg91TemplateId, organizationId, teamId } = req.body;

      // Validate required fields
      if (!name) {
        return res.status(400).json(errorResponse('Template name is required'));
      }

      if (!content) {
        return res.status(400).json(errorResponse('Template content is required'));
      }

      if (!variables || !Array.isArray(variables)) {
        return res.status(400).json(errorResponse('Variables array is required'));
      }

      if (!msg91TemplateId) {
        return res.status(400).json(errorResponse('MSG91 template ID is required'));
      }

      // Create template
      const template = await this.smsTemplateService.createTemplate(
        name,
        content,
        variables,
        msg91TemplateId,
        organizationId,
        teamId,
        req.user?.userId,
      );

      if (template) {
        return res.status(201).json(successResponse('Template created successfully', template));
      } else {
        return res.status(400).json(errorResponse('Failed to create template'));
      }
    } catch (error) {
      this.logger.error('Error in createTemplate', error);
      return res.status(500).json(errorResponse('Failed to create template'));
    }
  };

  /**
   * List SMS templates
   */
  listTemplates = async (req: Request, res: Response) => {
    try {
      const { organizationId, teamId } = req.query;

      // Get templates
      const templates = await this.smsTemplateService.listTemplates(
        organizationId as string,
        teamId as string,
      );

      return res.status(200).json(successResponse('Templates retrieved successfully', templates));
    } catch (error) {
      this.logger.error('Error in listTemplates', error);
      return res.status(500).json(errorResponse('Failed to retrieve templates'));
    }
  };

  /**
   * Update SMS template
   */
  updateTemplate = async (req: Request, res: Response) => {
    try {
      const { templateId } = req.params;
      const { name, content, variables, msg91TemplateId, isActive } = req.body;

      // Validate template ID
      if (!templateId) {
        return res.status(400).json(errorResponse('Template ID is required'));
      }

      // Update template
      const template = await this.smsTemplateService.updateTemplate(templateId, {
        name,
        content,
        variables,
        msg91TemplateId,
        isActive,
      });

      if (template) {
        return res.status(200).json(successResponse('Template updated successfully', template));
      } else {
        return res.status(400).json(errorResponse('Failed to update template'));
      }
    } catch (error) {
      this.logger.error('Error in updateTemplate', error);
      return res.status(500).json(errorResponse('Failed to update template'));
    }
  };

  /**
   * Delete SMS template
   */
  deleteTemplate = async (req: Request, res: Response) => {
    try {
      const { templateId } = req.params;

      // Validate template ID
      if (!templateId) {
        return res.status(400).json(errorResponse('Template ID is required'));
      }

      // Delete template
      const success = await this.smsTemplateService.deleteTemplate(templateId);

      if (success) {
        return res
          .status(200)
          .json(successResponse('Template deleted successfully', { templateId }));
      } else {
        return res.status(400).json(errorResponse('Failed to delete template'));
      }
    } catch (error) {
      this.logger.error('Error in deleteTemplate', error);
      return res.status(500).json(errorResponse('Failed to delete template'));
    }
  };

  /**
   * Get template statistics
   */
  getTemplateStats = async (req: Request, res: Response) => {
    try {
      const { templateId } = req.params;
      const { days = 30 } = req.query;

      // Validate template ID
      if (!templateId) {
        return res.status(400).json(errorResponse('Template ID is required'));
      }

      // Get statistics
      const stats = await this.smsTemplateService.getTemplateStats(
        templateId,
        parseInt(days as string) || 30,
      );

      if (stats) {
        return res.status(200).json(successResponse('Statistics retrieved successfully', stats));
      } else {
        return res.status(400).json(errorResponse('Failed to retrieve statistics'));
      }
    } catch (error) {
      this.logger.error('Error in getTemplateStats', error);
      return res.status(500).json(errorResponse('Failed to retrieve statistics'));
    }
  };
}

export default new SMSTemplateController();
