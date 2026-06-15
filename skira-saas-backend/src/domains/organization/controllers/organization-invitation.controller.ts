import { Response } from 'express';
import { AuthenticatedRequest } from '../../auth/types/auth';
import {
  organizationInvitationService,
  InvitationRequest,
} from '../services/organization-invitation.service';
import { templateService } from '../services/template.service';
import { logger } from '../../../lib/logger';
import { z } from 'zod';

// Validation schemas
const sendInvitationSchema = z.object({
  email: z.string().email('Valid email is required'),
  role: z.string().default('MEMBER'),
  permissions: z.array(z.string()).default([]),
  expiresInHours: z.number().min(1).max(168).default(72), // Max 7 days
  message: z.string().optional(),
});

const acceptInvitationSchema = z.object({
  userData: z.object({
    fullName: z.string().min(1, 'Full name is required'),
    mobile: z.string().optional(),
    password: z.string().optional(),
  }),
});

const getInvitationsSchema = z.object({
  status: z.enum(['PENDING', 'ACCEPTED', 'EXPIRED', 'FAILED']).optional(),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
});

class OrganizationInvitationController {
  /**
   * Send organization invitation
   */
  async sendInvitation(req: AuthenticatedRequest, res: Response) {
    try {
      const validation = sendInvitationSchema.safeParse(req.body);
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

      if (!req.user?.organizationId && !req.user?.userId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const organizationId = req.user.organizationId!; // non-null assertion
      const inviterId = req.user.userId!; // non-null assertion

      const invitationRequest: InvitationRequest = {
        email: validation.data.email,
        role: validation.data.role,
        permissions: validation.data.permissions,
        expiresInHours: validation.data.expiresInHours,
        organizationId,
        inviterId,
        ...(validation.data.message && { message: validation.data.message }),
      };

      const result = await organizationInvitationService.sendInvitation(invitationRequest);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error,
        });
      }

      logger.info('Organization invitation sent', {
        invitationId: result.invitationId,
        email: validation.data.email,
        organizationId,
        inviterId,
      });

