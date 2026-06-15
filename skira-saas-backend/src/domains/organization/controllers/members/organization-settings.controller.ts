import { Request, Response } from 'express';
import { OrganizationService } from '../../services/organization.service';
import { AppError } from '../../../../shared/utils/errors';

/**
 * Organization Settings Controller
 * Handles organization settings and configuration operations
 */
export class OrganizationSettingsController {
  private organizationService: OrganizationService;

  constructor() {
    this.organizationService = new OrganizationService(require('../../../lib/prisma').prisma);
  }
  /**
   * Get organization settings
   */
  async getOrganizationSettings(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const settings = await this.organizationService.getOrganizationSettings(
        organizationId,
        userId,
      );

      res.json({
        success: true,
        data: settings,
        message: 'Organization settings retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve organization settings',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Update organization settings
   */
  async updateOrganizationSettings(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const settings = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const updatedSettings = await this.organizationService.updateOrganizationSettings(
        organizationId,
        settings,
        userId,
      );

      res.json({
        success: true,
        data: updatedSettings,
        message: 'Organization settings updated successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to update organization settings',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get organization security settings
   */
  async getSecuritySettings(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const securitySettings = await this.organizationService.getSecuritySettings(
        organizationId,
        userId,
      );

      res.json({
        success: true,
        data: securitySettings,
        message: 'Security settings retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve security settings',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Update organization security settings
   */
  async updateSecuritySettings(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const securitySettings = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const updatedSettings = await this.organizationService.updateSecuritySettings(
        organizationId,
        securitySettings,
        userId,
      );

      res.json({
        success: true,
        data: updatedSettings,
        message: 'Security settings updated successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to update security settings',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get organization notification settings
   */
  async getNotificationSettings(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const notificationSettings = await this.organizationService.getNotificationSettings(
        organizationId,
        userId,
      );

      res.json({
        success: true,
        data: notificationSettings,
        message: 'Notification settings retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve notification settings',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Update organization notification settings
   */
  async updateNotificationSettings(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const notificationSettings = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const updatedSettings = await this.organizationService.updateNotificationSettings(
        organizationId,
        notificationSettings,
        userId,
      );

      res.json({
        success: true,
        data: updatedSettings,
        message: 'Notification settings updated successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to update notification settings',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get organization integration settings
   */
  async getIntegrationSettings(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const integrationSettings = await this.organizationService.getIntegrationSettings(
        organizationId,
        userId,
      );

      res.json({
        success: true,
        data: integrationSettings,
        message: 'Integration settings retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve integration settings',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Update organization integration settings
   */
  async updateIntegrationSettings(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const integrationSettings = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const updatedSettings = await this.organizationService.updateIntegrationSettings(
        organizationId,
        integrationSettings,
        userId,
      );

      res.json({
        success: true,
        data: updatedSettings,
        message: 'Integration settings updated successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to update integration settings',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Reset organization settings to defaults
   */
  async resetSettingsToDefaults(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const defaultSettings = await this.organizationService.resetSettingsToDefaults(
        organizationId,
        userId,
      );

      res.json({
        success: true,
        data: defaultSettings,
        message: 'Organization settings reset to defaults successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to reset organization settings',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }
}

export const organizationSettingsController = new OrganizationSettingsController();
