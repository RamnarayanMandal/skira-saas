import { IModule, IModuleConfig, IModuleRegistry } from './IModule';
import { PrismaClient } from '@prisma/client';
import { systemLogger } from '../../lib/logger';

export class ModuleRegistry implements IModuleRegistry {
  private modules = new Map<string, IModule>();
  private configs = new Map<string, IModuleConfig>();
  private prisma: PrismaClient;
  private initialized = false;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  register(module: IModule, config: IModuleConfig): void {
    if (this.initialized) {
      throw new Error(`Cannot register module ${module.name} after initialization`);
    }

    this.modules.set(module.name, module);
    this.configs.set(module.name, config);
  }

  get(name: string): IModule | undefined {
    return this.modules.get(name);
  }

  getAll(): Map<string, IModule> {
    return new Map(this.modules);
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      throw new Error('ModuleRegistry already initialized');
    }

    // Sort modules by dependencies
    const sortedModules = this.topologicalSort();

    // Initialize modules in dependency order
    for (const moduleName of sortedModules) {
      const module = this.modules.get(moduleName)!;
      const config = this.configs.get(moduleName)!;

      if (config.enabled) {
        systemLogger.info(`Initializing module: ${moduleName}`, { event: 'debug_log' });
        await module.initialize(this.prisma, config);
        systemLogger.info(`Module ${moduleName} initialized successfully`, { event: 'debug_log' });
      } else {
        systemLogger.info(`Module ${moduleName} is disabled`, { event: 'debug_log' });
      }
    }

    this.initialized = true;
  }

  async shutdown(): Promise<void> {
    if (!this.initialized) {
      return;
    }

    // Shutdown in reverse order
    const sortedModules = this.topologicalSort().reverse();

    for (const moduleName of sortedModules) {
      const module = this.modules.get(moduleName)!;
      const config = this.configs.get(moduleName)!;

      if (config.enabled) {
        systemLogger.info(`Shutting down module: ${moduleName}`, { event: 'debug_log' });
        await module.shutdown();
      }
    }

    this.initialized = false;
  }

  private topologicalSort(): string[] {
    const visited = new Set<string>();
    const visiting = new Set<string>();
    const result: string[] = [];

    const visit = (moduleName: string) => {
      if (visiting.has(moduleName)) {
        throw new Error(`Circular dependency detected involving module: ${moduleName}`);
      }

      if (visited.has(moduleName)) {
        return;
      }

      visiting.add(moduleName);

      const module = this.modules.get(moduleName);
      if (module) {
        for (const dep of module.dependencies) {
          if (this.modules.has(dep)) {
            visit(dep);
          } else {
            throw new Error(`Module ${moduleName} depends on ${dep}, but ${dep} is not registered`);
          }
        }
      }

      visiting.delete(moduleName);
      visited.add(moduleName);
      result.push(moduleName);
    };

    for (const moduleName of this.modules.keys()) {
      if (!visited.has(moduleName)) {
        visit(moduleName);
      }
    }

    return result;
  }

  async healthCheck(): Promise<Record<string, any>> {
    const health: Record<string, any> = {};

    for (const [name, module] of this.modules) {
      const config = this.configs.get(name)!;
      if (config.enabled) {
        try {
          health[name] = await module.healthCheck();
        } catch (error) {
          health[name] = {
            status: 'unhealthy',
            error: error instanceof Error ? error.message : 'Unknown error',
          };
        }
      } else {
        health[name] = { status: 'disabled' };
      }
    }

    return health;
  }
}
