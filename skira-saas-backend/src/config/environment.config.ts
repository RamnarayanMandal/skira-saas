/**
 * @fileoverview Environment-Specific Configuration
 * @description Manages development vs production configurations for optimal use cases
 */

import { Config } from './index';
import { systemLogger } from '../lib/logger';

export interface EnvironmentConfig {
  // Middleware Configuration
  middleware: {
    enableRequestLogging: boolean;
    enableBodyLogging: boolean;
    enableHeaderLogging: boolean;
    enableSwaggerUI: boolean;
    enableCORS: boolean;
    corsOrigins: string | string[];
    enableHelmet: boolean;
    enableCompression: boolean;
    enableMorgan: boolean;
  };

  // Security Configuration
  security: {
    enforceHTTPS: boolean;
    enableCSP: boolean;
    enableHSTS: boolean;
    enableIPFiltering: boolean;
    allowedIPs: string[];
    blockedIPs: string[];
    enableRateLimiting: boolean;
    rateLimit: {
      windowMs: number;
      maxRequests: number;
      skipSuccessfulRequests: boolean;
    };
    sessionSecurity: {
      secure: boolean;
      httpOnly: boolean;
      sameSite: 'strict' | 'lax' | 'none';
    };
  };

  // Logging Configuration
  logging: {
    level: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';
    enablePrettyPrint: boolean;
    enableFileLogging: boolean;
    enableElasticSearch: boolean;
    enableMetrics: boolean;
    slowRequestThreshold: number;
    logSqlQueries: boolean;
    logSensitiveData: boolean;
    enableErrorStackTrace: boolean;
  };

  // Database Configuration
  database: {
    enableQueryLogging: boolean;
    enableSlowQueryLog: boolean;
    connectionPoolSize: number;
    enableMigrationValidation: boolean;
    enableSeedData: boolean;
  };

  // Performance Configuration
  performance: {
    enableCompression: boolean;
    enableCaching: boolean;
    cacheMaxAge: number;
    enableEtag: boolean;
    enableProfiling: boolean;
    requestTimeout: number;
    bodyLimit: string;
  };

  // Error Handling
  errorHandling: {
    exposeErrorDetails: boolean;
    enableErrorReporting: boolean;
    enableStackTrace: boolean;
    notifyOnCriticalErrors: boolean;
  };

  // Features
  features: {
    enableAPIDocumentation: boolean;
    enableHealthChecks: boolean;
    enableMetricsEndpoint: boolean;
    enableDebugEndpoints: boolean;
    enableTestRoutes: boolean;
    enableFileUploads: boolean;
    // Enterprise features
    enableRazorpayIntegration: boolean;
    enableSMSIntegration: boolean;
    enableEmailIntegration: boolean;
  };
}

/**
 * Development Environment Configuration
 */
const developmentConfig: EnvironmentConfig = {
  middleware: {
    enableRequestLogging: true,
    enableBodyLogging: true,
    enableHeaderLogging: true,
    enableSwaggerUI: true,
    enableCORS: true,
    corsOrigins: ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:5173'],
    enableHelmet: false, // Disabled for development to allow Swagger UI
    enableCompression: false,
    enableMorgan: true,
  },

  security: {
    enforceHTTPS: false,
    enableCSP: false,
    enableHSTS: false,
    enableIPFiltering: false,
    allowedIPs: ['127.0.0.1', '::1', 'localhost'],
    blockedIPs: [],
    enableRateLimiting: true,
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: 100,
      skipSuccessfulRequests: true,
    },
    sessionSecurity: {
      secure: false,
      httpOnly: true,
      sameSite: 'lax',
    },
  },

  logging: {
    level: 'debug',
    enablePrettyPrint: true,
    enableFileLogging: false,
    enableElasticSearch: false,
    enableMetrics: true,
    slowRequestThreshold: 1000,
    logSqlQueries: true,
    logSensitiveData: true,
    enableErrorStackTrace: true,
  },

  database: {
    enableQueryLogging: true,
    enableSlowQueryLog: true,
    connectionPoolSize: 5,
    enableMigrationValidation: true,
    enableSeedData: true,
  },

  performance: {
    enableCompression: false,
    enableCaching: false,
    cacheMaxAge: 0,
    enableEtag: false,
    enableProfiling: true,
    requestTimeout: 30000,
    bodyLimit: '10mb',
  },

  errorHandling: {
    exposeErrorDetails: true,
    enableErrorReporting: false,
    enableStackTrace: true,
    notifyOnCriticalErrors: false,
  },

  features: {
    enableAPIDocumentation: true,
    enableHealthChecks: true,
    enableMetricsEndpoint: true,
    enableDebugEndpoints: true,
    enableTestRoutes: true,
    enableFileUploads: true,
    enableRazorpayIntegration: true,
    enableSMSIntegration: true,
    enableEmailIntegration: true,
  },
};

