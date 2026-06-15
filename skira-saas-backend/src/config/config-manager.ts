/**
 * @fileoverview Configuration Manager
 * @description Centralized configuration management for all environments
 */

import { Config } from './index';
import {
  getEnvironmentConfig,
  isDevelopment,
  isProduction,
  isTest,
  isStaging,
  validateEnvironmentConfig,
  printEnvironmentSummary,
} from './environment.config';

export interface ConfigValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  missingRequired: string[];
  missingOptional: string[];
}

export interface ConfigSummary {
  environment: string;
  port: number;
  database: {
    configured: boolean;
    url?: string;
  };
  services: {
    jwt: boolean;
    msg91: boolean;
    smtp: boolean;
    razorpay: boolean;
    googleOAuth: boolean;
  };
  features: {
    apiDocumentation: boolean;
    healthChecks: boolean;
    metrics: boolean;
    debugEndpoints: boolean;
    smsIntegration: boolean;
    emailIntegration: boolean;
    razorpayIntegration: boolean;
  };
  security: {
    httpsEnforced: boolean;
    rateLimiting: boolean;
    ipFiltering: boolean;
    csp: boolean;
  };
  logging: {
    level: string;
    prettyPrint: boolean;
    fileLogging: boolean;
    sqlQueries: boolean;
  };
}

/**
 * Configuration Manager Class
 * Provides easy access to configuration and validation
 */
export class ConfigManager {
  private static instance: ConfigManager;
  private validationResult: ConfigValidationResult | null = null;

