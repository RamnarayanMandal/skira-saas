import { Request, Response } from 'express';
import { OrganizationService } from '../../services/organization.service';
import { AppError } from '../../../../shared/utils/errors';

/**
 * Organization Members Controller
 * Handles organization member management operations
 */
export class OrganizationMembersController {
  private organizationService: OrganizationService;

  constructor() {
    this.organizationService = new OrganizationService(require('../../../lib/prisma').prisma);
  }
  /**
   * Get all members of an organization
   */
  async getOrganizationMembers(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const members = await this.organizationService.getOrganizationMembers(organizationId, userId);

      res.json({
        success: true,
        data: members,
        message: 'Organization members retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve organization members',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Add member to organization
   */
  async addOrganizationMember(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const { email, role } = req.body;
      const userId = req.user?.userId;

      const memberData = {
        email,
        role,
      };

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const member = await this.organizationService.addOrganizationMember(
        organizationId,
        userId,
        memberData,
      );

      res.status(201).json({
        success: true,
        data: member,
        message: 'Member added to organization successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to add member to organization',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Update member role
   */
  async updateMemberRole(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId, memberId } = req.params;
      const { role } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId || !memberId) {
        throw new AppError('Organization ID and member ID are required', 400);
      }

      const member = await this.organizationService.updateMemberRole(
        organizationId,
        memberId,
        role,
        userId,
      );

      res.json({
        success: true,
        data: member,
        message: 'Member role updated successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to update member role',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Remove member from organization
   */
  async removeOrganizationMember(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId, memberId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId || !memberId) {
        throw new AppError('Organization ID and member ID are required', 400);
      }

      await this.organizationService.removeOrganizationMember(organizationId, memberId, userId);

      res.json({
        success: true,
        message: 'Member removed from organization successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to remove member from organization',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get member permissions
   */
  async getMemberPermissions(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId, memberId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId || !memberId) {
        throw new AppError('Organization ID and member ID are required', 400);
      }

      const permissions = await this.organizationService.getMemberPermissions(
        organizationId,
        memberId,
      );

      res.json({
        success: true,
        data: permissions,
        message: 'Member permissions retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve member permissions',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Invite member to organization
   */
  async inviteMember(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const { email, role, message } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const invitation = await this.organizationService.inviteMember(organizationId, userId, {
        email,
        role,
        message,
      });

      res.status(201).json({
        success: true,
        data: invitation,
        message: 'Member invitation sent successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to send member invitation',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get pending invitations
   */
  async getPendingInvitations(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!organizationId) {
        throw new AppError('Organization ID is required', 400);
      }

      const invitations = await this.organizationService.getPendingInvitations(
        organizationId,
        userId,
      );

      res.json({
        success: true,
        data: invitations,
        message: 'Pending invitations retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve pending invitations',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Cancel invitation
   */
  async cancelInvitation(req: Request, res: Response): Promise<void> {
    try {
      const { organizationId, invitationId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }
      if (!organizationId || !invitationId) {
        throw new AppError('Organization ID and invitation ID are required', 400);
      }

      await this.organizationService.cancelInvitation(organizationId, invitationId, userId);

      res.json({
        success: true,
        message: 'Invitation cancelled successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to cancel invitation',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }
}

export const organizationMembersController = new OrganizationMembersController();