/**
 * Production Environment Configuration
 */
const productionConfig: EnvironmentConfig = {
  middleware: {
    enableRequestLogging: false,
    enableBodyLogging: false,
    enableHeaderLogging: false,
    enableSwaggerUI: false,
    enableCORS: true,
    corsOrigins: Config.CORS_ORIGIN,
    enableHelmet: true,
    enableCompression: true,
    enableMorgan: false,
  },

  security: {
    enforceHTTPS: true,
    enableCSP: true,
    enableHSTS: true,
    enableIPFiltering: true,
    allowedIPs: [],
    blockedIPs: [],
    enableRateLimiting: true,
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: 100,
      skipSuccessfulRequests: true,
    },
    sessionSecurity: {
      secure: true,
      httpOnly: true,
      sameSite: 'strict',
    },
  },

  logging: {
    level: 'info',
    enablePrettyPrint: false,
    enableFileLogging: true,
    enableElasticSearch: true,
    enableMetrics: true,
    slowRequestThreshold: 5000,
    logSqlQueries: false,
    logSensitiveData: false,
    enableErrorStackTrace: false,
  },

  database: {
    enableQueryLogging: false,
    enableSlowQueryLog: true,
    connectionPoolSize: 20,
    enableMigrationValidation: false,
    enableSeedData: false,
  },

  performance: {
    enableCompression: true,
    enableCaching: true,
    cacheMaxAge: 86400, // 24 hours
    enableEtag: true,
    enableProfiling: false,
    requestTimeout: 30000,
    bodyLimit: '10mb',
  },

  errorHandling: {
    exposeErrorDetails: false,
    enableErrorReporting: true,
    enableStackTrace: false,
    notifyOnCriticalErrors: true,
  },

  features: {
    enableAPIDocumentation: false,
    enableHealthChecks: true,
    enableMetricsEndpoint: true,
    enableDebugEndpoints: false,
    enableTestRoutes: false,
    enableFileUploads: true,
    enableRazorpayIntegration: true,
    enableSMSIntegration: true,
    enableEmailIntegration: true,
  },
};

/**
 * Test Environment Configuration
 */
