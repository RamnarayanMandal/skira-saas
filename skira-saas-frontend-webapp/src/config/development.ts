/**
 * Development Configuration Helper
 * Utilities for managing development environment
 */

import { config, isDevelopment } from '@/config/environment';

export interface DevConfig {
  debugMode: boolean;
  hotReload: boolean;
  sourceMap: boolean;
  bundleAnalyzer: boolean;
  features: {
    [key: string]: boolean;
  };
}

export class DevConfigManager {
  private static instance: DevConfigManager;
  private devConfig: DevConfig;

  private constructor() {
    this.devConfig = this.loadDevConfig();
  }

  public static getInstance(): DevConfigManager {
    if (!DevConfigManager.instance) {
      DevConfigManager.instance = new DevConfigManager();
    }
    return DevConfigManager.instance;
  }

  private loadDevConfig(): DevConfig {
    return {
      debugMode: config.getTyped<boolean>('development.debugMode'),
      hotReload: config.getTyped<boolean>('development.hotReload'),
      sourceMap: config.getTyped<boolean>('development.sourceMap'),
      bundleAnalyzer: config.getTyped<boolean>('development.bundleAnalyzer'),
      features: {
        dashboard: config.getTyped<boolean>('features.dashboard'),
        analytics: config.getTyped<boolean>('features.analytics'),
        webhooks: config.getTyped<boolean>('features.webhooks'),
        apiKeys: config.getTyped<boolean>('features.apiKeys'),
        realtime: config.getTyped<boolean>('features.realtime'),
        notifications: config.getTyped<boolean>('features.notifications'),
      },
    };
  }

  public getConfig(): DevConfig {
    return this.devConfig;
  }

  public isFeatureEnabled(feature: string): boolean {
    return this.devConfig.features[feature] ?? false;
  }

  public shouldEnableDebugMode(): boolean {
    return isDevelopment() && this.devConfig.debugMode;
  }

  public updateFeature(feature: string, enabled: boolean): void {
    this.devConfig.features[feature] = enabled;

    // Persist to localStorage for development
    if (isDevelopment() && typeof localStorage !== 'undefined') {
      localStorage.setItem(`dev-feature-${feature}`, enabled.toString());
    }
  }

  public resetToDefaults(): void {
    this.devConfig = this.loadDevConfig();

    // Clear localStorage overrides
    if (isDevelopment() && typeof localStorage !== 'undefined') {
      Object.keys(this.devConfig.features).forEach(feature => {
        localStorage.removeItem(`dev-feature-${feature}`);
      });
    }
  }

  public exportConfig(): string {
    return JSON.stringify(this.devConfig, null, 2);
  }

  public importConfig(configJson: string): boolean {
    try {
      const importedConfig = JSON.parse(configJson);
      this.devConfig = { ...this.devConfig, ...importedConfig };
      return true;
    } catch {
      return false;
    }
  }
}

// Development utilities
export const devUtils = {
  /**
   * Log debug information only in development
   */
  debug: (...args: unknown[]): void => {
    if (isDevelopment()) {
      console.log('🐛 [DEBUG]:', ...args);
    }
  },

  /**
   * Measure performance of async operations
   */
  measureAsync: async <T>(label: string, operation: () => Promise<T>): Promise<T> => {
    if (!isDevelopment()) {
      return operation();
    }

    const start = performance.now();
    try {
      const result = await operation();
      const end = performance.now();
      console.log(`⏱️ [PERF] ${label}: ${(end - start).toFixed(2)}ms`);
      return result;
    } catch (error) {
      const end = performance.now();
      console.log(`❌ [PERF] ${label} failed after: ${(end - start).toFixed(2)}ms`);
      throw error;
    }
  },

  /**
   * Delay utility for development
   */
  delay: (ms?: number): Promise<void> => {
    const delayMs = ms ?? 0;
    return new Promise(resolve => setTimeout(resolve, delayMs));
  },

  /**
   * Feature flag helper
   */
  isFeatureEnabled: (feature: string): boolean => {
    return DevConfigManager.getInstance().isFeatureEnabled(feature);
  },

  /**
   * Environment info for debugging
   */
  getEnvInfo: () => ({
    environment: config.getTyped<string>('app.environment'),
    nodeEnv: import.meta.env.NODE_ENV,
    mode: import.meta.env.MODE,
    dev: import.meta.env.DEV,
    prod: import.meta.env.PROD,
    baseUrl: config.getTyped<string>('api.baseUrl'),
    features: DevConfigManager.getInstance().getConfig().features,
  }),
};

// Export singleton instance
export const devConfig = DevConfigManager.getInstance();
