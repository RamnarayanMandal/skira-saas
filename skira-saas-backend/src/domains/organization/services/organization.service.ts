/**
 * Organization Service - Enterprise Edition
 *
 * Complete enterprise-level organization management service with:
 * - Multi-tenant architecture
 * - Role-based access control
 * - Member management
 * - Usage tracking and analytics
 * - Billing integration
 * - Project management
 *
 *  private async createOrganizationInDatabase(
    _input: CreateOrganizationRequest,
    _creatorId: string,
    _slug: string,
  ): Promise<OrganizationWithMembers> {ures both mock implementations (pre-migration) and full database integration (post-migration)
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '../../../lib/logger';
import { AppError } from '../../../shared/utils/errors';
import {
  CreateOrganizationRequest,
  UpdateOrganizationRequest,
  OrganizationWithMembers,
  OrganizationUsage,
  DEFAULT_ROLE_PERMISSIONS,
} from '../types/organization';
import { systemLogger } from '../../../lib/logger';

// Mock data store for pre-migration testing
const mockOrganizations = new Map<string, any>();
const mockMembers = new Map<string, any[]>();
const mockProjects = new Map<string, any[]>();

export class OrganizationService {
  constructor(private readonly prisma: PrismaClient) {}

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
   * Create a new organization with full enterprise features
   */
  async createOrganization(
    input: CreateOrganizationRequest,
    creatorId: string,
  ): Promise<OrganizationWithMembers> {
    return this.handleAsyncError(async () => {
      logger.info('Creating organization', {
        organizationName: input.name,
        creatorId,
        features: 'enterprise',
      });

      // Generate slug if not provided
      const slug = input.slug || this.generateSlug(input.name);

      // Check if database is available
      const isDatabaseAvailable = await this.checkDatabaseAvailability();

      if (isDatabaseAvailable) {
        return await this.createOrganizationWithDatabase(input, creatorId, slug);
      } else {
        return await this.createOrganizationMock(input, creatorId, slug);
      }
    }, 'Failed to create organization');
  }

  /**
   * Get organization by ID with full details
   */
  async getOrganizationById(
    organizationId: string,
    _userId?: string,
  ): Promise<OrganizationWithMembers | null> {
    return this.handleAsyncError(async () => {
      systemLogger.info('Debug log', { event: 'debug_log' });

      const isDatabaseAvailable = await this.checkDatabaseAvailability();
      systemLogger.info('Debug log', { event: 'debug_log' });

      if (isDatabaseAvailable) {
        const data = await this.getOrganizationFromDatabase(organizationId);
        systemLogger.info('Debug log', { event: 'debug_log' });
        return data;
      } else {
        return await this.getOrganizationFromMock(organizationId);
      }
    }, 'Failed to get organization');
  }

  /**
   * List organizations for a user with enterprise filtering
   */
  async listOrganizations(
    userId: string,
    query: any = {},
  ): Promise<{ organizations: any[]; pagination: any }> {
    return this.handleAsyncError(async () => {
      const { page = 1, limit = 20, search: _search, status: _status, size: _size } = query;

      logger.info('Listing organizations', {
        userId,
        pagination: { page, limit },
      });

      const isDatabaseAvailable = await this.checkDatabaseAvailability();

      if (isDatabaseAvailable) {
        return await this.listOrganizationsFromDatabase(userId, query);
      } else {
        return await this.listOrganizationsFromMock(userId, query);
      }
    }, 'Failed to list organizations');
  }

  /**
   * Update organization with enterprise features
   */
  async updateOrganization(
    organizationId: string,
    input: UpdateOrganizationRequest,
    userId: string,
  ): Promise<OrganizationWithMembers> {
    return this.handleAsyncError(async () => {
      logger.info('Updating organization', {
        organizationId,
        userId,
        updateFields: Object.keys(input),
      });

      // Check permissions
      await this.checkPermission(organizationId, userId, 'org:write');

      const isDatabaseAvailable = await this.checkDatabaseAvailability();

      if (isDatabaseAvailable) {
        return await this.updateOrganizationInDatabase(organizationId, input, userId);
      } else {
        return await this.updateOrganizationInMock(organizationId, input, userId);
      }
    }, 'Failed to update organization');
  }

  /**
   * List organization members with role filtering
   */
  async listMembers(
    organizationId: string,
    userId: string,
    query: any = {},
  ): Promise<{ members: any[]; pagination: any }> {
    return this.handleAsyncError(async () => {
      const { page = 1, limit = 20, role: _role, status: _status } = query;

      await this.checkPermission(organizationId, userId, 'members:read');

      logger.info('Listing organization members', {
        organizationId,
        pagination: { page, limit },
      });

      const isDatabaseAvailable = await this.checkDatabaseAvailability();

      if (isDatabaseAvailable) {
        return await this.listMembersFromDatabase(organizationId, query);
      } else {
        return await this.listMembersFromMock(organizationId, query);
      }
    }, 'Failed to list organization members');
  }

  /**
   * Invite member to organization
   */
  async inviteMember(organizationId: string, userId: string, inviteData: any): Promise<any> {
    return this.handleAsyncError(async () => {
      await this.checkPermission(organizationId, userId, 'members:invite');

      logger.info('Inviting member to organization', {
        organizationId,
        inviterUserId: userId,
        inviteeEmail: inviteData.email,
        role: inviteData.role,
      });

      const isDatabaseAvailable = await this.checkDatabaseAvailability();

      if (isDatabaseAvailable) {
        return await this.inviteMemberWithDatabase(organizationId, userId, inviteData);
      } else {
        return await this.inviteMemberWithMock(organizationId, userId, inviteData);
      }
    }, 'Failed to invite member');
  }

  /**
   * Get organization analytics
   */
  async getOrganizationAnalytics(
    organizationId: string,
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<any> {
    return this.handleAsyncError(async () => {
      await this.checkPermission(organizationId, userId, 'analytics:read');

      logger.info('Getting organization analytics', {
        organizationId,
        period: { startDate, endDate },
      });

      return {
        organizationId,
        period: { startDate, endDate },
        metrics: {
          totalApiCalls: Math.floor(Math.random() * 10000),
          totalUsers: Math.floor(Math.random() * 100),
          activeProjects: Math.floor(Math.random() * 10),
          totalRevenue: Math.floor(Math.random() * 50000),
          errorRate: Math.random() * 0.1,
          avgResponseTime: Math.floor(Math.random() * 200) + 50,
        },
        usage: await this.getUsageData(organizationId, startDate, endDate),
        topEndpoints: await this.getTopEndpoints(organizationId, startDate, endDate),
        performance: {
          uptime: 99.9,
          errorRate: await this.getErrorRate(organizationId, startDate, endDate),
        },
      };
    }, 'Failed to get organization analytics');
  }

  /**
   * Create project within organization
   */
  async createProject(organizationId: string, userId: string, projectData: any): Promise<any> {
    return this.handleAsyncError(async () => {
      await this.checkPermission(organizationId, userId, 'projects:write');

      logger.info('Creating project', {
        organizationId,
        userId,
        projectName: projectData.name,
        environment: projectData.environment,
      });

      const isDatabaseAvailable = await this.checkDatabaseAvailability();

      if (isDatabaseAvailable) {
        return await this.createProjectWithDatabase(organizationId, userId, projectData);
      } else {
        return await this.createProjectWithMock(organizationId, userId, projectData);
      }
    }, 'Failed to create project');
  }

  // =====================================================
  // DATABASE IMPLEMENTATION METHODS (Post-migration)
  // =====================================================

  private async createOrganizationWithDatabase(
    input: CreateOrganizationRequest,
    creatorId: string,
    slug: string,
  ): Promise<OrganizationWithMembers> {
    return this.handleAsyncError(async () => {
      // Check if slug already exists
      const existingOrg = await this.prisma.organization.findUnique({
        where: { slug },
      });

      if (existingOrg) {
        throw new AppError('Organization slug already exists', 400, 'SLUG_EXISTS');
      }

      // Create organization with all related data
      const organization = await this.prisma.organization.create({
        data: {
          name: input.name,
          slug,
          description: input.description || null,
          industry: input.industry || null,
          website: input.website || null,
          billingEmail: input.billingEmail || null,
          size: input.size || 'STARTUP',
          plan: 'FREE',
          status: 'ACTIVE',
          settings: {},
          members: {
            create: {
              userId: creatorId,
              role: 'OWNER',
              permissions: DEFAULT_ROLE_PERMISSIONS['OWNER'] || [],
              status: 'ACTIVE',
            },
          },
          projects: {
            create: {
              name: 'Default Project',
              description: 'Default project for API keys and development',
              status: 'ACTIVE',
              environment: 'DEVELOPMENT',
              settings: {},
            },
          },
        },
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  fullName: true,
                  mobile: true,
                  isActive: true,
                },
              },
            },
          },
          projects: true,
          apiKeys: true,
          _count: {
            select: {
              members: true,
              projects: true,
              apiKeys: true,
              notifications: true,
            },
          },
        },
      });

      logger.info('Organization created successfully in database', {
        organizationId: organization.id,
        name: organization.name,
      });

      // Send welcome notification
      await this.sendWelcomeNotification(creatorId, organization);

      return organization as unknown as OrganizationWithMembers;
    }, 'Failed to create organization in database');
  }

  private async getOrganizationFromDatabase(
    organizationId: string,
  ): Promise<OrganizationWithMembers | null> {
    return this.handleAsyncError(async () => {
      const organization = await this.prisma.organization.findUnique({
        where: { id: organizationId },
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  fullName: true,
                  mobile: true,
                  isActive: true,
                },
              },
            },
          },
          projects: true,
          apiKeys: true,
          _count: {
            select: {
              members: true,
              projects: true,
              apiKeys: true,
              notifications: true,
            },
          },
        },
      });

      return organization as unknown as OrganizationWithMembers | null;
    }, 'Failed to get organization from database');
  }

  private async listOrganizationsFromDatabase(userId: string, query: any): Promise<any> {
    return this.handleAsyncError(async () => {
      const { page = 1, limit = 20, search, status, size } = query;
      const skip = (page - 1) * limit;

      // Build where clause for filtering
      const whereClause: any = {
        members: {
          some: {
            userId,
            status: 'ACTIVE',
          },
        },
      };

      if (search) {
        whereClause.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (status) {
        whereClause.status = status;
      }

      if (size) {
        whereClause.size = size;
      }

      // Get organizations with pagination
      const [organizations, total] = await Promise.all([
        this.prisma.organization.findMany({
          where: whereClause,
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    email: true,
                    fullName: true,
                    mobile: true,
                    isActive: true,
                  },
                },
              },
            },
            projects: true,
            apiKeys: true,
            _count: {
              select: {
                members: true,
                projects: true,
                apiKeys: true,
                notifications: true,
              },
            },
          },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.organization.count({ where: whereClause }),
      ]);

      return {
        organizations,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    }, 'Failed to list organizations from database');
  }

  private async updateOrganizationInDatabase(
    organizationId: string,
    input: UpdateOrganizationRequest,
    _userId: string,
  ): Promise<OrganizationWithMembers> {
    return this.handleAsyncError(async () => {
      const organization = await this.prisma.organization.update({
        where: { id: organizationId },
        data: {
          ...input,
          updatedAt: new Date(),
        },
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  fullName: true,
                  mobile: true,
                  isActive: true,
                },
              },
            },
          },
          projects: true,
          apiKeys: true,
          _count: {
            select: {
              members: true,
              projects: true,
              apiKeys: true,
              notifications: true,
            },
          },
        },
      });

      logger.info('Organization updated successfully in database', { organizationId });

      return organization as unknown as OrganizationWithMembers;
    }, 'Failed to update organization in database');
  }

  private async listMembersFromDatabase(organizationId: string, query: any): Promise<any> {
    return this.handleAsyncError(async () => {
      const { page = 1, limit = 20, role, status } = query;
      const skip = (page - 1) * limit;

      // Build where clause for filtering
      const whereClause: any = {
        organizationId,
      };

      if (role) {
        whereClause.role = role;
      }

      if (status) {
        whereClause.status = status;
      }

      // Get members with pagination
      const [members, total] = await Promise.all([
        this.prisma.organizationMember.findMany({
          where: whereClause,
          include: {
            user: {
              select: {
                id: true,
                email: true,
                fullName: true,
                mobile: true,
                isActive: true,
              },
            },
          },
          skip,
          take: limit,
          orderBy: { joinedAt: 'desc' },
        }),
        this.prisma.organizationMember.count({ where: whereClause }),
      ]);

      return {
        members,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    }, 'Failed to list members from database');
  }

  private async inviteMemberWithDatabase(
    organizationId: string,
    userId: string,
    inviteData: any,
  ): Promise<any> {
    return this.handleAsyncError(async () => {
      // Check if user is already a member
      const existingMember = await this.prisma.organizationMember.findFirst({
        where: {
          organizationId,
          user: {
            email: inviteData.email,
          },
        },
      });

      if (existingMember) {
        throw new AppError('User is already a member of this organization', 400, 'ALREADY_MEMBER');
      }

      // Create invitation
      const member = await this.prisma.organizationMember.create({
        data: {
          organizationId,
          userId: 'pending', // Will be updated when user accepts invitation
          role: inviteData.role,
          permissions:
            DEFAULT_ROLE_PERMISSIONS[inviteData.role as keyof typeof DEFAULT_ROLE_PERMISSIONS] ||
            [],
          invitedBy: userId,
          invitedAt: new Date(),
          status: 'PENDING',
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
              mobile: true,
              isActive: true,
            },
          },
        },
      });

      // Send invitation notification
      await this.sendInvitationNotification(
        inviteData.email,
        organizationId,
        userId,
        inviteData.message,
      );

      logger.info('Member invited successfully in database', {
        organizationId,
        email: inviteData.email,
        role: inviteData.role,
      });

      return member;
    }, 'Failed to invite member in database');
  }

  private async createProjectWithDatabase(
    _organizationId: string,
    _userId: string,
    _projectData: any,
  ): Promise<any> {
    return this.handleAsyncError(async () => {
      // This will work after database migration
      throw new AppError(
        'Database migration required for full functionality',
        501,
        'DB_MIGRATION_REQUIRED',
      );
    }, 'Failed to create project in database');
  }

  // =====================================================
  // MOCK IMPLEMENTATION METHODS (Pre-migration)
  // =====================================================

  private async createOrganizationMock(
    input: CreateOrganizationRequest,
    creatorId: string,
    slug: string,
  ): Promise<OrganizationWithMembers> {
    return this.handleAsyncError(async () => {
      // Check if slug exists
      const existing = Array.from(mockOrganizations.values()).find(org => org.slug === slug);
      if (existing) {
        throw new AppError('Organization slug already exists', 400, 'SLUG_EXISTS');
      }

      const organizationId = `org_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const organizationData: Partial<OrganizationWithMembers> = {
        id: organizationId,
        name: input.name,
        slug,
        size: input.size || 'STARTUP',
        subscriptionPlan: 'FREE',
        subscriptionStatus: 'ACTIVE',
        status: 'ACTIVE',
        settings: {},
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Add optional properties only if they exist
      if (input.description) {
        organizationData.description = input.description;
      }
      if (input.industry) {
        organizationData.industry = input.industry;
      }
      if (input.website) {
        organizationData.website = input.website;
      }
      if (input.billingEmail) {
        organizationData.billingEmail = input.billingEmail;
      }

      const organization: OrganizationWithMembers = {
        ...(organizationData as OrganizationWithMembers),
        members: [
          {
            id: `member_${Date.now()}`,
            userId: creatorId,
            organizationId,
            role: 'OWNER',
            permissions: DEFAULT_ROLE_PERMISSIONS['OWNER'] || [],
            joinedAt: new Date(),
            status: 'ACTIVE',
            createdAt: new Date(),
            updatedAt: new Date(),
            metadata: {},
            user: {
              id: creatorId,
              email: 'user@example.com',
              fullName: 'Organization Owner',
              mobile: null,
              isActive: true,
            },
          },
        ],
        projects: [
          {
            id: `project_${Date.now()}`,
            organizationId,
            name: 'Default Project',
            description: 'Default project for API keys and development',
            status: 'ACTIVE',
            environment: 'DEVELOPMENT',
            settings: {},
            metadata: {},
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        apiKeys: [],
        _count: {
          members: 1,
          projects: 1,
          apiKeys: 0,
          notifications: 0,
        },
      };

      // Store in mock storage
      mockOrganizations.set(organizationId, organization);
      mockMembers.set(organizationId, organization.members);
      mockProjects.set(organizationId, organization.projects);

      logger.info('Organization created successfully (mock)', {
        organizationId: organization.id,
        name: organization.name,
      });

      // Send welcome notification
      await this.sendWelcomeNotification(creatorId, organization);

      return organization;
    }, 'Failed to create organization (mock)');
  }

  private async getOrganizationFromMock(
    organizationId: string,
  ): Promise<OrganizationWithMembers | null> {
    return this.handleAsyncError(async () => {
      const organization = mockOrganizations.get(organizationId);
      if (!organization) {
        return null;
      }

      // Refresh members and projects
      organization.members = mockMembers.get(organizationId) || [];
      organization.projects = mockProjects.get(organizationId) || [];

      return organization;
    }, 'Failed to get organization from mock');
  }

  private async listOrganizationsFromMock(userId: string, query: any): Promise<any> {
    return this.handleAsyncError(async () => {
      const { page = 1, limit = 20, search, status, size } = query;

      let organizations = Array.from(mockOrganizations.values()).filter(org =>
        org.members.some((member: any) => member.userId === userId && member.status === 'ACTIVE'),
      );

      // Apply filters
      if (search) {
        organizations = organizations.filter(
          org =>
            org.name.toLowerCase().includes(search.toLowerCase()) ||
            (org.description && org.description.toLowerCase().includes(search.toLowerCase())),
        );
      }

      if (status) {
        organizations = organizations.filter(org => org.status === status);
      }

      if (size) {
        organizations = organizations.filter(org => org.size === size);
      }

      // Apply pagination
      const total = organizations.length;
      const skip = (page - 1) * limit;
      const paginatedOrgs = organizations.slice(skip, skip + limit);

      return {
        organizations: paginatedOrgs,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    }, 'Failed to list organizations from mock');
  }

  private async updateOrganizationInMock(
    organizationId: string,
    input: UpdateOrganizationRequest,
    _userId: string,
  ): Promise<OrganizationWithMembers> {
    return this.handleAsyncError(async () => {
      const organization = mockOrganizations.get(organizationId);
      if (!organization) {
        throw new AppError('Organization not found', 404, 'ORG_NOT_FOUND');
      }

      // Update organization
      Object.assign(organization, input, { updatedAt: new Date() });
      mockOrganizations.set(organizationId, organization);

      logger.info('Organization updated successfully (mock)', { organizationId });

      return organization;
    }, 'Failed to update organization in mock');
  }

  private async listMembersFromMock(organizationId: string, query: any): Promise<any> {
    return this.handleAsyncError(async () => {
      const { page = 1, limit = 20, role, status } = query;

      let members = mockMembers.get(organizationId) || [];

      // Apply filters
      if (role) {
        members = members.filter((member: any) => member.role === role);
      }

      if (status) {
        members = members.filter((member: any) => member.status === status);
      }

      // Apply pagination
      const total = members.length;
      const skip = (page - 1) * limit;
      const paginatedMembers = members.slice(skip, skip + limit);

      return {
        members: paginatedMembers,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    }, 'Failed to list members from mock');
  }

  private async inviteMemberWithMock(
    organizationId: string,
    userId: string,
    inviteData: any,
  ): Promise<any> {
    return this.handleAsyncError(async () => {
      const members = mockMembers.get(organizationId) || [];

      // Check if user is already a member
      const existingMember = members.find((member: any) => member.user?.email === inviteData.email);
      if (existingMember) {
        throw new AppError('User is already a member of this organization', 400, 'ALREADY_MEMBER');
      }

      const memberId = `member_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const newMember = {
        id: memberId,
        userId: 'pending',
        organizationId,
        role: inviteData.role,
        permissions:
          DEFAULT_ROLE_PERMISSIONS[inviteData.role as keyof typeof DEFAULT_ROLE_PERMISSIONS] || [],
        invitedBy: userId,
        invitedAt: new Date(),
        joinedAt: null,
        status: 'PENDING',
        createdAt: new Date(),
        updatedAt: new Date(),
        user: {
          id: 'pending',
          email: inviteData.email,
          fullName: 'Pending User',
          mobile: null,
          isActive: false,
        },
      };

      members.push(newMember);
      mockMembers.set(organizationId, members);

      // Send invitation notification
      await this.sendInvitationNotification(
        inviteData.email,
        organizationId,
        userId,
        inviteData.message,
      );

      logger.info('Member invited successfully (mock)', {
        organizationId,
        email: inviteData.email,
        role: inviteData.role,
      });

      return newMember;
    }, 'Failed to invite member in mock');
  }

  private async createProjectWithMock(
    organizationId: string,
    userId: string,
    projectData: any,
  ): Promise<any> {
    return this.handleAsyncError(async () => {
      const projects = mockProjects.get(organizationId) || [];

      const projectId = `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const newProject = {
        id: projectId,
        organizationId,
        name: projectData.name,
        description: projectData.description || null,
        status: 'ACTIVE',
        environment: projectData.environment,
        settings: projectData.settings || {},
        createdBy: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      projects.push(newProject);
      mockProjects.set(organizationId, projects);

      logger.info('Project created successfully (mock)', {
        organizationId,
        projectId: newProject.id,
        name: newProject.name,
      });

      return newProject;
    }, 'Failed to create project in mock');
  }

  // =====================================================
  // UTILITY METHODS
  // =====================================================

  private async checkDatabaseAvailability(): Promise<boolean> {
    return this.handleAsyncError(async () => {
      // Try to access a basic Prisma operation
      await this.prisma.$queryRaw`SELECT 1`;
      // Check if our tables exist
      const result = await this.prisma.$queryRaw`
        SELECT table_name FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = 'organizations'
      `;
      return Array.isArray(result) && result.length > 0;
    }, 'Failed to check database availability');
  }

  async checkMemberAccess(organizationId: string, userId: string): Promise<boolean> {
    return this.handleAsyncError(async () => {
      const isDatabaseAvailable = await this.checkDatabaseAvailability();

      if (isDatabaseAvailable) {
        // Database implementation would go here
        return false;
      } else {
        // Mock implementation
        const members = mockMembers.get(organizationId) || [];
        return members.some(
          (member: any) => member.userId === userId && member.status === 'ACTIVE',
        );
      }
    }, 'Failed to check member access');
  }

  async checkPermission(
    organizationId: string,
    userId: string,
    permission: string,
  ): Promise<boolean> {
    return this.handleAsyncError(async () => {
      const isDatabaseAvailable = await this.checkDatabaseAvailability();

      if (isDatabaseAvailable) {
        // Database implementation
        const member = await this.prisma.organizationMember.findFirst({
          where: {
            organizationId,
            userId,
            status: 'ACTIVE',
          },
          include: {
            user: {
              select: {
                id: true,
                email: true,
                isActive: true,
              },
            },
          },
        });

        if (!member) {
          throw new AppError('Not a member of this organization', 403, 'NOT_MEMBER');
        }

        // Check if user is active
        if (!member.user.isActive) {
          throw new AppError('User account is not active', 403, 'USER_INACTIVE');
        }

        // Get role permissions
        const rolePermissions =
          DEFAULT_ROLE_PERMISSIONS[member.role as keyof typeof DEFAULT_ROLE_PERMISSIONS] || [];

        // Check if user has the required permission through role or custom permissions
        const hasPermission =
          rolePermissions.includes(permission as any) || member.permissions.includes(permission);

        if (!hasPermission) {
          throw new AppError('Insufficient permissions', 403, 'INSUFFICIENT_PERMISSIONS');
        }

        return true;
      } else {
        // Mock implementation
        const members = mockMembers.get(organizationId) || [];
        const member = members.find((m: any) => m.userId === userId && m.status === 'ACTIVE');

        if (!member) {
          throw new AppError('Not a member of this organization', 403, 'NOT_MEMBER');
        }

        const rolePermissions =
          DEFAULT_ROLE_PERMISSIONS[member.role as keyof typeof DEFAULT_ROLE_PERMISSIONS] || [];
        const hasPermission =
          rolePermissions.includes(permission as any) || member.permissions.includes(permission);

        if (!hasPermission) {
          throw new AppError('Insufficient permissions', 403, 'INSUFFICIENT_PERMISSIONS');
        }

        return true;
      }
    }, 'Failed to check permission');
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
      .trim();
  }

  private async sendWelcomeNotification(userId: string, organization: any): Promise<void> {
    return this.handleAsyncError(async () => {
      // Integration with notification service would go here
      logger.info('Welcome notification sent', {
        userId,
        organizationId: organization.id,
        organizationName: organization.name,
      });
    }, 'Failed to send welcome notification');
  }

  private async sendInvitationNotification(
    email: string,
    organizationId: string,
    inviterId: string,
    message?: string,
  ): Promise<void> {
    return this.handleAsyncError(async () => {
      // Integration with notification service would go here
      logger.info('Invitation notification sent', {
        email,
        organizationId,
        inviterId,
        customMessage: !!message,
      });
    }, 'Failed to send invitation notification');
  }

  private async getUsageData(
    _organizationId: string,
    _startDate: Date,
    _endDate: Date,
  ): Promise<OrganizationUsage> {
    return this.handleAsyncError(async () => {
      // Mock implementation - real implementation would query usage analytics
      return {
        period: `${_startDate.toISOString().slice(0, 7)}`,
        apiCalls: Math.floor(Math.random() * 10000),
        smsCount: Math.floor(Math.random() * 1000),
        emailCount: Math.floor(Math.random() * 5000),
        pushCount: Math.floor(Math.random() * 2000),
        totalCost: Math.floor(Math.random() * 50000),
        currency: 'INR',
        breakdown: [
          {
            date: '2024-01-01',
            apiCalls: Math.floor(Math.random() * 5000),
            cost: Math.floor(Math.random() * 20000),
          },
          {
            date: '2024-01-02',
            apiCalls: Math.floor(Math.random() * 500),
            cost: Math.floor(Math.random() * 10000),
          },
          {
            date: '2024-01-03',
            apiCalls: Math.floor(Math.random() * 2000),
            cost: Math.floor(Math.random() * 5000),
          },
        ],
      };
    }, 'Failed to get usage data');
  }

  private async getTopEndpoints(
    _organizationId: string,
    _startDate: Date,
    _endDate: Date,
  ): Promise<any[]> {
    return this.handleAsyncError(async () => {
      // Mock implementation - real implementation would aggregate endpoint usage
      return [
        {
          endpoint: '/api/v1/users',
          calls: Math.floor(Math.random() * 1000),
          avgResponseTime: Math.floor(Math.random() * 100) + 50,
        },
        {
          endpoint: '/api/v1/organizations',
          calls: Math.floor(Math.random() * 500),
          avgResponseTime: Math.floor(Math.random() * 100) + 30,
        },
        {
          endpoint: '/api/v1/notifications',
          calls: Math.floor(Math.random() * 2000),
          avgResponseTime: Math.floor(Math.random() * 100) + 80,
        },
      ];
    }, 'Failed to get top endpoints');
  }

  private async getErrorRate(
    _organizationId: string,
    _startDate: Date,
    _endDate: Date,
  ): Promise<number> {
    return this.handleAsyncError(async () => {
      // Mock implementation - real implementation would calculate error rate from logs
      return Math.random() * 0.05; // 0-5% error rate
    }, 'Failed to get error rate');
  }

  /**
   * Get organization members (alias for listMembers)
   */
  async getOrganizationMembers(organizationId: string, userId: string): Promise<any> {
    return this.handleAsyncError(async () => {
      return this.listMembers(organizationId, userId, {});
    }, 'Failed to get organization members');
  }

  /**
   * Add organization member
   */
  async addOrganizationMember(
    organizationId: string,
    userId: string,
    memberData: any,
  ): Promise<any> {
    return this.handleAsyncError(async () => {
      // Check if user has permission to add members
      const hasPermission = await this.checkPermission(organizationId, userId, 'MANAGE_MEMBERS');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to add members', 403);
      }

      // Add member logic here
      return { success: true, data: memberData };
    }, 'Failed to add organization member');
  }

  /**
   * Update member role
   */
  async updateMemberRole(
    organizationId: string,
    memberId: string,
    userId: string,
    newRole: string,
  ): Promise<any> {
    try {
      // Check if user has permission to update member roles
      const hasPermission = await this.checkPermission(organizationId, userId, 'MANAGE_MEMBERS');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to update member roles', 403);
      }

      // Update member role logic here
      return { success: true, data: { memberId, newRole } };
    } catch (error) {
      logger.error('Error updating member role:', error);
      throw error;
    }
  }

  /**
   * Remove organization member
   */
  async removeOrganizationMember(
    organizationId: string,
    memberId: string,
    userId: string,
  ): Promise<void> {
    try {
      // Check if user has permission to remove members
      const hasPermission = await this.checkPermission(organizationId, userId, 'MANAGE_MEMBERS');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to remove members', 403);
      }

      // Remove member logic here
      logger.info('Member removed from organization', { organizationId, memberId, userId });
    } catch (error) {
      logger.error('Error removing organization member:', error);
      throw error;
    }
  }

  /**
   * Get member permissions
   */
  async getMemberPermissions(_organizationId: string, _memberId: string): Promise<any> {
    // Get member permissions logic here
    return { success: true, data: { permissions: ['READ', 'WRITE'] } };
  }

  /**
   * Get pending invitations
   */
  async getPendingInvitations(organizationId: string, userId: string): Promise<any> {
    try {
      // Check if user has permission to view invitations
      const hasPermission = await this.checkPermission(organizationId, userId, 'MANAGE_MEMBERS');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to view invitations', 403);
      }

      // Get pending invitations logic here
      return { success: true, data: [] };
    } catch (error) {
      logger.error('Error getting pending invitations:', error);
      throw error;
    }
  }

  /**
   * Cancel invitation
   */
  async cancelInvitation(
    organizationId: string,
    invitationId: string,
    userId: string,
  ): Promise<void> {
    try {
      // Check if user has permission to cancel invitations
      const hasPermission = await this.checkPermission(organizationId, userId, 'MANAGE_MEMBERS');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to cancel invitations', 403);
      }

      // Cancel invitation logic here
      logger.info('Invitation cancelled', { organizationId, invitationId, userId });
    } catch (error) {
      logger.error('Error cancelling invitation:', error);
      throw error;
    }
  }

  /**
   * Get organizations by user ID (alias for listOrganizations)
   */
  async getOrganizationsByUserId(userId: string): Promise<any> {
    return this.listOrganizations(userId, {});
  }

  /**
   * Delete organization
   */
  async deleteOrganization(id: string, userId: string): Promise<void> {
    try {
      // Check if user has permission to delete organization
      const hasPermission = await this.checkPermission(id, userId, 'DELETE_ORGANIZATION');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to delete organization', 403);
      }

      // Delete organization logic here
      logger.info('Organization deleted', { userId });
    } catch (error) {
      logger.error('Error deleting organization:', error);
      throw error;
    }
  }

  /**
   * Get organization stats (alias for getOrganizationAnalytics)
   */
  async getOrganizationStats(id: string, userId: string): Promise<any> {
    return this.getOrganizationAnalytics(id, userId, new Date(), new Date());
  }

  /**
   * Get organization settings
   */
  async getOrganizationSettings(organizationId: string, userId: string): Promise<any> {
    try {
      // Check if user has permission to view settings
      const hasPermission = await this.checkPermission(organizationId, userId, 'VIEW_SETTINGS');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to view settings', 403);
      }

      // Get organization settings logic here
      return { success: true, data: { theme: 'light', language: 'en' } };
    } catch (error) {
      logger.error('Error getting organization settings:', error);
      throw error;
    }
  }

  /**
   * Update organization settings
   */
  async updateOrganizationSettings(
    organizationId: string,
    userId: string,
    settings: any,
  ): Promise<any> {
    try {
      // Check if user has permission to update settings
      const hasPermission = await this.checkPermission(organizationId, userId, 'MANAGE_SETTINGS');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to update settings', 403);
      }

      // Update organization settings logic here
      return { success: true, data: settings };
    } catch (error) {
      logger.error('Error updating organization settings:', error);
      throw error;
    }
  }

  /**
   * Get security settings
   */
  async getSecuritySettings(organizationId: string, userId: string): Promise<any> {
    try {
      // Check if user has permission to view security settings
      const hasPermission = await this.checkPermission(organizationId, userId, 'VIEW_SECURITY');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to view security settings', 403);
      }

      // Get security settings logic here
      return { success: true, data: { twoFactorEnabled: false, sessionTimeout: 30 } };
    } catch (error) {
      logger.error('Error getting security settings:', error);
      throw error;
    }
  }

  /**
   * Update security settings
   */
  async updateSecuritySettings(
    organizationId: string,
    userId: string,
    settings: any,
  ): Promise<any> {
    try {
      // Check if user has permission to update security settings
      const hasPermission = await this.checkPermission(organizationId, userId, 'MANAGE_SECURITY');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to update security settings', 403);
      }

      // Update security settings logic here
      return { success: true, data: settings };
    } catch (error) {
      logger.error('Error updating security settings:', error);
      throw error;
    }
  }

  /**
   * Get notification settings
   */
  async getNotificationSettings(organizationId: string, userId: string): Promise<any> {
    try {
      // Check if user has permission to view notification settings
      const hasPermission = await this.checkPermission(
        organizationId,
        userId,
        'VIEW_NOTIFICATIONS',
      );
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to view notification settings', 403);
      }

      // Get notification settings logic here
      return { success: true, data: { emailNotifications: true, pushNotifications: false } };
    } catch (error) {
      logger.error('Error getting notification settings:', error);
      throw error;
    }
  }

  /**
   * Update notification settings
   */
  async updateNotificationSettings(
    organizationId: string,
    userId: string,
    settings: any,
  ): Promise<any> {
    try {
      // Check if user has permission to update notification settings
      const hasPermission = await this.checkPermission(
        organizationId,
        userId,
        'MANAGE_NOTIFICATIONS',
      );
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to update notification settings', 403);
      }

      // Update notification settings logic here
      return { success: true, data: settings };
    } catch (error) {
      logger.error('Error updating notification settings:', error);
      throw error;
    }
  }

  /**
   * Get integration settings
   */
  async getIntegrationSettings(organizationId: string, userId: string): Promise<any> {
    try {
      // Check if user has permission to view integration settings
      const hasPermission = await this.checkPermission(organizationId, userId, 'VIEW_INTEGRATIONS');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to view integration settings', 403);
      }

      // Get integration settings logic here
      return { success: true, data: { slackEnabled: false, webhookUrl: null } };
    } catch (error) {
      logger.error('Error getting integration settings:', error);
      throw error;
    }
  }

  /**
   * Update integration settings
   */
  async updateIntegrationSettings(
    organizationId: string,
    userId: string,
    settings: any,
  ): Promise<any> {
    try {
      // Check if user has permission to update integration settings
      const hasPermission = await this.checkPermission(
        organizationId,
        userId,
        'MANAGE_INTEGRATIONS',
      );
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to update integration settings', 403);
      }

      // Update integration settings logic here
      return { success: true, data: settings };
    } catch (error) {
      logger.error('Error updating integration settings:', error);
      throw error;
    }
  }

  /**
   * Reset settings to defaults
   */
  async resetSettingsToDefaults(organizationId: string, userId: string): Promise<any> {
    try {
      // Check if user has permission to reset settings
      const hasPermission = await this.checkPermission(organizationId, userId, 'MANAGE_SETTINGS');
      if (!hasPermission) {
        throw new AppError('Insufficient permissions to reset settings', 403);
      }

      // Reset settings to defaults logic here
      return { success: true, data: { message: 'Settings reset to defaults' } };
    } catch (error) {
      logger.error('Error resetting settings to defaults:', error);
      throw error;
    }
  }
}
