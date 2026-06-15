import { BaseModule } from '../base';
import { ApiKeyController } from '../../domains/user/controllers/api-key.controller';
import { ApiKeyService } from '../../domains/user/services/api-key.service';
import { apiKeyRoutes } from '../../domains/user/routes/api-key.routes';
import { systemLogger } from '../../lib/logger';

export class ApiKeyModule extends BaseModule {
  name = 'api-keys';
  version = '1.0.0';
  dependencies: string[] = ['auth', 'user'];

  private apiKeyController!: ApiKeyController;
  private apiKeyService!: ApiKeyService;

  protected async onInitialize(): Promise<void> {
    // Initialize service
    this.apiKeyService = new ApiKeyService();

    // Initialize controller
    this.apiKeyController = new ApiKeyController();

    systemLogger.info('API Key module initialized with config:', {
      data: this.config.config,
      event: 'debug_log',
    });
  }

  protected setupRoutes(): void {
    // Mount API key routes
    this.router.use('/api-keys', apiKeyRoutes);
  }

  protected async onShutdown(): Promise<void> {
    systemLogger.info('API Key module shutting down', { event: 'debug_log' });
  }

  protected async onHealthCheck(): Promise<any> {
    try {
      // Check API key service health with minimal query
      const mockQuery = {
        organizationId: 'system',
        page: 1,
        limit: 1,
        sortBy: 'createdAt' as const,
        sortOrder: 'desc' as const,
      };
      const keysList = await this.apiKeyService.listApiKeys(mockQuery, 'system');
      const totalKeys = keysList.total || 0;

      return {
        database: 'connected',
        totalApiKeys: totalKeys,
        features: [
          'Environment-aware key management',
          'Role-based access control',
          'Usage tracking and analytics',
          'Rate limiting',
          'Key lifecycle management',
        ],
      };
    } catch (error) {
      throw new Error(`API Key module health check failed: ${error}`);
    }
  }

  // Public API for other modules
  getApiKeyService(): ApiKeyService {
    if (!this.isInitialized) {
      throw new Error('API Key module not initialized');
    }
    return this.apiKeyService;
  }

  getApiKeyController(): ApiKeyController {
    if (!this.isInitialized) {
      throw new Error('API Key module not initialized');
    }
    return this.apiKeyController;
  }

  // Module-specific methods
  async createApiKey(data: any, creatorId: string): Promise<any> {
    return this.apiKeyService.createApiKey(data, creatorId);
  }

  async getApiKeyById(id: string, includeUsage = true): Promise<any> {
    return this.apiKeyService.getApiKeyById(id, includeUsage);
  }

  async listApiKeys(query: any, userId: string): Promise<any> {
    return this.apiKeyService.listApiKeys(query, userId);
  }

  async updateApiKey(data: any, userId: string): Promise<any> {
    return this.apiKeyService.updateApiKey(data, userId);
  }

  async regenerateApiKey(
    id: string,
    data: { expiresAt?: Date; revokeOld?: boolean },
    userId: string,
  ): Promise<any> {
    return this.apiKeyService.regenerateApiKey(id, data, userId);
  }

  async revokeApiKey(id: string, reason: string, userId: string): Promise<any> {
    return this.apiKeyService.revokeApiKey(id, reason, userId);
  }

  async toggleApiKeyStatus(
    id: string,
    activate: boolean,
    reason: string | undefined,
    userId: string,
  ): Promise<any> {
    return this.apiKeyService.toggleApiKeyStatus(id, activate, reason, userId);
  }

  async validateApiKey(key: string, request?: any): Promise<any> {
    return this.apiKeyService.validateApiKey(key, request);
  }

  async getApiKeyUsageAnalytics(query: any, userId: string): Promise<any> {
    return this.apiKeyService.getApiKeyUsageAnalytics(query, userId);
  }

  async bulkRevokeApiKeys(data: any, userId: string): Promise<any> {
    return this.apiKeyService.bulkRevokeApiKeys(data, userId);
  }

  async bulkUpdateApiKeys(data: any, userId: string): Promise<any> {
    return this.apiKeyService.bulkUpdateApiKeys(data, userId);
  }
}
