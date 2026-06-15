import { systemLogger } from '../../../lib/logger';
/**
 * Organization Controller
 *
 * Enterprise-level REST API controller for organization management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Organization:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Unique identifier for the organization
 *         name:
 *           type: string
 *           description: Organization name
 *         slug:
 *           type: string
 *           description: URL-friendly organization identifier
 *         description:
 *           type: string
 *           description: Organization description
 *         website:
 *           type: string
 *           format: uri
 *           description: Organization website URL
 *         contactEmail:
 *           type: string
 *           format: email
 *           description: Primary contact email
 *         industry:
 *           type: string
 *           description: Organization industry
 *         size:
 *           type: string
 *           enum: [INDIVIDUAL, STARTUP, SMALL, MEDIUM, LARGE, ENTERPRISE]
 *           description: Organization size category
 *         status:
 *           type: string
 *           enum: [ACTIVE, SUSPENDED, DISABLED, PENDING]
 *           description: Current organization status
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         owner:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             email:
 *               type: string
 *             fullName:
 *               type: string
 *         settings:
 *           type: object
 *           properties:
 *             allowInvitations:
 *               type: boolean
 *             requireApproval:
 *               type: boolean
 *             defaultRole:
 *               type: string
 *         subscription:
 *           type: object
 *           properties:
 *             plan:
 *               type: string
 *             status:
 *               type: string
 *             expiresAt:
 *               type: string
 *               format: date-time
 *
 *     CreateOrganizationRequest:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *           description: Organization name
 *         description:
 *           type: string
 *           maxLength: 500
 *           description: Organization description
 *         industry:
 *           type: string
 *           maxLength: 100
 *           description: Organization industry
 *         size:
 *           type: string
 *           enum: [INDIVIDUAL, STARTUP, SMALL, MEDIUM, LARGE, ENTERPRISE]
 *           description: Organization size
 *         website:
 *           type: string
 *           format: uri
 *           description: Organization website
 *         contactEmail:
 *           type: string
 *           format: email
 *           description: Primary contact email
 *
 *     UpdateOrganizationRequest:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         description:
 *           type: string
 *           maxLength: 500
 *         industry:
 *           type: string
 *           maxLength: 100
 *         website:
 *           type: string
 *           format: uri
 *         contactEmail:
 *           type: string
 *           format: email
 *
 *     OrganizationMember:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         organizationId:
 *           type: string
 *           format: uuid
 *         userId:
 *           type: string
 *           format: uuid
 *         role:
 *           type: string
 *           enum: [OWNER, ADMIN, DEVELOPER, MEMBER, BILLING, VIEWER]
 *         status:
 *           type: string
 *           enum: [PENDING, ACTIVE, SUSPENDED, DISABLED]
 *         joinedAt:
 *           type: string
 *           format: date-time
 *         invitedAt:
 *           type: string
 *           format: date-time
 *         invitedBy:
 *           type: string
 *           format: uuid
 *         user:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             email:
 *               type: string
 *             fullName:
 *               type: string
 *             avatar:
 *               type: string
 *
 *     InviteMemberRequest:
 *       type: object
 *       required:
 *         - email
 *         - role
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Email address of the user to invite
 *         role:
 *           type: string
 *           enum: [OWNER, ADMIN, DEVELOPER, MEMBER, BILLING, VIEWER]
 *           description: Role to assign to the member
 *         message:
 *           type: string
 *           maxLength: 500
 *           description: Optional invitation message
 *
 *     Project:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           description: Project name
 *         description:
 *           type: string
 *           description: Project description
 *         environment:
 *           type: string
 *           enum: [DEVELOPMENT, STAGING, PRODUCTION, TESTING]
 *           description: Project environment
 *         organizationId:
 *           type: string
 *           format: uuid
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE, ARCHIVED]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         createdBy:
 *           type: string
 *           format: uuid
 *
 *     CreateProjectRequest:
 *       type: object
 *       required:
 *         - name
 *         - environment
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *           description: Project name
 *         description:
 *           type: string
 *           maxLength: 500
 *           description: Project description
 *         environment:
 *           type: string
 *           enum: [DEVELOPMENT, STAGING, PRODUCTION, TESTING]
 *           description: Project environment
 *
 *     OrganizationResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Organization'
 *
 *     OrganizationListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: object
 *           properties:
 *             organizations:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Organization'
 *             pagination:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 *
 *     MemberListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: object
 *           properties:
 *             members:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/OrganizationMember'
 *             pagination:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 *
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../auth/types/auth';
import { OrganizationService } from '../services/organization.service';
import { organizationInvitationService } from '../services/organization-invitation.service';
import { prisma } from '../../../lib/prisma';
import { AppError } from '../../../shared/utils/errors';
import {
  // createOrganizationSchema,
  // updateOrganizationSchema,
  organizationListQuerySchema,
  organizationParamsSchema,
  memberListQuerySchema,
  inviteMemberSchema,
  createProjectSchema,
  memberParamsSchema,
  updateMemberSchema,
  updateOrganizationSettingsSchema,
} from '../schemas/organization.schema';
// import { string } from 'better-auth/*';

export class OrganizationController {
  private readonly organizationService: OrganizationService;

  constructor() {
    this.organizationService = new OrganizationService(prisma);
  }

  private async handleAsyncError<T>(
    asyncFn: () => Promise<T>,
    errorMessage: string = 'An error occurred',
  ): Promise<T> {
    try {
      return await asyncFn();
    } catch (error) {
      systemLogger.error(errorMessage, {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  /**
   * @swagger
   * /api/v1/organizations:
   *   post:
   *     summary: Create a new organization
   *     description: Create a new organization with the authenticated user as owner
   *     tags: [Organizations]
   *     security:
   *       - BearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateOrganizationRequest'
   *           examples:
   *             startup:
   *               summary: Startup Organization
   *               value:
   *                 name: "TechStartup Inc"
   *                 description: "Innovative technology startup"
   *                 industry: "Technology"
   *                 size: "STARTUP"
   *                 website: "https://techstartup.com"
   *                 contactEmail: "contact@techstartup.com"
   *             enterprise:
   *               summary: Enterprise Organization
   *               value:
   *                 name: "Global Enterprise Corp"
   *                 description: "Large enterprise corporation"
   *                 industry: "Finance"
   *                 size: "ENTERPRISE"
   *                 website: "https://globalenterprise.com"
   *                 contactEmail: "admin@globalenterprise.com"
   *     responses:
   *       201:
   *         description: Organization created successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/OrganizationResponse'
   *             examples:
   *               success:
   *                 summary: Successful creation
   *                 value:
   *                   success: true
   *                   message: "Organization created successfully"
   *                   data:
   *                     id: "org_123456789"
   *                     name: "TechStartup Inc"
   *                     slug: "techstartup-inc"
   *                     description: "Innovative technology startup"
   *                     industry: "Technology"
   *                     size: "STARTUP"
   *                     status: "ACTIVE"
   *                     website: "https://techstartup.com"
   *                     contactEmail: "contact@techstartup.com"
   *                     createdAt: "2025-08-03T10:30:00Z"
   *                     updatedAt: "2025-08-03T10:30:00Z"
   *       400:
   *         description: Invalid request data
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 message:
   *                   type: string
   *                   example: "Validation failed"
   *                 errors:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       field:
   *                         type: string
   *                       message:
   *                         type: string
   *             examples:
   *               validation_error:
   *                 summary: Validation error
   *                 value:
   *                   success: false
   *                   message: "Validation failed"
   *                   errors:
   *                     - field: "name"
   *                       message: "Name is required"
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 message:
   *                   type: string
   *                   example: "Authentication required"
   *       409:
   *         description: Organization name already exists
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 message:
   *                   type: string
   *                   example: "Organization name already exists"
   *       500:
   *         description: Internal server error
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: false
   *                 message:
   *                   type: string
   *                   example: "Internal server error"
   */
  async createOrganization(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      await this.handleAsyncError(async () => {
        const userId = req.user?.userId;
        if (!userId) {
          throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
        }

        // const validatedData = createOrganizationSchema.parse({
        //   ...req.body,
        //   ...(req.body.slug && { slug: req.body.slug }),
        // });
        const validatedData = {
          ...req.body,
          ...(req.body.slug && { slug: req.body.slug }),
        };

        const organization = await this.organizationService.createOrganization(
          validatedData,
          userId,
        );

        res.status(201).json({
          success: true,
          message: 'Organization created successfully',
          data: organization,
        });
      }, 'Failed to create organization');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations:
   *   get:
   *     summary: List organizations
   *     description: Get a paginated list of organizations for the authenticated user
   *     tags: [Organizations]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           minimum: 1
   *           default: 1
   *         description: Page number for pagination
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 100
   *           default: 20
   *         description: Number of items per page
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *           maxLength: 100
   *         description: Search organizations by name or description
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [ACTIVE, SUSPENDED, DISABLED, PENDING]
   *         description: Filter by organization status
   *       - in: query
   *         name: size
   *         schema:
   *           type: string
   *           enum: [INDIVIDUAL, STARTUP, SMALL, MEDIUM, LARGE, ENTERPRISE]
   *         description: Filter by organization size
   *       - in: query
   *         name: industry
   *         schema:
   *           type: string
   *         description: Filter by industry
   *       - in: query
   *         name: sortBy
   *         schema:
   *           type: string
   *           enum: [name, createdAt, updatedAt, status]
   *           default: createdAt
   *         description: Sort field
   *       - in: query
   *         name: sortOrder
   *         schema:
   *           type: string
   *           enum: [asc, desc]
   *           default: desc
   *         description: Sort order
   *     responses:
   *       200:
   *         description: Organizations retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/OrganizationListResponse'
   *             examples:
   *               success:
   *                 summary: Successful response
   *                 value:
   *                   success: true
   *                   message: "Organizations retrieved successfully"
   *                   data:
   *                     organizations:
   *                       - id: "org_123456789"
   *                         name: "TechStartup Inc"
   *                         slug: "techstartup-inc"
   *                         description: "Innovative technology startup"
   *                         industry: "Technology"
   *                         size: "STARTUP"
   *                         status: "ACTIVE"
   *                         createdAt: "2025-08-03T10:30:00Z"
   *                     pagination:
   *                       total: 1
   *                       page: 1
   *                       limit: 20
   *                       totalPages: 1
   *       400:
   *         description: Invalid query parameters
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async listOrganizations(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      await this.handleAsyncError(async () => {
        const userId = req.user?.userId;
        if (!userId) {
          throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
        }

        const queryParams = organizationListQuerySchema.parse(req.query);

        // Mock implementation until full service is available
        const result = {
          organizations: [],
          pagination: {
            page: queryParams.page || 1,
            limit: queryParams.limit || 20,
            total: 0,
            totalPages: 0,
          },
        };

        res.json({
          success: true,
          message: 'Organizations retrieved successfully',
          data: result,
        });
      }, 'Failed to list organizations');
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}:
   *   get:
   *     summary: Get organization details
   *     description: Get detailed information about a specific organization
   *     tags: [Organizations]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *     responses:
   *       200:
   *         description: Organization details retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/OrganizationResponse'
   *             examples:
   *               success:
   *                 summary: Successful response
   *                 value:
   *                   success: true
   *                   message: "Organization details retrieved successfully"
   *                   data:
   *                     id: "org_123456789"
   *                     name: "TechStartup Inc"
   *                     slug: "techstartup-inc"
   *                     description: "Innovative technology startup"
   *                     industry: "Technology"
   *                     size: "STARTUP"
   *                     status: "ACTIVE"
   *                     website: "https://techstartup.com"
   *                     contactEmail: "contact@techstartup.com"
   *                     createdAt: "2025-08-03T10:30:00Z"
   *                     updatedAt: "2025-08-03T10:30:00Z"
   *                     owner:
   *                       id: "user_987654321"
   *                       email: "owner@techstartup.com"
   *                       fullName: "John Doe"
   *       400:
   *         description: Invalid organization ID format
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions to access this organization
   *       404:
   *         description: Organization not found
   */
  async getOrganization(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { organizationId } = req.params;
      systemLogger.info('Debug log', { event: 'debug_log' });

      const organization = await this.organizationService.getOrganizationById(
        organizationId as string,
      );

      res.json({
        success: true,
        message: 'Organization details retrieved successfully',
        data: organization,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}:
   *   put:
   *     summary: Update organization
   *     description: Update organization details (requires OWNER or ADMIN role)
   *     tags: [Organizations]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/UpdateOrganizationRequest'
   *           examples:
   *             basic_update:
   *               summary: Basic information update
   *               value:
   *                 name: "TechStartup Inc - Updated"
   *                 description: "Updated description for innovative technology startup"
   *                 website: "https://newtechstartup.com"
   *             industry_update:
   *               summary: Industry and contact update
   *               value:
   *                 industry: "Financial Technology"
   *                 contactEmail: "newcontact@techstartup.com"
   *     responses:
   *       200:
   *         description: Organization updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/OrganizationResponse'
   *             examples:
   *               success:
   *                 summary: Successful update
   *                 value:
   *                   success: true
   *                   message: "Organization updated successfully"
   *                   data:
   *                     id: "org_123456789"
   *                     name: "TechStartup Inc - Updated"
   *                     slug: "techstartup-inc"
   *                     description: "Updated description for innovative technology startup"
   *                     industry: "Financial Technology"
   *                     size: "STARTUP"
   *                     status: "ACTIVE"
   *                     website: "https://newtechstartup.com"
   *                     contactEmail: "newcontact@techstartup.com"
   *                     updatedAt: "2025-08-03T11:30:00Z"
   *       400:
   *         description: Invalid request data
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions (requires OWNER or ADMIN role)
   *       404:
   *         description: Organization not found
   *       409:
   *         description: Organization name already exists
   */
  async updateOrganization(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      const { organizationId } = organizationParamsSchema.parse(req.params);
      // const validatedData = updateOrganizationSchema.parse({
      //   ...req.body,
      //   ...(req.body.name && { name: req.body.name }),
      // });
      const validatedData = {
        ...req.body,
        ...(req.body.name && { name: req.body.name }),
      };

      const organization = await this.organizationService.updateOrganization(
        organizationId,
        validatedData,
        userId,
      );

      res.json({
        success: true,
        message: 'Organization updated successfully',
        data: organization,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}/members:
   *   get:
   *     summary: List organization members
   *     description: Get a paginated list of organization members
   *     tags: [Organization Members]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           minimum: 1
   *           default: 1
   *         description: Page number for pagination
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 100
   *           default: 20
   *         description: Number of items per page
   *       - in: query
   *         name: role
   *         schema:
   *           type: string
   *           enum: [OWNER, ADMIN, DEVELOPER, MEMBER, BILLING, VIEWER]
   *         description: Filter by member role
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [PENDING, ACTIVE, SUSPENDED, DISABLED]
   *         description: Filter by member status
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *           maxLength: 100
   *         description: Search members by name or email
   *       - in: query
   *         name: sortBy
   *         schema:
   *           type: string
   *           enum: [name, email, role, joinedAt, status]
   *           default: joinedAt
   *         description: Sort field
   *       - in: query
   *         name: sortOrder
   *         schema:
   *           type: string
   *           enum: [asc, desc]
   *           default: desc
   *         description: Sort order
   *     responses:
   *       200:
   *         description: Members retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/MemberListResponse'
   *             examples:
   *               success:
   *                 summary: Successful response
   *                 value:
   *                   success: true
   *                   message: "Members retrieved successfully"
   *                   data:
   *                     members:
   *                       - id: "member_123456789"
   *                         organizationId: "org_123456789"
   *                         userId: "user_987654321"
   *                         role: "OWNER"
   *                         status: "ACTIVE"
   *                         joinedAt: "2025-08-03T10:30:00Z"
   *                         user:
   *                           id: "user_987654321"
   *                           email: "owner@techstartup.com"
   *                           fullName: "John Doe"
   *                           avatar: "https://avatar.url"
   *                     pagination:
   *                       total: 1
   *                       page: 1
   *                       limit: 20
   *                       totalPages: 1
   *       400:
   *         description: Invalid query parameters
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions to view organization members
   *       404:
   *         description: Organization not found
   */
  async listMembers(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      const { organizationId } = organizationParamsSchema.parse(req.params);
      const queryParams = memberListQuerySchema.parse(req.query);

      // Use the actual organization service to get members
      const result = await this.organizationService.listMembers(
        organizationId,
        userId,
        queryParams,
      );

      res.json({
        success: true,
        message: 'Members retrieved successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}/members/invite:
   *   post:
   *     summary: Invite member to organization
   *     description: Send an invitation to join the organization (requires OWNER or ADMIN role)
   *     tags: [Organization Members]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/InviteMemberRequest'
   *           examples:
   *             developer_invite:
   *               summary: Invite a developer
   *               value:
   *                 email: "developer@example.com"
   *                 role: "DEVELOPER"
   *                 message: "Welcome to our development team! We're excited to have you on board."
   *             admin_invite:
   *               summary: Invite an admin
   *               value:
   *                 email: "admin@example.com"
   *                 role: "ADMIN"
   *                 message: "You've been invited to join as an administrator."
   *     responses:
   *       201:
   *         description: Member invited successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: "Member invited successfully"
   *                 data:
   *                   type: object
   *                   properties:
   *                     id:
   *                       type: string
   *                       example: "member_123456789"
   *                     organizationId:
   *                       type: string
   *                       example: "org_123456789"
   *                     email:
   *                       type: string
   *                       example: "developer@example.com"
   *                     role:
   *                       type: string
   *                       example: "DEVELOPER"
   *                     status:
   *                       type: string
   *                       example: "PENDING"
   *                     invitedAt:
   *                       type: string
   *                       format: date-time
   *                       example: "2025-08-03T11:30:00Z"
   *                     invitedBy:
   *                       type: string
   *                       example: "user_987654321"
   *                     expiresAt:
   *                       type: string
   *                       format: date-time
   *                       example: "2025-08-10T11:30:00Z"
   *       400:
   *         description: Invalid request data
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions (requires OWNER or ADMIN role)
   *       404:
   *         description: Organization not found
   *       409:
   *         description: User is already a member or has a pending invitation
   */
  async inviteMember(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      const { organizationId } = organizationParamsSchema.parse(req.params);
      const validatedData = inviteMemberSchema.parse(req.body);

      // Use the real invitation service
      const invitationRequest = {
        email: validatedData.email,
        role: validatedData.role,
        permissions: validatedData.permissions || [],
        ...(validatedData.message && { message: validatedData.message }),
        organizationId,
        inviterId: userId,
        expiresInHours: 72, // Default 72 hours
      };

      const result = await organizationInvitationService.sendInvitation(invitationRequest);

      if (!result.success) {
        throw new AppError(result.error || 'Failed to send invitation', 400, 'INVITATION_FAILED');
      }

      res.status(201).json({
        success: true,
        message: 'Member invited successfully',
        data: {
          invitationId: result.invitationId,
          invitationUrl: result.invitationUrl,
          expiresAt: result.expiresAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}/analytics:
   *   get:
   *     summary: Get organization analytics
   *     description: Get usage analytics and metrics for the organization (requires OWNER, ADMIN, or BILLING role)
   *     tags: [Organization Analytics]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *       - in: query
   *         name: startDate
   *         required: true
   *         schema:
   *           type: string
   *           format: date
   *         description: Start date for analytics (YYYY-MM-DD)
   *         example: "2025-07-01"
   *       - in: query
   *         name: endDate
   *         required: true
   *         schema:
   *           type: string
   *           format: date
   *         description: End date for analytics (YYYY-MM-DD)
   *         example: "2025-07-31"
   *       - in: query
   *         name: granularity
   *         schema:
   *           type: string
   *           enum: [hour, day, week, month]
   *           default: day
   *         description: Data granularity for time-series data
   *       - in: query
   *         name: includeProjects
   *         schema:
   *           type: boolean
   *           default: true
   *         description: Include project-level analytics
   *       - in: query
   *         name: includeMembers
   *         schema:
   *           type: boolean
   *           default: false
   *         description: Include member activity analytics
   *     responses:
   *       200:
   *         description: Analytics retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: "Analytics retrieved successfully"
   *                 data:
   *                   type: object
   *                   properties:
   *                     organizationId:
   *                       type: string
   *                       example: "org_123456789"
   *                     period:
   *                       type: object
   *                       properties:
   *                         startDate:
   *                           type: string
   *                           format: date-time
   *                           example: "2025-07-01T00:00:00Z"
   *                         endDate:
   *                           type: string
   *                           format: date-time
   *                           example: "2025-07-31T23:59:59Z"
   *                     metrics:
   *                       type: object
   *                       properties:
   *                         totalApiCalls:
   *                           type: integer
   *                           example: 150000
   *                         totalUsers:
   *                           type: integer
   *                           example: 12
   *                         activeProjects:
   *                           type: integer
   *                           example: 5
   *                         totalRevenue:
   *                           type: number
   *                           example: 2500.00
   *                         averageResponseTime:
   *                           type: number
   *                           example: 150.5
   *                         errorRate:
   *                           type: number
   *                           example: 0.02
   *                     usage:
   *                       type: object
   *                       properties:
   *                         daily:
   *                           type: array
   *                           items:
   *                             type: object
   *                             properties:
   *                               date:
   *                                 type: string
   *                                 format: date
   *                               requests:
   *                                 type: integer
   *                               users:
   *                                 type: integer
   *                         topEndpoints:
   *                           type: array
   *                           items:
   *                             type: object
   *                             properties:
   *                               endpoint:
   *                                 type: string
   *                               method:
   *                                 type: string
   *                               requests:
   *                                 type: integer
   *                               avgResponseTime:
   *                                 type: number
   *                         projectBreakdown:
   *                           type: array
   *                           items:
   *                             type: object
   *                             properties:
   *                               projectId:
   *                                 type: string
   *                               projectName:
   *                                 type: string
   *                               requests:
   *                                 type: integer
   *                               percentage:
   *                                 type: number
   *       400:
   *         description: Invalid query parameters
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions (requires OWNER, ADMIN, or BILLING role)
   *       404:
   *         description: Organization not found
   */
  async getAnalytics(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      const { organizationId } = organizationParamsSchema.parse(req.params);
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        throw new AppError('Start date and end date are required', 400, 'MISSING_DATES');
      }

      const analytics = {
        organizationId,
        period: {
          startDate: new Date(startDate as string),
          endDate: new Date(endDate as string),
        },
        metrics: {
          totalApiCalls: 0,
          totalUsers: 0,
          activeProjects: 0,
          totalRevenue: 0,
        },
        usage: {
          daily: [],
          weekly: [],
          monthly: [],
        },
      };

      res.json({
        success: true,
        message: 'Analytics retrieved successfully',
        data: analytics,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}/projects:
   *   post:
   *     summary: Create a new project
   *     description: Create a new project within the organization (requires OWNER, ADMIN, or DEVELOPER role)
   *     tags: [Projects]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateProjectRequest'
   *           examples:
   *             mobile_app:
   *               summary: Mobile app backend project
   *               value:
   *                 name: "Mobile App Backend"
   *                 description: "Backend API for iOS and Android mobile application"
   *                 environment: "DEVELOPMENT"
   *             web_platform:
   *               summary: Web platform project
   *               value:
   *                 name: "Web Platform API"
   *                 description: "RESTful API for web platform frontend"
   *                 environment: "PRODUCTION"
   *             testing_env:
   *               summary: Testing environment
   *               value:
   *                 name: "Automated Testing Suite"
   *                 description: "Environment for automated testing and quality assurance"
   *                 environment: "TESTING"
   *     responses:
   *       201:
   *         description: Project created successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: "Project created successfully"
   *                 data:
   *                   $ref: '#/components/schemas/Project'
   *             examples:
   *               success:
   *                 summary: Successful project creation
   *                 value:
   *                   success: true
   *                   message: "Project created successfully"
   *                   data:
   *                     id: "proj_123456789"
   *                     name: "Mobile App Backend"
   *                     description: "Backend API for iOS and Android mobile application"
   *                     environment: "DEVELOPMENT"
   *                     organizationId: "org_123456789"
   *                     status: "ACTIVE"
   *                     createdAt: "2025-08-03T12:00:00Z"
   *                     updatedAt: "2025-08-03T12:00:00Z"
   *                     createdBy: "user_987654321"
   *       400:
   *         description: Invalid request data
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions (requires OWNER, ADMIN, or DEVELOPER role)
   *       404:
   *         description: Organization not found
   *       409:
   *         description: Project name already exists in this organization
   */
  async createProject(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      const { organizationId } = organizationParamsSchema.parse(req.params);
      const validatedData = createProjectSchema.parse(req.body);

      // Mock implementation until full service is available
      const project = {
        id: `project_${Date.now()}`,
        name: validatedData.name,
        description: validatedData.description,
        environment: validatedData.environment,
        organizationId,
        createdBy: userId,
        createdAt: new Date(),
        status: 'ACTIVE',
      };

      res.status(201).json({
        success: true,
        message: 'Project created successfully',
        data: project,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}/members/{memberId}:
   *   delete:
   *     summary: Remove member from organization
   *     description: Remove a member from the organization (requires OWNER or ADMIN role)
   *     tags: [Organization Members]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *       - in: path
   *         name: memberId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Member ID
   *         example: "member_123456789"
   *     responses:
   *       200:
   *         description: Member removed successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: "Member removed successfully"
   *       400:
   *         description: Invalid request parameters
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions (requires OWNER or ADMIN role)
   *       404:
   *         description: Organization or member not found
   *       409:
   *         description: Cannot remove organization owner
   */
  async removeMember(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      memberParamsSchema.parse(req.params);

      // Mock implementation until full service is available
      res.json({
        success: true,
        message: 'Member removed successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}/members/{memberId}:
   *   patch:
   *     summary: Update member role
   *     description: Update the role of an organization member (requires OWNER or ADMIN role)
   *     tags: [Organization Members]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *       - in: path
   *         name: memberId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Member ID
   *         example: "member_123456789"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - role
   *             properties:
   *               role:
   *                 type: string
   *                 enum: [OWNER, ADMIN, DEVELOPER, MEMBER, BILLING, VIEWER]
   *                 description: New role for the member
   *                 example: "ADMIN"
   *           examples:
   *             promote_to_admin:
   *               summary: Promote to Admin
   *               value:
   *                 role: "ADMIN"
   *             demote_to_member:
   *               summary: Demote to Member
   *               value:
   *                 role: "MEMBER"
   *     responses:
   *       200:
   *         description: Member role updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: "Member role updated successfully"
   *                 data:
   *                   $ref: '#/components/schemas/OrganizationMember'
   *       400:
   *         description: Invalid request data
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions (requires OWNER or ADMIN role)
   *       404:
   *         description: Organization or member not found
   *       409:
   *         description: Cannot modify organization owner role
   */
  async updateMember(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      const { organizationId, memberId } = memberParamsSchema.parse(req.params);
      const validatedData = updateMemberSchema.parse(req.body);

      // Mock implementation until full service is available
      const updatedMember = {
        id: memberId,
        organizationId,
        userId: 'user_123456789',
        role: validatedData.role,
        status: 'ACTIVE',
        joinedAt: new Date(),
        updatedAt: new Date(),
        user: {
          id: 'user_123456789',
          email: 'member@example.com',
          fullName: 'John Doe',
          avatar: null,
        },
      };

      res.json({
        success: true,
        message: 'Member role updated successfully',
        data: updatedMember,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}/settings:
   *   get:
   *     summary: Get organization settings
   *     description: Get organization settings and preferences (requires OWNER, ADMIN, or BILLING role)
   *     tags: [Organization Settings]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *     responses:
   *       200:
   *         description: Organization settings retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: "Organization settings retrieved successfully"
   *                 data:
   *                   type: object
   *                   properties:
   *                     organizationId:
   *                       type: string
   *                       example: "org_123456789"
   *                     general:
   *                       type: object
   *                       properties:
   *                         allowInvitations:
   *                           type: boolean
   *                           example: true
   *                         requireApproval:
   *                           type: boolean
   *                           example: false
   *                         defaultRole:
   *                           type: string
   *                           enum: [OWNER, ADMIN, DEVELOPER, MEMBER, BILLING, VIEWER]
   *                           example: "MEMBER"
   *                         allowGuestAccess:
   *                           type: boolean
   *                           example: false
   *                         sessionTimeout:
   *                           type: integer
   *                           example: 8
   *                     branding:
   *                       type: object
   *                       properties:
   *                         logo:
   *                           type: string
   *                           format: uri
   *                           example: "https://example.com/logo.png"
   *                         primaryColor:
   *                           type: string
   *                           example: "#007bff"
   *                         secondaryColor:
   *                           type: string
   *                           example: "#6c757d"
   *                         customDomain:
   *                           type: string
   *                           example: "api.example.com"
   *                     billing:
   *                       type: object
   *                       properties:
   *                         billingEmail:
   *                           type: string
   *                           format: email
   *                           example: "billing@example.com"
   *                         invoicePrefix:
   *                           type: string
   *                           example: "INV"
   *                         taxId:
   *                           type: string
   *                           example: "123456789"
   *                         currency:
   *                           type: string
   *                           example: "USD"
   *                     security:
   *                       type: object
   *                       properties:
   *                         enforceSSO:
   *                           type: boolean
   *                           example: false
   *                         require2FA:
   *                           type: boolean
   *                           example: false
   *                         allowedDomains:
   *                           type: array
   *                           items:
   *                             type: string
   *                           example: ["example.com", "company.com"]
   *                         ipWhitelist:
   *                           type: array
   *                           items:
   *                             type: string
   *                           example: ["192.168.1.0/24"]
   *                     notifications:
   *                       type: object
   *                       properties:
   *                         emailNotifications:
   *                           type: boolean
   *                           example: true
   *                         slackWebhook:
   *                           type: string
   *                           format: uri
   *                           example: "https://hooks.slack.com/services/..."
   *                         discordWebhook:
   *                           type: string
   *                           format: uri
   *                           example: "https://discord.com/api/webhooks/..."
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions (requires OWNER, ADMIN, or BILLING role)
   *       404:
   *         description: Organization not found
   */
  async getSettings(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      const { organizationId } = organizationParamsSchema.parse(req.params);

      // Mock implementation until full service is available
      const settings = {
        organizationId,
        general: {
          allowInvitations: true,
          requireApproval: false,
          defaultRole: 'MEMBER',
          allowGuestAccess: false,
          sessionTimeout: 8,
        },
        branding: {
          logo: null,
          primaryColor: '#007bff',
          secondaryColor: '#6c757d',
          customDomain: null,
        },
        billing: {
          billingEmail: 'billing@example.com',
          invoicePrefix: 'INV',
          taxId: null,
          currency: 'USD',
        },
        security: {
          enforceSSO: false,
          require2FA: false,
          allowedDomains: [],
          ipWhitelist: [],
        },
        notifications: {
          emailNotifications: true,
          slackWebhook: null,
          discordWebhook: null,
        },
      };

      res.json({
        success: true,
        message: 'Organization settings retrieved successfully',
        data: settings,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}/settings:
   *   patch:
   *     summary: Update organization settings
   *     description: Update organization settings and preferences (requires OWNER or ADMIN role)
   *     tags: [Organization Settings]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               general:
   *                 type: object
   *                 properties:
   *                   allowInvitations:
   *                     type: boolean
   *                   requireApproval:
   *                     type: boolean
   *                   defaultRole:
   *                     type: string
   *                     enum: [OWNER, ADMIN, DEVELOPER, MEMBER, BILLING, VIEWER]
   *                   allowGuestAccess:
   *                     type: boolean
   *                   sessionTimeout:
   *                     type: integer
   *                     minimum: 1
   *                     maximum: 24
   *               branding:
   *                 type: object
   *                 properties:
   *                   logo:
   *                     type: string
   *                     format: uri
   *                   primaryColor:
   *                     type: string
   *                     pattern: '^#[0-9A-Fa-f]{6}$'
   *                   secondaryColor:
   *                     type: string
   *                     pattern: '^#[0-9A-Fa-f]{6}$'
   *                   customDomain:
   *                     type: string
   *                     format: hostname
   *               billing:
   *                 type: object
   *                 properties:
   *                   billingEmail:
   *                     type: string
   *                     format: email
   *                   invoicePrefix:
   *                     type: string
   *                     maxLength: 10
   *                   taxId:
   *                     type: string
   *                     maxLength: 50
   *                   currency:
   *                     type: string
   *                     enum: [USD, EUR, GBP, CAD, AUD, JPY]
   *               security:
   *                 type: object
   *                 properties:
   *                   enforceSSO:
   *                     type: boolean
   *                   require2FA:
   *                     type: boolean
   *                   allowedDomains:
   *                     type: array
   *                     items:
   *                       type: string
   *                       format: hostname
   *                   ipWhitelist:
   *                     type: array
   *                     items:
   *                       type: string
   *               notifications:
   *                 type: object
   *                 properties:
   *                   emailNotifications:
   *                     type: boolean
   *                   slackWebhook:
   *                     type: string
   *                     format: uri
   *                   discordWebhook:
   *                     type: string
   *                     format: uri
   *           examples:
   *             general_settings:
   *               summary: Update general settings
   *               value:
   *                 general:
   *                   allowInvitations: true
   *                   requireApproval: true
   *                   defaultRole: "DEVELOPER"
   *                   sessionTimeout: 12
   *             branding_settings:
   *               summary: Update branding
   *               value:
   *                 branding:
   *                   logo: "https://example.com/new-logo.png"
   *                   primaryColor: "#ff6b35"
   *                   secondaryColor: "#2c3e50"
   *                   customDomain: "api.mycompany.com"
   *             security_settings:
   *               summary: Update security settings
   *               value:
   *                 security:
   *                   enforceSSO: true
   *                   require2FA: true
   *                   allowedDomains: ["company.com", "subsidiary.com"]
   *     responses:
   *       200:
   *         description: Organization settings updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: "Organization settings updated successfully"
   *                 data:
   *                   type: object
   *                   description: Updated organization settings
   *       400:
   *         description: Invalid request data
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions (requires OWNER or ADMIN role)
   *       404:
   *         description: Organization not found
   */
  async updateSettings(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      const { organizationId } = organizationParamsSchema.parse(req.params);
      const validatedData = updateOrganizationSettingsSchema.parse(req.body);

      // Mock implementation until full service is available
      const updatedSettings = {
        organizationId,
        ...validatedData,
        updatedAt: new Date().toISOString(),
        updatedBy: userId,
      };

      res.json({
        success: true,
        message: 'Organization settings updated successfully',
        data: updatedSettings,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/{organizationId}/invitations:
   *   get:
   *     summary: Get organization invitations
   *     description: Get a list of invitations for the organization
   *     tags: [Organizations]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *         example: "org_123456789"
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [PENDING, ACCEPTED, EXPIRED, FAILED]
   *         description: Filter by invitation status
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default: 50
   *         description: Number of invitations to return
   *       - in: query
   *         name: offset
   *         schema:
   *           type: integer
   *           default: 0
   *         description: Number of invitations to skip
   *     responses:
   *       200:
   *         description: Invitations retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: "Invitations retrieved successfully"
   *                 data:
   *                   type: object
   *                   properties:
   *                     invitations:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           id:
   *                             type: string
   *                           email:
   *                             type: string
   *                           role:
   *                             type: string
   *                           status:
   *                             type: string
   *                           createdAt:
   *                             type: string
   *                             format: date-time
   *                     pagination:
   *                       type: object
   *                       properties:
   *                         total:
   *                           type: integer
   *                         limit:
   *                           type: integer
   *                         offset:
   *                           type: integer
   *       400:
   *         description: Invalid query parameters
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   *       404:
   *         description: Organization not found
   */
  async getInvitations(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
      }

      const { organizationId } = organizationParamsSchema.parse(req.params);
      const { status, limit = 50, offset = 0 } = req.query;

      // Use the real invitation service
      const result = await organizationInvitationService.getOrganizationInvitations(
        organizationId,
        {
          ...(status && { status: status as 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'FAILED' }),
          limit: Number(limit),
          offset: Number(offset),
        },
      );

      if (!result.success) {
        throw new AppError(
          result.error || 'Failed to retrieve invitations',
          500,
          'INVITATION_RETRIEVAL_FAILED',
        );
      }

      res.json({
        success: true,
        message: 'Invitations retrieved successfully',
        data: result.data,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/organizations/health:
   *   get:
   *     summary: Health check for organization service
   *     description: Check the health status of the organization service
   *     tags: [Organizations]
   *     responses:
   *       200:
   *         description: Service is healthy
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: "Organization service is healthy"
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   *                   example: "2025-08-03T12:00:00Z"
   *                 service:
   *                   type: string
   *                   example: "organization-controller"
   *                 version:
   *                   type: string
   *                   example: "1.0.0"
   *                 status:
   *                   type: object
   *                   properties:
   *                     database:
   *                       type: string
   *                       example: "connected"
   *                     cache:
   *                       type: string
   *                       example: "operational"
   *                     external_services:
   *                       type: string
   *                       example: "healthy"
   */
  async healthCheck(_req: AuthenticatedRequest, res: Response): Promise<void> {
    res.json({
      success: true,
      message: 'Organization service is healthy',
      timestamp: new Date().toISOString(),
      service: 'organization-controller',
      version: '1.0.0',
    });
  }
}