      return res.status(201).json({
        success: true,
        message: 'Invitation sent successfully',
        data: {
          invitationId: result.invitationId,
          invitationUrl: result.invitationUrl,
          expiresAt: result.expiresAt,
        },
      });
    } catch (error) {
      logger.error('Failed to send organization invitation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.userId,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to send invitation',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Accept organization invitation (public endpoint)
   */

  async acceptInvitation(req: AuthenticatedRequest, res: Response) {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'Invitation token is required',
        });
      }

      const validation = acceptInvitationSchema.safeParse(req.body);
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

      const userData = {
        fullName: validation.data.userData.fullName,
        ...(validation.data.userData.mobile !== undefined
          ? { mobile: validation.data.userData.mobile }
          : {}),
        ...(validation.data.userData.password !== undefined
          ? { password: validation.data.userData.password }
          : {}),
      };

      const result = await organizationInvitationService.acceptInvitation({
        token,
        userData,
      });

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error,
        });
      }

      logger.info('Organization invitation accepted', {
        token,
        userId: result.userId,
        organizationId: result.organizationId,
      });

      return res.status(200).json({
        success: true,
        message: 'Invitation accepted successfully',
        data: {
          userId: result.userId,
          organizationId: result.organizationId,
        },
      });
    } catch (error) {
      logger.error('Failed to accept organization invitation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        token: req.params['token'],
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to accept invitation',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Get invitation details by token (public endpoint)
   */
  async getInvitationByToken(req: AuthenticatedRequest, res: Response) {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'Invitation token is required',
        });
      }

      const result = await organizationInvitationService.getInvitationByToken(token);

      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.error,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Invitation details retrieved successfully',
        data: result.invitation,
      });
    } catch (error) {
      logger.error('Failed to get invitation by token', {
        error: error instanceof Error ? error.message : 'Unknown error',
        token: req.params['token'],
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to get invitation details',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Get invitation acceptance page (public)
   */
  async getInvitationAcceptancePage(req: AuthenticatedRequest, res: Response) {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'Invitation token is required',
        });
      }

      const result = await organizationInvitationService.getInvitationByToken(token);

      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.error,
        });
      }

      const invitation = result.invitation;

      // Check if invitation is already accepted or expired
      if (invitation.status !== 'PENDING') {
        return res.status(400).json({
          success: false,
          message: `Invitation has already been ${invitation.status.toLowerCase()}`,
        });
      }

      // Render HTML page using template service
      const html = templateService.renderInvitationAcceptancePage({
        organizationName: invitation.organization.name,
        inviterName: invitation.inviter.fullName,
        invitationEmail: invitation.email,
        invitationRole: invitation.role,
        expiresAt: new Date(invitation.expiresAt).toLocaleDateString(),
        invitationToken: token,
      });

      res.setHeader('Content-Type', 'text/html');
      return res.status(200).send(html);
    } catch (error) {
      logger.error('Failed to get invitation acceptance page', {
        error: error instanceof Error ? error.message : 'Unknown error',
        token: req.params['token'],
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to load invitation acceptance page',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Get organization invitations
   */
  async getOrganizationInvitations(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.organizationId && !req.user?.userId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const validation = getInvitationsSchema.safeParse(req.query);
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

      const callerId = req.user.organizationId || req.user.userId!;
      const queryParams = {
        limit: validation.data.limit,
        offset: validation.data.offset,
        ...(validation.data.status && { status: validation.data.status }),
      };

      const result = await organizationInvitationService.getOrganizationInvitations(
        callerId,
        queryParams,
      );

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Organization invitations retrieved successfully',
        data: result.data,
      });
    } catch (error) {
      logger.error('Failed to get organization invitations', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.userId,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to get invitations',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Cancel invitation
   */
  async cancelInvitation(req: AuthenticatedRequest, res: Response) {
    try {
      const { invitationId } = req.params;

      if (!invitationId) {
        return res.status(400).json({
          success: false,
          message: 'Invitation ID is required',
        });
      }

      if (!req.user?.organizationId && !req.user?.userId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const result = await organizationInvitationService.cancelInvitation(
        invitationId,
        req.user.userId,
        req.user.organizationId || req.user.userId,
      );

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error,
        });
      }

      logger.info('Organization invitation cancelled', {
        cancelledBy: req.user.userId,
        organizationId: req.user.organizationId,
      });

      return res.status(200).json({
        success: true,
        message: 'Invitation cancelled successfully',
      });
    } catch (error) {
      logger.error('Failed to cancel invitation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        invitationId: req.params['invitationId'],
        userId: req.user?.userId,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to cancel invitation',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**
   * Resend invitation
   */
  async resendInvitation(req: AuthenticatedRequest, res: Response) {
    try {
      const { invitationId } = req.params;

      if (!invitationId) {
        return res.status(400).json({
          success: false,
          message: 'Invitation ID is required',
        });
      }

      if (!req.user?.organizationId && !req.user?.userId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const result = await organizationInvitationService.resendInvitation(
        invitationId,
        req.user.userId,
        req.user.organizationId || req.user.userId,
      );

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error,
        });
      }

      logger.info('Organization invitation resent', {
        resentBy: req.user.userId,
        organizationId: req.user.organizationId,
      });

      return res.status(200).json({
        success: true,
        message: 'Invitation resent successfully',
      });
    } catch (error) {
      logger.error('Failed to resend invitation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        invitationId: req.params['invitationId'],
        userId: req.user?.userId,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to resend invitation',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }

  /**W
   * Get invitation statistics
   */
  async getInvitationStats(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user?.organizationId && !req.user?.userId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      // Safely assign organizationId as string
      const organizationId = req.user.organizationId!;

      // Get invitations with different statuses
      const [pending, accepted, expired, failed] = await Promise.all([
        organizationInvitationService.getOrganizationInvitations(organizationId, {
          status: 'PENDING',
          limit: 1,
        }),
        organizationInvitationService.getOrganizationInvitations(organizationId, {
          status: 'ACCEPTED',
          limit: 1,
        }),
        organizationInvitationService.getOrganizationInvitations(organizationId, {
          status: 'EXPIRED',
          limit: 1,
        }),
        organizationInvitationService.getOrganizationInvitations(organizationId, {
          status: 'FAILED',
          limit: 1,
        }),
      ]);

      const stats = {
        pending: pending.success ? pending.data?.pagination?.total || 0 : 0,
        accepted: accepted.success ? accepted.data?.pagination?.total || 0 : 0,
        expired: expired.success ? expired.data?.pagination?.total || 0 : 0,
        failed: failed.success ? failed.data?.pagination?.total || 0 : 0,
        total:
          (pending.success ? pending.data?.pagination?.total || 0 : 0) +
          (accepted.success ? accepted.data?.pagination?.total || 0 : 0) +
          (expired.success ? expired.data?.pagination?.total || 0 : 0) +
          (failed.success ? failed.data?.pagination?.total || 0 : 0),
      };

      return res.status(200).json({
        success: true,
        message: 'Invitation statistics retrieved successfully',
        data: stats,
      });
    } catch (error) {
      logger.error('Failed to get invitation statistics', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.user?.userId,
        organizationId: req.user?.organizationId,
      });

      return res.status(500).json({
        success: false,
        message: 'Failed to get invitation statistics',
        error: {
          code: 'INTERNAL_ERROR',
          details: 'An unexpected error occurred',
        },
      });
    }
  }
}

export const organizationInvitationController = new OrganizationInvitationController();
