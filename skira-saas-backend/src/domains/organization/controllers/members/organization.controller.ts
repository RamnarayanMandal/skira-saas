import { Request, Response } from 'express';
import { OrganizationService } from '../../services/organization.service';
// import {
//   validateOrganizationCreate,
//   validateOrganizationUpdate,
// } from '../../schemas/organization.schema';
import { AppError } from '../../../../shared/utils/errors';

/**
 * Organization Core Controller
 * Handles basic organization CRUD operations
 */
export class OrganizationController {
  private organizationService: OrganizationService;

  constructor() {
    this.organizationService = new OrganizationService(require('../../../lib/prisma').prisma);
  }

  /**
   * Get all organizations for the authenticated user
   */
  async getOrganizations(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      const organizations = await this.organizationService.getOrganizationsByUserId(userId);

      res.json({
        success: true,
        data: organizations,
        message: 'Organizations retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve organizations',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get organization by ID
   */
  async getOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if(!id){
        throw new AppError('Organization ID is required', 400);
      }



      const organization = await this.organizationService.getOrganizationById(id, userId!);

      res.json({
        success: true,
        data: organization,
        message: 'Organization retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve organization',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Create new organization
   */
  async createOrganization(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      // const validatedData = validateOrganizationCreate(req.body);
      const validatedData = req.body;
      const organization = await this.organizationService.createOrganization(validatedData, userId);

      res.status(201).json({
        success: true,
        data: organization,
        message: 'Organization created successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to create organization',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Update organization
   */
  async updateOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if(!id){
        throw new AppError('Organization ID is required', 400);
      }

      // const validatedData = validateOrganizationUpdate(req.body);
      const validatedData = req.body;
      const organization = await this.organizationService.updateOrganization(
        id,
        validatedData,
        userId!,
      );

      res.json({
        success: true,
        data: organization,
        message: 'Organization updated successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to update organization',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Delete organization
   */
  async deleteOrganization(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if(!id){
        throw new AppError('Organization ID is required', 400);
      }

      await this.organizationService.deleteOrganization(id, userId!);

      res.json({
        success: true,
        message: 'Organization deleted successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to delete organization',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get organization statistics
   */
  async getOrganizationStats(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if(!id){
        throw new AppError('Organization ID is required', 400);
      }

      const stats = await this.organizationService.getOrganizationStats(id, userId);

      res.json({
        success: true,
        data: stats,
        message: 'Organization statistics retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve organization statistics',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }
}

export const organizationController = new OrganizationController();