const testConfig: EnvironmentConfig = {
  middleware: {
    enableRequestLogging: false,
    enableBodyLogging: false,
    enableHeaderLogging: false,
    enableSwaggerUI: false,
    enableCORS: true,
    corsOrigins: ['http://localhost:3000'],
    enableHelmet: false,
    enableCompression: false,
    enableMorgan: false,
  },

  security: {
    enforceHTTPS: false,
    enableCSP: false,
    enableHSTS: false,
    enableIPFiltering: false,
    allowedIPs: ['127.0.0.1', '::1'],
    blockedIPs: [],
    enableRateLimiting: false,
    rateLimit: {
      windowMs: 15 * 60 * 1000,
      maxRequests: 1000,
      skipSuccessfulRequests: true,
    },
    sessionSecurity: {
      secure: false,
      httpOnly: true,
      sameSite: 'lax',
    },
  },

  logging: {
    level: 'error',
    enablePrettyPrint: false,
    enableFileLogging: false,
    enableElasticSearch: false,
    enableMetrics: false,
    slowRequestThreshold: 1000,
    logSqlQueries: false,
    logSensitiveData: false,
    enableErrorStackTrace: false,
  },

  database: {
    enableQueryLogging: false,
    enableSlowQueryLog: false,
    connectionPoolSize: 1,
    enableMigrationValidation: false,
    enableSeedData: false,
  },

  performance: {
    enableCompression: false,
    enableCaching: false,
    cacheMaxAge: 0,
    enableEtag: false,
    enableProfiling: false,
    requestTimeout: 10000,
    bodyLimit: '1mb',
  },

  errorHandling: {
    exposeErrorDetails: false,
    enableErrorReporting: false,
    enableStackTrace: false,
    notifyOnCriticalErrors: false,
  },

  features: {
    enableAPIDocumentation: false,
    enableHealthChecks: false,
    enableMetricsEndpoint: false,
    enableDebugEndpoints: false,
    enableTestRoutes: true,
    enableFileUploads: false,
    enableRazorpayIntegration: false,
    enableSMSIntegration: false,
    enableEmailIntegration: false,
  },
};

/**
 * Staging Environment Configuration
 */
const stagingConfig: EnvironmentConfig = {
  ...productionConfig,
  middleware: {
    ...productionConfig.middleware,
    enableSwaggerUI: true, // Enable for staging testing
    enableRequestLogging: true,
  },
  logging: {
    ...productionConfig.logging,
    level: 'debug',
    enablePrettyPrint: true,
  },
  errorHandling: {
    ...productionConfig.errorHandling,
    exposeErrorDetails: true,
    enableStackTrace: true,
  },
  features: {
    ...productionConfig.features,
    enableAPIDocumentation: true,
    enableDebugEndpoints: true,
  },
};

/**
 * Get environment-specific configuration
 */
export function getEnvironmentConfig(): EnvironmentConfig {
  const env = Config.NODE_ENV.toLowerCase();

  switch (env) {
    case 'development':
      return developmentConfig;
    case 'production':
      return productionConfig;
    case 'test':
      return testConfig;
    case 'staging':
      return stagingConfig;
    default:
      console.warn(`Unknown environment: ${env}, falling back to development`);
      return developmentConfig;
  }
}

/**
 * Environment-specific configuration instance
 */
export const envConfig = getEnvironmentConfig();

/**
 * Helper function to check if we're in development mode
 */
export const isDevelopment = () => Config.NODE_ENV === 'development';

/**
 * Helper function to check if we're in production mode
 */
export const isProduction = () => Config.NODE_ENV === 'production';

/**
 * Helper function to check if we're in test mode
 */
export const isTest = () => Config.NODE_ENV === 'test';

/**
 * Helper function to check if we're in staging mode
 */
export const isStaging = () => Config.NODE_ENV === 'staging';

/**
 * Get environment name for logging and debugging
 */
export const getEnvironmentName = () => Config.NODE_ENV;

/**
 * Check if a feature is enabled for current environment
 */
export const isFeatureEnabled = (feature: keyof EnvironmentConfig['features']): boolean => {
  return envConfig.features[feature];
};

/**
 * Get CORS origins for current environment
 */
export const getCorsOrigins = (): string | string[] => {
  return envConfig.middleware.corsOrigins;
};

/**
 * Check if security features are enabled
 */
export const isSecurityEnabled = (): boolean => {
  return (
    envConfig.security.enforceHTTPS || envConfig.security.enableCSP || envConfig.security.enableHSTS
  );
};

/**
 * Get logging level for current environment
 */
export const getLoggingLevel = (): string => {
  return envConfig.logging.level;
};

/**
 * Check if database seeding is enabled
 */
