import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { IModule, IModuleConfig } from './IModule';

export abstract class BaseModule implements IModule {
  abstract name: string;
  abstract version: string;
  abstract dependencies: string[];

  protected prisma!: PrismaClient;
  protected config!: IModuleConfig;
  protected router: Router;
  protected isInitialized = false;

  constructor() {
    this.router = Router();
  }

  async initialize(prisma: PrismaClient, config: IModuleConfig): Promise<void> {
    if (this.isInitialized) {
      throw new Error(`Module ${this.name} is already initialized`);
    }

    this.prisma = prisma;
    this.config = config;

    // Check dependencies
    this.validateDependencies();

    // Initialize the module
    await this.onInitialize();

    // Setup routes
    this.setupRoutes();

    this.isInitialized = true;
  }

  async shutdown(): Promise<void> {
    if (!this.isInitialized) {
      return;
    }

    await this.onShutdown();
    this.isInitialized = false;
  }

  getRoutes(): Router {
    if (!this.isInitialized) {
      throw new Error(`Module ${this.name} is not initialized`);
    }
    return this.router;
  }

  async healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; details?: any }> {
    if (!this.isInitialized) {
      return { status: 'unhealthy', details: 'Module not initialized' };
    }

    try {
      const customHealth = await this.onHealthCheck();
      return { status: 'healthy', details: customHealth };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Abstract methods to be implemented by subclasses
  protected abstract onInitialize(): Promise<void>;
  protected abstract setupRoutes(): void;
  protected abstract onShutdown(): Promise<void>;
  protected abstract onHealthCheck(): Promise<any>;

  // Helper methods
  protected validateDependencies(): void {
    // Override in subclasses if needed
  }

  protected getConfigValue<T>(key: string, defaultValue?: T): T {
    return this.config.config?.[key] ?? defaultValue;
  }

  protected requireConfigValue<T>(key: string): T {
    const value = this.config.config?.[key];
    if (value === undefined) {
      throw new Error(`Required config value '${key}' is missing for module ${this.name}`);
    }
    return value;
  }
}
