import { prisma } from '../../../lib/prisma';
import { logger } from '../../../lib/logger';
import { emailService } from '../../notification/services/email.service';
import { notificationService } from '../../notification/services/notification.service';
import { Config } from '../../../config';
import { randomBytes } from 'crypto';
import { generateTemporaryPassword } from '../../../shared/utils/password-generator';
import { userService } from '../../user/services/user.service';

export interface InvitationRequest {
  email: string;
  organizationId: string;
  inviterId: string;
  role?: string;
  permissions?: string[];
  expiresInHours?: number;
  message?: string;
}

export interface InvitationResponse {
  success: boolean;
  invitationId?: string;
  invitationToken?: string;
  invitationUrl?: string;
  expiresAt?: Date;
  error?: string;
}

export interface AcceptInvitationRequest {
  token: string;
  userData: {
    fullName: string;
    mobile?: string;
    password?: string;
  };
}

class OrganizationInvitationService {
  /**
   * Send organization invitation
   */
  async sendInvitation(request: InvitationRequest): Promise<InvitationResponse> {
    try {
      // Validate request
      if (!request.email || !request.organizationId || !request.inviterId) {
        return {
          success: false,
          error: 'Email, organization ID, and inviter ID are required',
        };
      }

      // Check if organization exists
      const organization = await prisma.organization.findUnique({
        where: { id: request.organizationId },
        include: {
          members: {
            include: {
              user: {
                select: { id: true, fullName: true, email: true },
              },
            },
          },
        },
      });

      if (!organization) {
        return {
          success: false,
          error: 'Organization not found',
        };
      }

      // Check if inviter is a member of the organization
      const inviter = organization.members.find(member => member.userId === request.inviterId);
      if (!inviter) {
        return {
          success: false,
          error: 'You are not a member of this organization',
        };
      }

      // Check if invitation already exists
      const existingInvitation = await prisma.organizationInvitation.findFirst({
        where: {
          email: request.email,
          organizationId: request.organizationId,
        },
      });

      // Generate invitation token
      const invitationToken = this.generateInvitationToken();
      const expiresInHours = request.expiresInHours || 72; // Default 72 hours
      const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);

      let invitation;

      if (existingInvitation) {
        // Check if existing invitation is still pending and not expired
        if (
          existingInvitation.status === 'PENDING' &&
          existingInvitation.expiresAt &&
          existingInvitation.expiresAt > new Date()
        ) {
          return {
            success: false,
            error: 'An active invitation has already been sent to this email address',
          };
        }

        // Update existing invitation with new details
        invitation = await prisma.organizationInvitation.update({
          where: { id: existingInvitation.id },
          data: {
            inviterId: request.inviterId,
            token: invitationToken,
            role: (request.role || 'MEMBER') as any,
            permissions: request.permissions || [],
            message: request.message || null,
            expiresAt,
            status: 'PENDING',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          include: {
            organization: {
              select: { id: true, name: true },
            },
            inviter: {
              select: { id: true, fullName: true, email: true },
            },
          },
        });
      } else {
        // Create new invitation record
        invitation = await prisma.organizationInvitation.create({
          data: {
            email: request.email,
            organizationId: request.organizationId,
            inviterId: request.inviterId,
            token: invitationToken,
            role: (request.role || 'MEMBER') as any,
            permissions: request.permissions || [],
            message: request.message || null,
            expiresAt,
            status: 'PENDING',
          },
          include: {
            organization: {
              select: { id: true, name: true },
            },
            inviter: {
              select: { id: true, fullName: true, email: true },
            },
          },
        });
      }

      // Generate invitation URL for acceptance page
      const invitationUrl = `${Config.CORS_ORIGIN}/api/v1/organization-invitations/${invitationToken}/accept-page`;

      // Send invitation email
      const emailResult = await emailService.sendOrganizationInvitation({
        to: request.email,
        organizationName: organization.name,
        inviterName: inviter.user.fullName || '',
        invitationToken,
        invitationUrl,
        expiresAt,
        organizationId: request.organizationId,
        inviterId: request.inviterId,
      });

      if (!emailResult.success) {
        // Update invitation status to failed
        await prisma.organizationInvitation.update({
          where: { id: invitation.id },
          data: { status: 'FAILED' },
        });

        logger.error('Failed to send invitation email', {
          invitationId: invitation.id,
          email: request.email,
          error: emailResult.error,
        });

        return {
          success: false,
          error: `Failed to send invitation email: ${emailResult.error}`,
        };
      }

      // Create notification record
      await notificationService.sendNotification({
        type: 'EMAIL',
        recipient: request.email,
        templateName: 'organization_invitation',
        variables: {
          ORGANIZATION_NAME: organization.name,
          INVITER_NAME: inviter.user.fullName,
          INVITATION_URL: invitationUrl,
          EXPIRES_AT: expiresAt.toLocaleDateString(),
        },
        userId: request.inviterId,
      });

      logger.info('Organization invitation sent successfully', {
        email: request.email,
        inviterId: request.inviterId,
        metadata: {
          invitationId: invitation.id,
        },
      });

      return {
        success: true,
        invitationId: invitation.id,
        invitationToken,
        invitationUrl,
        expiresAt,
      };
    } catch (error) {
      logger.error('Failed to send organization invitation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        request,
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send invitation',
      };
    }
  }

