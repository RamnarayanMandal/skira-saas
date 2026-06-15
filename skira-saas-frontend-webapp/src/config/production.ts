/**
 * Production Configuration Manager
 * Optimized settings and utilities for production environment
 */

import { config, isProduction } from '@/config/environment';

export interface ProductionConfig {
  optimization: {
    enableCompression: boolean;
    enableCaching: boolean;
    prefetchAssets: boolean;
    lazyLoading: boolean;
  };
  monitoring: {
    enableAnalytics: boolean;
    enableErrorTracking: boolean;
    enablePerformanceMonitoring: boolean;
    sampleRate: number;
  };
  security: {
    enableCSP: boolean;
    enableSRI: boolean;
    enableHSTS: boolean;
    allowedOrigins: string[];
  };
  features: {
    enableFeatureFlags: boolean;
    enableABTesting: boolean;
    enableBetaFeatures: boolean;
  };
}

class ProductionConfigManager {
  private static instance: ProductionConfigManager;
  private readonly prodConfig: ProductionConfig;

  private constructor() {
    this.prodConfig = this.loadProductionConfig();
  }

  public static getInstance(): ProductionConfigManager {
    if (!ProductionConfigManager.instance) {
      ProductionConfigManager.instance = new ProductionConfigManager();
    }
    return ProductionConfigManager.instance;
  }

  private loadProductionConfig(): ProductionConfig {
    return {
      optimization: {
        enableCompression: config.getTyped<boolean>('performance.compression'),
        enableCaching: config.getTyped<boolean>('performance.caching'),
        prefetchAssets: config.getTyped<boolean>('performance.prefetching'),
        lazyLoading: config.getTyped<boolean>('performance.lazyLoading'),
      },
      monitoring: {
        enableAnalytics: config.getTyped<boolean>('monitoring.analytics'),
        enableErrorTracking: config.getTyped<boolean>('monitoring.errorTracking'),
        enablePerformanceMonitoring: config.getTyped<boolean>('monitoring.performance'),
        sampleRate: config.getTyped<number>('monitoring.sampleRate'),
      },
      security: {
        enableCSP: config.getTyped<boolean>('security.contentSecurityPolicy'),
        enableSRI: config.getTyped<boolean>('security.subresourceIntegrity'),
        enableHSTS: config.getTyped<boolean>('security.hsts'),
        allowedOrigins: config
          .getTyped<string>('security.allowedOrigins')
          .split(',')
          .map(origin => origin.trim())
          .filter(Boolean),
      },
      features: {
        enableFeatureFlags: config.getTyped<boolean>('features.featureFlags'),
        enableABTesting: config.getTyped<boolean>('features.abTesting'),
        enableBetaFeatures: config.getTyped<boolean>('features.betaFeatures'),
      },
    };
  }

  public getConfig(): ProductionConfig {
    return this.prodConfig;
  }

  public isOptimizationEnabled(feature: keyof ProductionConfig['optimization']): boolean {
    return isProduction() && this.prodConfig.optimization[feature];
  }

  public isMonitoringEnabled(feature: keyof ProductionConfig['monitoring']): boolean {
    const value = this.prodConfig.monitoring[feature];
    return isProduction() && (typeof value === 'boolean' ? value : true);
  }

  public isSecurityFeatureEnabled(feature: keyof ProductionConfig['security']): boolean {
    const value = this.prodConfig.security[feature];
    return isProduction() && (typeof value === 'boolean' ? value : Boolean(value));
  }

