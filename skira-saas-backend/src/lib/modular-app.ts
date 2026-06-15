import { Express, Router } from 'express';
import { PrismaClient } from '@prisma/client';
import {
  ModuleRegistry,
  AuthModule,
  NotificationModule,
  SecurityModule,
  UserModule,
  OrganizationModule,
  ApiKeyModule,
} from '../modules';
import { AppModuleConfig, getModuleConfig } from '../config/modules.config';
import { systemLogger } from './logger';

export class ModularApp {
  private readonly app: Express;
  // private readonly prisma: PrismaClient;
  private readonly moduleRegistry: ModuleRegistry;
  private readonly config: AppModuleConfig;

  constructor(app: Express, prisma: PrismaClient, configOverrides?: Partial<AppModuleConfig>) {
    this.app = app;
    // this.prisma = prisma;
    this.config = getModuleConfig(configOverrides);
    this.moduleRegistry = new ModuleRegistry(prisma);
  }

  async initialize(): Promise<void> {
    // Register all modules
    this.registerModules();

    // Initialize all modules
    await this.moduleRegistry.initialize();

    // Setup routes
    this.setupRoutes();

    systemLogger.info('Modular app initialized successfully', {
      event: 'modular_app_initialized',
    });
  }

  private registerModules(): void {
    // Register modules in dependency order
    this.moduleRegistry.register(new UserModule(), this.config.user);
    this.moduleRegistry.register(new AuthModule(), this.config.auth);
    this.moduleRegistry.register(new SecurityModule(), this.config.security);
    this.moduleRegistry.register(new NotificationModule(), this.config.notification);
    this.moduleRegistry.register(new OrganizationModule(), this.config.organization);
    this.moduleRegistry.register(new ApiKeyModule(), this.config['api-keys']);
  }

  private setupRoutes(): void {
    // Create API router
    const apiRouter = Router();

    // Mount all module routes
    for (const [name, module] of this.moduleRegistry.getAll()) {
      const moduleConfig = this.getModuleConfig(name);
      if (moduleConfig?.enabled) {
        apiRouter.use(module.getRoutes());
        systemLogger.debug(`Mounted routes for module: ${name}`, {
          event: 'module_routes_mounted',
          module: name,
        });
      }
    }

    // Health check endpoint for all modules
    apiRouter.get('/health', async (_req, res) => {
      try {
        const health = await this.moduleRegistry.healthCheck();
        const overallStatus = Object.values(health).every(
          h => h.status === 'healthy' || h.status === 'disabled',
        )
          ? 'healthy'
          : 'unhealthy';

        res.status(overallStatus === 'healthy' ? 200 : 503).json({
          status: overallStatus,
          timestamp: new Date().toISOString(),
          modules: health,
        });
      } catch (error) {
        res.status(503).json({
          status: 'unhealthy',
          timestamp: new Date().toISOString(),
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    });

    // Mount API router
    this.app.use('/api', apiRouter);
  }

  private getModuleConfig(moduleName: string) {
    return (this.config as any)[moduleName];
  }

  async shutdown(): Promise<void> {
    await this.moduleRegistry.shutdown();
    systemLogger.info('Modular app shut down successfully', {
      event: 'modular_app_shutdown',
    });
  }

  // Public API for accessing modules
  public getModule<T>(name: string): T | undefined {
    return this.moduleRegistry.get(name) as T;
  }

  public getAuthModule(): AuthModule | undefined {
    return this.getModule<AuthModule>('auth');
  }

  public getNotificationModule(): NotificationModule | undefined {
    return this.getModule<NotificationModule>('notification');
  }

  public getSecurityModule(): SecurityModule | undefined {
    return this.getModule<SecurityModule>('security');
  }

  public getUserModule(): UserModule | undefined {
    return this.getModule<UserModule>('user');
  }

  public getModuleRegistry(): ModuleRegistry {
    return this.moduleRegistry;
  }
}