export const isDatabaseSeedingEnabled = (): boolean => {
  return envConfig.database.enableSeedData;
};

/**
 * Get rate limiting configuration
 */
export const getRateLimitConfig = () => {
  return envConfig.security.rateLimit;
};

/**
 * Check if API documentation is enabled
 */
export const isApiDocumentationEnabled = (): boolean => {
  return envConfig.features.enableAPIDocumentation;
};

/**
 * Check if health checks are enabled
 */
export const isHealthChecksEnabled = (): boolean => {
  return envConfig.features.enableHealthChecks;
};

/**
 * Check if metrics endpoint is enabled
 */
export const isMetricsEnabled = (): boolean => {
  return envConfig.features.enableMetricsEndpoint;
};

/**
 * Check if debug endpoints are enabled
 */
export const isDebugEnabled = (): boolean => {
  return envConfig.features.enableDebugEndpoints;
};

/**
 * Check if test routes are enabled
 */
export const isTestRoutesEnabled = (): boolean => {
  return envConfig.features.enableTestRoutes;
};

/**
 * Get performance configuration
 */
export const getPerformanceConfig = () => {
  return envConfig.performance;
};

/**
 * Get error handling configuration
 */
export const getErrorHandlingConfig = () => {
  return envConfig.errorHandling;
};

/**
 * Get database configuration
 */
export const getDatabaseConfig = () => {
  return envConfig.database;
};

/**
 * Get security configuration
 */
export const getSecurityConfig = () => {
  return envConfig.security;
};

/**
 * Get middleware configuration
 */
export const getMiddlewareConfig = () => {
  return envConfig.middleware;
};

/**
 * Get logging configuration
 */
export const getLoggingConfig = () => {
  return envConfig.logging;
};

/**
 * Get all features configuration
 */
export const getFeaturesConfig = () => {
  return envConfig.features;
};

/**
 * Validate environment configuration
 */
export const validateEnvironmentConfig = (): boolean => {
  try {
    const config = getEnvironmentConfig();

    // Basic validation
    if (!config.middleware || !config.security || !config.logging) {
      systemLogger.error('Invalid environment configuration: missing required sections', {
        event: 'env_validation_failed',
        issue: 'missing_config_sections',
        hasMiddleware: !!config.middleware,
        hasSecurity: !!config.security,
        hasLogging: !!config.logging,
      });
      return false;
    }

    // Validate CORS origins
    if (
      typeof config.middleware.corsOrigins === 'string' &&
      config.middleware.corsOrigins.trim() === ''
    ) {
      systemLogger.error('Invalid CORS origins configuration', {
        event: 'env_validation_failed',
        issue: 'invalid_cors_origins',
      });
      return false;
    }

    // Validate rate limiting
    if (config.security.rateLimit.windowMs <= 0 || config.security.rateLimit.maxRequests <= 0) {
      systemLogger.error('Invalid rate limiting configuration', {
        event: 'env_validation_failed',
        issue: 'invalid_rate_limit_config',
        windowMs: config.security.rateLimit.windowMs,
        maxRequests: config.security.rateLimit.maxRequests,
      });
      return false;
    }

    systemLogger.info('Environment configuration validated successfully', {
      event: 'env_validation_success',
    });
    return true;
  } catch (error) {
    systemLogger.error('Environment configuration validation failed', error, {
      event: 'env_validation_error',
    });
    return false;
  }
};

/**
 * Print current environment configuration summary
 */
export const printEnvironmentSummary = (): void => {
  const env = getEnvironmentName();
  // Configuration loaded for environment summary
  getEnvironmentConfig();

  systemLogger.info('Environment Configuration Summary', {
    event: 'env_config_summary',
    environment: env.toUpperCase(),
    port: Config.PORT,
    service: 'active',
  });
};

// Auto-validate configuration on import
if (isDevelopment()) {
  validateEnvironmentConfig();
  printEnvironmentSummary();
}