  private constructor() {
    this.validateConfiguration();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  /**
   * Get current environment name
   */
  public getEnvironment(): string {
    return Config.NODE_ENV;
  }

  /**
   * Check if current environment is development
   */
  public isDevelopment(): boolean {
    return isDevelopment();
  }

  /**
   * Check if current environment is production
   */
  public isProduction(): boolean {
    return isProduction();
  }

  /**
   * Check if current environment is test
   */
  public isTest(): boolean {
    return isTest();
  }

  /**
   * Check if current environment is staging
   */
  public isStaging(): boolean {
    return isStaging();
  }

  /**
   * Get environment-specific configuration
   */
  public getEnvironmentConfig() {
    return getEnvironmentConfig();
  }

  /**
   * Get all configuration values
   */
  public getAllConfig() {
    return Config;
  }

  /**
   * Get database configuration
   */
  public getDatabaseConfig() {
    return {
      url: Config.DATABASE_URL,
      configured: !!Config.DATABASE_URL,
    };
  }

  /**
   * Get JWT configuration
   */
  public getJWTConfig() {
    return {
      secret: Config.JWT_SECRET,
      expiresIn: Config.JWT_EXPIRES_IN,
      refreshSecret: Config.JWT_REFRESH_SECRET,
      refreshExpiresIn: Config.JWT_REFRESH_EXPIRES_IN,
      algorithm: Config.JWT_ALGORITHM,
      configured: !!Config.JWT_SECRET && !!Config.JWT_REFRESH_SECRET,
    };
  }

  /**
   * Get MSG91 SMS configuration
   */
  public getMSG91Config() {
    return {
      authKey: Config.MSG91_AUTH_KEY,
      templateId: Config.MSG91_TEMPLATE_ID,
      senderId: Config.MSG91_SENDER_ID,
      baseUrl: Config.MSG91_BASE_URL,
      configured: !!Config.MSG91_AUTH_KEY && !!Config.MSG91_TEMPLATE_ID,
    };
  }

  /**
   * Get SMTP configuration
   */
  public getSMTPConfig() {
    return {
      host: Config.SMTP_HOST,
      port: Config.SMTP_PORT,
      secure: Config.SMTP_SECURE,
      user: Config.SMTP_USER,
      pass: Config.SMTP_PASS,
      fromName: Config.EMAIL_FROM_NAME,
      fromAddress: Config.EMAIL_FROM_ADDRESS,
      configured: !!Config.SMTP_USER && !!Config.SMTP_PASS,
    };
  }

  /**
   * Get Razorpay configuration
   */
  public getRazorpayConfig() {
    return {
      keyId: Config.RAZORPAY_KEY_ID,
      keySecret: Config.RAZORPAY_KEY_SECRET,
      webhookSecret: Config.RAZORPAY_WEBHOOK_SECRET,
      configured: !!Config.RAZORPAY_KEY_ID && !!Config.RAZORPAY_KEY_SECRET,
    };
  }

  /**
   * Get Google OAuth configuration
   */
  public getGoogleOAuthConfig() {
    return {
      clientId: Config.GOOGLE_CLIENT_ID,
      configured: !!Config.GOOGLE_CLIENT_ID,
    };
  }

  /**
   * Get OTP configuration
   */
  public getOTPConfig() {
    return {
      expiryMinutes: Config.OTP_EXPIRY_MINUTES,
      length: Config.OTP_LENGTH,
      maxAttempts: Config.OTP_MAX_ATTEMPTS,
      lockoutDuration: Config.OTP_LOCKOUT_DURATION,
    };
  }

  /**
   * Get rate limiting configuration
   */
  public getRateLimitConfig() {
    return {
      windowMs: Config.RATE_LIMIT_WINDOW_MS,
      maxRequests: Config.RATE_LIMIT_MAX_REQUESTS,
      otpMax: Config.RATE_LIMIT_OTP_MAX,
    };
  }

  /**
   * Validate all configuration
   */
  public validateConfiguration(): ConfigValidationResult {
    if (this.validationResult) {
      return this.validationResult;
    }

    const errors: string[] = [];
    const warnings: string[] = [];
    const missingRequired: string[] = [];
    const missingOptional: string[] = [];

    // Required configurations
    const requiredConfigs = [
      { key: 'DATABASE_URL', name: 'Database URL' },
      { key: 'JWT_SECRET', name: 'JWT Secret' },
      { key: 'JWT_REFRESH_SECRET', name: 'JWT Refresh Secret' },
    ];

    // Optional but recommended configurations
    const optionalConfigs = [
      { key: 'MSG91_AUTH_KEY', name: 'MSG91 Auth Key' },
      { key: 'MSG91_TEMPLATE_ID', name: 'MSG91 Template ID' },
      { key: 'SMTP_USER', name: 'SMTP Username' },
      { key: 'SMTP_PASS', name: 'SMTP Password' },
      { key: 'RAZORPAY_KEY_ID', name: 'Razorpay Key ID' },
      { key: 'RAZORPAY_KEY_SECRET', name: 'Razorpay Key Secret' },
      { key: 'GOOGLE_CLIENT_ID', name: 'Google OAuth Client ID' },
    ];

    // Check required configurations
    for (const config of requiredConfigs) {
      if (!Config[config.key as keyof typeof Config]) {
        missingRequired.push(config.name);
        errors.push(`Missing required configuration: ${config.name}`);
      }
    }

    // Check optional configurations
    for (const config of optionalConfigs) {
      if (!Config[config.key as keyof typeof Config]) {
        missingOptional.push(config.name);
        warnings.push(`Missing optional configuration: ${config.name}`);
      }
    }

    // Validate environment configuration
    if (!validateEnvironmentConfig()) {
      errors.push('Environment configuration validation failed');
    }

    // Validate port
    if (Config.PORT < 1 || Config.PORT > 65535) {
      errors.push('Invalid port number');
    }

    // Validate OTP configuration
    if (Config.OTP_EXPIRY_MINUTES < 1 || Config.OTP_EXPIRY_MINUTES > 60) {
      warnings.push('OTP expiry should be between 1 and 60 minutes');
    }

    if (Config.OTP_LENGTH < 4 || Config.OTP_LENGTH > 8) {
      warnings.push('OTP length should be between 4 and 8 digits');
    }

    // Validate rate limiting
    if (Config.RATE_LIMIT_MAX_REQUESTS < 1) {
      errors.push('Rate limit max requests must be greater than 0');
    }

    this.validationResult = {
      isValid: errors.length === 0,
      errors,
      warnings,
      missingRequired,
      missingOptional,
    };

    return this.validationResult;
  }

  /**
   * Get configuration summary
   */
  public getConfigSummary(): ConfigSummary {
    const envConfig = getEnvironmentConfig();

    return {
      environment: this.getEnvironment(),
      port: Config.PORT,
      database: {
        configured: !!Config.DATABASE_URL,
        url: Config.DATABASE_URL,
      },
      services: {
        jwt: !!Config.JWT_SECRET && !!Config.JWT_REFRESH_SECRET,
        msg91: !!Config.MSG91_AUTH_KEY && !!Config.MSG91_TEMPLATE_ID,
        smtp: !!Config.SMTP_USER && !!Config.SMTP_PASS,
        razorpay: !!Config.RAZORPAY_KEY_ID && !!Config.RAZORPAY_KEY_SECRET,
        googleOAuth: !!Config.GOOGLE_CLIENT_ID,
      },
      features: {
        apiDocumentation: envConfig.features.enableAPIDocumentation,
        healthChecks: envConfig.features.enableHealthChecks,
        metrics: envConfig.features.enableMetricsEndpoint,
        debugEndpoints: envConfig.features.enableDebugEndpoints,
        smsIntegration: envConfig.features.enableSMSIntegration,
        emailIntegration: envConfig.features.enableEmailIntegration,
        razorpayIntegration: envConfig.features.enableRazorpayIntegration,
      },
      security: {
        httpsEnforced: envConfig.security.enforceHTTPS,
        rateLimiting: envConfig.security.enableRateLimiting,
        ipFiltering: envConfig.security.enableIPFiltering,
        csp: envConfig.security.enableCSP,
      },
      logging: {
        level: envConfig.logging.level,
        prettyPrint: envConfig.logging.enablePrettyPrint,
        fileLogging: envConfig.logging.enableFileLogging,
        sqlQueries: envConfig.logging.logSqlQueries,
      },
    };
  }

  /**
   * Print configuration summary
   */
  public printSummary(): void {
    printEnvironmentSummary();
  }

  /**
   * Check if a specific service is configured
   */
  public isServiceConfigured(
    service: 'database' | 'jwt' | 'msg91' | 'smtp' | 'razorpay' | 'googleOAuth',
  ): boolean {
    switch (service) {
      case 'database':
        return !!Config.DATABASE_URL;
      case 'jwt':
        return !!Config.JWT_SECRET && !!Config.JWT_REFRESH_SECRET;
      case 'msg91':
        return !!Config.MSG91_AUTH_KEY && !!Config.MSG91_TEMPLATE_ID;
      case 'smtp':
        return !!Config.SMTP_USER && !!Config.SMTP_PASS;
      case 'razorpay':
        return !!Config.RAZORPAY_KEY_ID && !!Config.RAZORPAY_KEY_SECRET;
      case 'googleOAuth':
        return !!Config.GOOGLE_CLIENT_ID;
      default:
        return false;
    }
  }

  /**
   * Check if a feature is enabled
   */
  public isFeatureEnabled(feature: string): boolean {
    const envConfig = getEnvironmentConfig();
    return envConfig.features[feature as keyof typeof envConfig.features] || false;
  }

  /**
   * Get configuration for a specific environment
   */
  public getConfigForEnvironment(env: string) {
    const originalEnv = Config['NODE_ENV'];
    process.env['NODE_ENV'] = env;

    try {
      return getEnvironmentConfig();
    } finally {
      process.env['NODE_ENV'] = originalEnv;
    }
  }

  /**
   * Get all missing configurations
   */
  public getMissingConfigurations(): { required: string[]; optional: string[] } {
    const validation = this.validateConfiguration();
    return {
      required: validation.missingRequired,
      optional: validation.missingOptional,
    };
  }

  /**
   * Check if configuration is ready for production
   */
  public isProductionReady(): boolean {
    const validation = this.validateConfiguration();
    this.getConfigSummary(); // Check config summary but don't use result

    // Must have no errors
    if (!validation.isValid) {
      return false;
    }

    // Must have all required services configured
    const requiredServices = ['database', 'jwt'];
    for (const service of requiredServices) {
      if (!this.isServiceConfigured(service as any)) {
        return false;
      }
    }

    // Must be in production environment
    if (!this.isProduction()) {
      return false;
    }

    return true;
  }

  /**
   * Get configuration recommendations
   */
  public getRecommendations(): string[] {
    const recommendations: string[] = [];
    const summary = this.getConfigSummary();

    if (!summary.services.msg91) {
      recommendations.push('Configure MSG91 for SMS functionality');
    }

    if (!summary.services.smtp) {
      recommendations.push('Configure SMTP for email functionality');
    }

    if (!summary.services.razorpay) {
      recommendations.push('Configure Razorpay for payment processing');
    }

    if (!summary.services.googleOAuth) {
      recommendations.push('Configure Google OAuth for social login');
    }

    if (this.isDevelopment() && summary.security.httpsEnforced) {
      recommendations.push('Consider disabling HTTPS enforcement in development');
    }

    if (this.isProduction() && !summary.security.httpsEnforced) {
      recommendations.push('Enable HTTPS enforcement in production');
    }

    return recommendations;
  }
}

// Export singleton instance
export const configManager = ConfigManager.getInstance();

// Export helper functions
export const getConfig = () => configManager.getAllConfig();
export const getEnvConfig = () => configManager.getEnvironmentConfig();
export const isDev = () => configManager.isDevelopment();
export const isProd = () => configManager.isProduction();
export const isTestEnv = () => configManager.isTest();
export const isStagingEnv = () => configManager.isStaging();
export const validateConfig = () => configManager.validateConfiguration();
export const getConfigSummary = () => configManager.getConfigSummary();
export const printConfigSummary = () => configManager.printSummary();
export const isServiceReady = (service: string) =>
  configManager.isServiceConfigured(service as any);
export const isFeatureOn = (feature: string) => configManager.isFeatureEnabled(feature);
export const isProductionReady = () => configManager.isProductionReady();
export const getRecommendations = () => configManager.getRecommendations();