  /**
   * Accept organization invitation
   */
  async acceptInvitation(request: AcceptInvitationRequest): Promise<{
    success: boolean;
    userId?: string;
    organizationId?: string;
    error?: string;
  }> {
    try {
      // Find invitation by token
      const invitation = await prisma.organizationInvitation.findFirst({
        where: {
          token: request.token,
          status: 'PENDING',
          expiresAt: {
            gt: new Date(),
          },
        },
        include: {
          organization: {
            select: { id: true, name: true },
          },
        },
      });

      if (!invitation) {
        return {
          success: false,
          error: 'Invalid or expired invitation token',
        };
      }

      // Check if user already exists
      let user = await prisma.user.findUnique({
        where: { email: invitation.email },
      });

      if (!user) {
        // Generate a temporary password if not provided
        const tempPassword = request.userData.password || generateTemporaryPassword();

        // Hash the password using user service
        const hashedPassword = await userService.hashPassword(tempPassword);

        // Create new user
        user = await prisma.user.create({
          data: {
            email: invitation.email,
            fullName: request.userData.fullName,
            mobile: request.userData.mobile || null,
            authMethod: 'PASSWORD',
            isActive: true,
            password: hashedPassword,
          },
        });

        logger.info('New user created from invitation', {
          userId: user.id,
          email: invitation.email,
          organizationId: invitation.organizationId,
        });

        // Store the plain password temporarily for email sending
        (user as any).tempPassword = tempPassword;
      } else {
        // Update existing user if needed
        if (request.userData.fullName && user.fullName !== request.userData.fullName) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: { fullName: request.userData.fullName },
          });
        }
      }

      // Check if user is already a member of the organization
      const existingMembership = await prisma.organizationMember.findFirst({
        where: {
          userId: user.id,
          organizationId: invitation.organizationId,
        },
      });

      if (existingMembership) {
        // Update invitation status to accepted
        await prisma.organizationInvitation.update({
          where: { id: invitation.id },
          data: {
            status: 'ACCEPTED',
            acceptedAt: new Date(),
            acceptedBy: user.id,
          },
        });

        return {
          success: true,
          userId: user.id,
          organizationId: invitation.organizationId,
        };
      }

      // Add user to organization
      await prisma.organizationMember.create({
        data: {
          userId: user.id,
          organizationId: invitation.organizationId,
          role: invitation.role as
            | 'OWNER'
            | 'ADMIN'
            | 'DEVELOPER'
            | 'MEMBER'
            | 'BILLING'
            | 'VIEWER',
          permissions: invitation.permissions,
          joinedAt: new Date(),
        },
      });

      // Update invitation status
      await prisma.organizationInvitation.update({
        where: { id: invitation.id },
        data: {
          status: 'ACCEPTED',
          acceptedAt: new Date(),
          acceptedBy: user.id,
        },
      });

      // Send welcome email with login credentials
      if (user.email && user.fullName) {
        await emailService.sendWelcomeEmail({
          to: user.email,
          userName: user.fullName,
          organizationName: invitation.organization.name,
          organizationId: invitation.organizationId,
          userId: user.id,
          ...((user as any).tempPassword && {
            tempPassword: (user as any).tempPassword,
            loginUrl: `${Config.CORS_ORIGIN}/login`,
          }),
        });
      }

      // Create welcome notification
      if (user.email) {
        await notificationService.sendNotification({
          type: 'EMAIL',
          recipient: user.email,
          templateName: 'welcome_organization_member',
          variables: {
            USER_NAME: user.fullName || '',
            ORGANIZATION_NAME: invitation.organization.name,
            LOGIN_URL: `${Config.CORS_ORIGIN}/login`,
            DASHBOARD_URL: `${Config.CORS_ORIGIN}/dashboard`,
          },
          userId: user.id,
        });
      }

      logger.info('Organization invitation accepted successfully', {
        metadata: {
          invitationId: invitation.id,
        },
        userId: user.id,
        organizationId: invitation.organizationId,
      });

      return {
        success: true,
        userId: user.id,
        organizationId: invitation.organizationId,
      };
    } catch (error) {
      logger.error('Failed to accept organization invitation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        token: request.token,
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to accept invitation',
      };
    }
  }

  /**
   * Get invitation details by token
   */
  async getInvitationByToken(token: string): Promise<{
    success: boolean;
    invitation?: any;
    error?: string;
  }> {
    try {
      const invitation = await prisma.organizationInvitation.findFirst({
        where: {
          token,
          status: 'PENDING',
          expiresAt: {
            gt: new Date(),
          },
        },
        include: {
          organization: {
            select: { id: true, name: true, description: true },
          },
          inviter: {
            select: { id: true, fullName: true, email: true },
          },
        },
      });

      if (!invitation) {
        return {
          success: false,
          error: 'Invalid or expired invitation token',
        };
      }

      return {
        success: true,
        invitation,
      };
    } catch (error) {
      logger.error('Failed to get invitation by token', {
        error: error instanceof Error ? error.message : 'Unknown error',
        token,
      });

      return {
        success: false,
        error: 'Failed to get invitation details',
      };
    }
  }

  /**
   * Get organization invitations
   */
  async getOrganizationInvitations(
    organizationId: string,
    filters?: {
      status?: 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'FAILED';
      limit?: number;
      offset?: number;
    },
  ) {
    try {
      const where: any = {
        organizationId,
        ...(filters?.status && { status: filters.status }),
      };

      const [invitations, total] = await Promise.all([
        prisma.organizationInvitation.findMany({
          where,
          include: {
            inviter: {
              select: { id: true, fullName: true, email: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: filters?.limit || 50,
          skip: filters?.offset || 0,
        }),
        prisma.organizationInvitation.count({ where }),
      ]);

      return {
        success: true,
        data: {
          invitations,
          pagination: {
            total,
            limit: filters?.limit || 50,
            offset: filters?.offset || 0,
          },
        },
      };
    } catch (error) {
      logger.error('Failed to get organization invitations', {
        error: error instanceof Error ? error.message : 'Unknown error',
        organizationId,
        filters,
      });

      return {
        success: false,
        error: 'Failed to get invitations',
      };
    }
  }

  /**
   * Cancel invitation
   */
  async cancelInvitation(
    invitationId: string,
    userId: string,
    organizationId: string,
  ): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      // Check if user has permission to cancel invitation
      const membership = await prisma.organizationMember.findFirst({
        where: {
          userId,
          organizationId,
          role: { in: ['ADMIN', 'OWNER'] },
        },
      });

      if (!membership) {
        return {
          success: false,
          error: 'You do not have permission to cancel invitations',
        };
      }

      const invitation = await prisma.organizationInvitation.findFirst({
        where: {
          id: invitationId,
          organizationId,
          status: 'PENDING',
        },
      });

      if (!invitation) {
        return {
          success: false,
          error: 'Invitation not found or already processed',
        };
      }

      await prisma.organizationInvitation.update({
        where: { id: invitationId },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancelledBy: userId,
        },
      });

      logger.info('Organization invitation cancelled', {
        organizationId,
        metadata: {
          invitationId,
        },
      });

      return {
        success: true,
      };
    } catch (error) {
      logger.error('Failed to cancel invitation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        invitationId,
        userId,
        organizationId,
      });

      return {
        success: false,
        error: 'Failed to cancel invitation',
      };
    }
  }

  /**
   * Resend invitation
   */
  async resendInvitation(
    invitationId: string,
    userId: string,
    organizationId: string,
  ): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      // Check if user has permission to resend invitation
      const membership = await prisma.organizationMember.findFirst({
        where: {
          userId,
          organizationId,
          role: { in: ['ADMIN', 'OWNER'] },
        },
      });

      if (!membership) {
        return {
          success: false,
          error: 'You do not have permission to resend invitations',
        };
      }

      const invitation = await prisma.organizationInvitation.findFirst({
        where: {
          id: invitationId,
          organizationId,
          status: { in: ['PENDING', 'FAILED'] },
        },
        include: {
          organization: {
            select: { id: true, name: true },
          },
          inviter: {
            select: { id: true, fullName: true, email: true },
          },
        },
      });

      if (!invitation) {
        return {
          success: false,
          error: 'Invitation not found or cannot be resent',
        };
      }

      // Generate new token and expiration
      const newToken = this.generateInvitationToken();
      const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours

      // Update invitation
      await prisma.organizationInvitation.update({
        where: { id: invitationId },
        data: {
          token: newToken,
          expiresAt,
          status: 'PENDING',
          resentAt: new Date(),
          resentBy: userId,
        },
      });

      // Generate new invitation URL
      const invitationUrl = `${Config.CORS_ORIGIN}/api/v1/organization-invitations/${newToken}`;

      // Resend invitation email
      const emailResult = await emailService.sendOrganizationInvitation({
        to: invitation.email,
        organizationName: invitation.organization.name,
        inviterName: invitation.inviter?.fullName || '',
        invitationToken: newToken,
        invitationUrl,
        expiresAt,
        organizationId: invitation.organizationId,
        inviterId: invitation.inviterId || '',
      });

      if (!emailResult.success) {
        logger.error('Failed to resend invitation email', {
          invitationId,
          email: invitation.email,
          error: emailResult.error,
        });

        return {
          success: false,
          error: `Failed to resend invitation email: ${emailResult.error}`,
        };
      }

      logger.info('Organization invitation resent successfully', {
        email: invitation.email,
        metadata: {
          invitationId,
        },
        organizationId,
      });

      return {
        success: true,
      };
    } catch (error) {
      logger.error('Failed to resend invitation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        invitationId,
        userId,
        organizationId,
      });

      return {
        success: false,
        error: 'Failed to resend invitation',
      };
    }
  }

  /**
   * Generate secure invitation token
   */
  private generateInvitationToken(): string {
    return randomBytes(32).toString('hex');
  }

  /**
   * Clean up expired invitations (to be called by cron job)
   */
  async cleanupExpiredInvitations(): Promise<{
    success: boolean;
    cleanedCount: number;
    error?: string;
  }> {
    try {
      const result = await prisma.organizationInvitation.updateMany({
        where: {
          status: 'PENDING',
          expiresAt: {
            lt: new Date(),
          },
        },
        data: {
          status: 'EXPIRED',
        },
      });

      logger.info('Expired invitations cleaned up', {
        metadata: {
          cleanedCount: result.count,
        },
      });

      return {
        success: true,
        cleanedCount: result.count,
      };
    } catch (error) {
      logger.error('Failed to cleanup expired invitations', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      return {
        success: false,
        cleanedCount: 0,
        error: 'Failed to cleanup expired invitations',
      };
    }
  }
}

export const organizationInvitationService = new OrganizationInvitationService();
