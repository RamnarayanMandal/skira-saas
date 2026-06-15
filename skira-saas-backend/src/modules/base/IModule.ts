import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

export interface IModuleConfig {
  enabled: boolean;
  dependencies?: string[];
  config?: Record<string, any>;
}

export interface IModule {
  name: string;
  version: string;
  dependencies: string[];

  // Lifecycle methods
  initialize(prisma: PrismaClient, config: IModuleConfig): Promise<void>;
  getRoutes(): Router;
  shutdown(): Promise<void>;

  // Health check
  healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; details?: any }>;
}

export interface IModuleRegistry {
  register(module: IModule, config: IModuleConfig): void;
  get(name: string): IModule | undefined;
  getAll(): Map<string, IModule>;
  initialize(): Promise<void>;
  shutdown(): Promise<void>;
}