  public getSecurityHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};

    if (this.isSecurityFeatureEnabled('enableCSP')) {
      headers['Content-Security-Policy'] = this.generateCSP();
    }

    if (this.isSecurityFeatureEnabled('enableHSTS')) {
      headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
    }

    return headers;
  }

  private generateCSP(): string {
    const directives = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self' " + config.getTyped<string>('api.baseUrl') + " https://checkout.razorpay.com https://api.razorpay.com https://lumberjack.razorpay.com https://track.razorpay.com",
      "frame-ancestors 'none'",
      "frame-src 'self' https://checkout.razorpay.com https://api.razorpay.com",
      "base-uri 'self'",
      "form-action 'self'",
    ];

    return directives.join('; ');
  }

  public getPerformanceConfig() {
    return {
      enableResourceHints: this.isOptimizationEnabled('prefetchAssets'),
      enableServiceWorker: isProduction(),
      enableCodeSplitting: isProduction(),
      chunkSize: {
        min: 20000, // 20KB
        max: 244000, // 244KB
      },
    };
  }

  public validateProductionReadiness(): ProductionReadinessReport {
    const checks: ProductionCheck[] = [
      {
        name: 'Environment Variables',
        passed: this.validateEnvironmentVariables(),
        critical: true,
      },
      {
        name: 'Security Headers',
        passed: this.isSecurityFeatureEnabled('enableCSP'),
        critical: true,
      },
      {
        name: 'Error Tracking',
        passed: this.isMonitoringEnabled('enableErrorTracking'),
        critical: false,
      },
      {
        name: 'Performance Monitoring',
        passed: this.isMonitoringEnabled('enablePerformanceMonitoring'),
        critical: false,
      },
      {
        name: 'Compression',
        passed: this.isOptimizationEnabled('enableCompression'),
        critical: false,
      },
    ];

    const criticalIssues = checks.filter(check => !check.passed && check.critical);
    const warnings = checks.filter(check => !check.passed && !check.critical);

    return {
      ready: criticalIssues.length === 0,
      checks,
      criticalIssues: criticalIssues.length,
      warnings: warnings.length,
    };
  }

  private validateEnvironmentVariables(): boolean {
    const requiredVars = ['api.baseUrl', 'app.environment', 'security.allowedOrigins'];

    return requiredVars.every(varName => {
      const value = config.get(varName);
      return value !== undefined && value !== '';
    });
  }
}

interface ProductionCheck {
  name: string;
  passed: boolean;
  critical: boolean;
}

interface ProductionReadinessReport {
  ready: boolean;
  checks: ProductionCheck[];
  criticalIssues: number;
  warnings: number;
}

// Production utilities
export const prodUtils = {
  /**
   * Initialize production optimizations
   */
  initOptimizations: (): void => {
    if (!isProduction()) return;

    const config = ProductionConfigManager.getInstance().getConfig();

    // Enable performance optimizations
    if (config.optimization.enableCaching) {
      prodUtils.enableCaching();
    }

    // Initialize monitoring
    if (config.monitoring.enablePerformanceMonitoring) {
      prodUtils.initPerformanceMonitoring();
    }
  },

  /**
   * Enable browser caching
   */
  enableCaching: (): void => {
    // Service worker registration would go here
    console.log('🚀 Production caching enabled');
  },

  /**
   * Initialize performance monitoring
   */
  initPerformanceMonitoring: (): void => {
    if (typeof window !== 'undefined' && 'performance' in window) {
      // Log Core Web Vitals
      const observer = new PerformanceObserver(list => {
        list.getEntries().forEach(entry => {
          const duration = 'duration' in entry ? entry.duration : 0;
          console.log(`📊 [Performance] ${entry.name}: ${duration}ms`);
        });
      });

      observer.observe({ entryTypes: ['measure', 'navigation'] });
    }
  },

  /**
   * Report production errors
   */
  reportError: (error: Error, context?: Record<string, unknown>): void => {
    if (!isProduction()) return;

    const config = ProductionConfigManager.getInstance().getConfig();
    if (config.monitoring.enableErrorTracking) {
      // Error tracking service integration would go here
      console.error('🚨 Production Error:', error, context);
    }
  },

  /**
   * Check production readiness
   */
  checkReadiness: (): ProductionReadinessReport => {
    return ProductionConfigManager.getInstance().validateProductionReadiness();
  },
};

// Export singleton instance
export const prodConfig = ProductionConfigManager.getInstance();

export type { ProductionReadinessReport };
