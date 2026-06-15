import { BaseModule } from '../base';
import { OrganizationController } from '../../domains/organization/controllers/organization.controller';
import { OrganizationService } from '../../domains/organization/services/organization.service';
import organizationRouter from '../../domains/organization/routes/organization.routes';
import { systemLogger } from '../../lib/logger';

export class OrganizationModule extends BaseModule {
  name = 'organization';
  version = '1.0.0';
  dependencies: string[] = ['auth', 'user'];

  private organizationController!: OrganizationController;
  private organizationService!: OrganizationService;

  protected async onInitialize(): Promise<void> {
    // Initialize service with Prisma client
    this.organizationService = new OrganizationService(this.prisma);

    // Initialize controller
    this.organizationController = new OrganizationController();

    systemLogger.info('Organization module initialized with config:', {
      config: this.config.config,
      event: 'debug_log',
    });
  }

  protected setupRoutes(): void {
    // Mount organization routes
    this.router.use('/organizations', organizationRouter);
  }

  protected async onShutdown(): Promise<void> {
    systemLogger.info('Organization module shutting down', { event: 'debug_log' });
  }

  protected async onHealthCheck(): Promise<any> {
    try {
      // Check organization service health
      const orgList = await this.organizationService.listOrganizations('system', {
        page: 1,
        limit: 1,
      });
      const totalOrgs = orgList.pagination?.total || 0;

      return {
        database: 'connected',
        totalOrganizations: totalOrgs,
        features: [
          'Multi-tenant architecture',
          'Role-based access control',
          'Member management',
          'Project organization',
          'Usage analytics',
        ],
      };
    } catch (error) {
      throw new Error(`Organization module health check failed: ${error}`);
    }
  }

  // Public API for other modules
  getOrganizationService(): OrganizationService {
    if (!this.isInitialized) {
      throw new Error('Organization module not initialized');
    }
    return this.organizationService;
  }

  getOrganizationController(): OrganizationController {
    if (!this.isInitialized) {
      throw new Error('Organization module not initialized');
    }
    return this.organizationController;
  }

  // Module-specific methods
  async createOrganization(data: any, creatorId: string): Promise<any> {
    return this.organizationService.createOrganization(data, creatorId);
  }

  async getOrganizationById(id: string, userId?: string): Promise<any> {
    return this.organizationService.getOrganizationById(id, userId);
  }

  async listOrganizations(userId: string, query?: any): Promise<any> {
    return this.organizationService.listOrganizations(userId, query);
  }

  async updateOrganization(id: string, data: any, userId: string): Promise<any> {
    return this.organizationService.updateOrganization(id, data, userId);
  }

  async getOrganizationMembers(organizationId: string, userId: string): Promise<any> {
    return this.organizationService.listMembers(organizationId, userId, {});
  }

  async inviteMember(organizationId: string, inviteData: any, inviterId: string): Promise<any> {
    return this.organizationService.inviteMember(organizationId, inviterId, inviteData);
  }

  async getOrganizationAnalytics(
    organizationId: string,
    userId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<any> {
    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Default to 30 days ago
    const end = endDate || new Date(); // Default to now
    return this.organizationService.getOrganizationAnalytics(organizationId, userId, start, end);
  }

  async createProject(organizationId: string, projectData: any, userId: string): Promise<any> {
    return this.organizationService.createProject(organizationId, userId, projectData);
  }
}
