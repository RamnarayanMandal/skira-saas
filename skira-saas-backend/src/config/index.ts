import { getSecretsManager, SecretsManagerConfig } from './aws-secrets-manager';
import { logger } from '../lib/logger';

// AWS Secrets Manager configuration
const secretsManagerConfig: SecretsManagerConfig = {
  region: process.env['AWS_REGION'] || 'ap-south-1',
  accessKeyId: process.env['AWS_ACCESS_KEY_ID'],
  secretAccessKey: process.env['AWS_SECRET_ACCESS_KEY'],
  sessionToken: process.env['AWS_SESSION_TOKEN'],
};

// Initialize AWS Secrets Manager
let secretsManager: ReturnType<typeof getSecretsManager>;

try {
  secretsManager = getSecretsManager(secretsManagerConfig);
} catch (error) {
  logger.error('Failed to initialize AWS Secrets Manager:', error);
  throw error;
}

// Environment configuration cache
let configCache: Record<string, string> | null = null;
let currentEnvironment: string | null = null;

/**
 * Get environment configuration from AWS Secrets Manager
 */
async function getEnvironmentConfig(
  environment: 'development' | 'staging' | 'production',
): Promise<Record<string, string>> {
  // Return cached config if same environment
  if (configCache && currentEnvironment === environment) {
    return configCache;
  }

  try {
    const config = await secretsManager.getEnvironmentConfig(environment);
    configCache = config;
    currentEnvironment = environment;
    logger.info(`Loaded configuration for ${environment} environment from AWS Secrets Manager`);
    return config;
  } catch (error) {
    logger.error(`Failed to load configuration for ${environment} environment:`, error);
    throw error;
  }
}

/**
 * Get a specific configuration value with hybrid approach:
 * 1. First check local environment variables (process.env)
 * 2. If not found, fall back to AWS Secrets Manager
 */
async function getConfigValue(
  key: string,
  environment: 'development' | 'staging' | 'production' = 'development',
): Promise<string> {
  // First, check local environment variables
  const localValue = process.env[key];
  if (localValue !== undefined) {
    logger.debug(`Using local environment variable for ${key}`);
    return localValue;
  }

  // If not found locally, try AWS Secrets Manager
  try {
    const config = await getEnvironmentConfig(environment);
    const value = config[key];

    if (value !== undefined) {
      logger.debug(`Using AWS Secrets Manager value for ${key}`);
      return value;
    }

    logger.warn(
      `Configuration key '${key}' not found in local env or AWS Secrets Manager for ${environment} environment`,
    );
    return '';
  } catch (error) {
    logger.error(`Failed to get configuration value for ${key} from AWS Secrets Manager:`, error);
    return '';
  }
}

/**
 * Get all configuration values for current environment with hybrid approach:
 * 1. Start with AWS Secrets Manager values as base
 * 2. Override with any local environment variables
 */
async function getAllConfig(
  environment: 'development' | 'staging' | 'production' = 'development',
): Promise<Record<string, string>> {
  try {
    // Get base configuration from AWS Secrets Manager
    const awsConfig = await getEnvironmentConfig(environment);

    // Create merged configuration starting with AWS values
    const mergedConfig: Record<string, string> = { ...awsConfig };

    // Override with local environment variables
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined) {
        mergedConfig[key] = value;
        logger.debug(`Overriding ${key} with local environment variable`);
      }
    }

    logger.info(
      `Merged configuration: ${Object.keys(awsConfig).length} AWS values + ${Object.keys(process.env).length} local values`,
    );
    return mergedConfig;
  } catch (error) {
    logger.error(`Failed to get merged configuration for ${environment} environment:`, error);
    // Fall back to local environment variables only
    const localConfig: Record<string, string> = {};
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined) {
        localConfig[key] = value;
      }
    }
    logger.info('Using local environment variables only due to AWS Secrets Manager error');
    return localConfig;
  }
}

/**
 * Clear configuration cache
 */
function clearConfigCache(): void {
  configCache = null;
  currentEnvironment = null;
  logger.info('Configuration cache cleared');
}

/**
 * Initialize secrets for all environments
 */
async function initializeSecrets(): Promise<void> {
  try {
    await secretsManager.initializeSecrets();
    logger.info('Successfully initialized all environment secrets');
  } catch (error) {
    logger.error('Failed to initialize secrets:', error);
    throw error;
  }
}

/**
 * Validate secrets for all environments
 */
async function validateSecrets(): Promise<{ valid: boolean; missing: string[]; errors: string[] }> {
  try {
    return await secretsManager.validateSecrets();
  } catch (error) {
    logger.error('Failed to validate secrets:', error);
    throw error;
  }
}

/**
 * Update configuration for an environment
 */
async function updateEnvironmentConfig(
  environment: 'development' | 'staging' | 'production',
  updates: Record<string, string>,
): Promise<void> {
  try {
    const currentConfig = await getEnvironmentConfig(environment);
    const updatedConfig = { ...currentConfig, ...updates };

    await secretsManager.updateSecret({
      name: `skira-backend/${environment}`,
      environment,
      description: `Skira Backend configuration for ${environment} environment`,
      values: updatedConfig,
    });

    // Clear cache to force reload
    clearConfigCache();

    logger.info(`Successfully updated configuration for ${environment} environment`);
  } catch (error) {
    logger.error(`Failed to update configuration for ${environment} environment:`, error);
    throw error;
  }
}

/**
 * List all secrets
 */
async function listSecrets(): Promise<string[]> {
  try {
    return await secretsManager.listSecrets();
  } catch (error) {
    logger.error('Failed to list secrets:', error);
    throw error;
  }
}

// Export configuration object with async methods
export const Config = {
  // Async methods for AWS Secrets Manager
  getEnvironmentConfig,
  getConfigValue,
  getAllConfig,
  clearConfigCache,
  initializeSecrets,
  validateSecrets,
  updateEnvironmentConfig,
  listSecrets,

  // Synchronous fallback for backward compatibility
  get NODE_ENV(): string {
    return process.env['NODE_ENV'] || 'development';
  },

  get PORT(): number {
    return parseInt(process.env['PORT'] || '3000', 10);
  },

  get DATABASE_URL(): string {
    return process.env['DATABASE_URL'] || '';
  },

  get JWT_SECRET(): string {
    return process.env['JWT_SECRET'] || '';
  },

  get JWT_REFRESH_SECRET(): string {
    return process.env['JWT_REFRESH_SECRET'] || '';
  },

  get MSG91_AUTH_KEY(): string {
    return process.env['MSG91_AUTH_KEY'] || '';
  },

  get MSG91_TEMPLATE_ID(): string {
    return process.env['MSG91_TEMPLATE_ID'] || '';
  },

  get SMTP_USER(): string {
    return process.env['SMTP_USER'] || '';
  },

  get SMTP_PASS(): string {
    return process.env['SMTP_PASS'] || '';
  },

  get RAZORPAY_KEY_ID(): string {
    return process.env['RAZORPAY_KEY_ID'] || '';
  },

  get RAZORPAY_KEY_SECRET(): string {
    return process.env['RAZORPAY_KEY_SECRET'] || '';
  },

  get AWS_REGION(): string {
    return process.env['AWS_REGION'] || 'ap-south-1';
  },

  get AWS_ACCESS_KEY_ID(): string {
    return process.env['AWS_ACCESS_KEY_ID'] || '';
  },

  get AWS_SECRET_ACCESS_KEY(): string {
    return process.env['AWS_SECRET_ACCESS_KEY'] || '';
  },

  get TRUST_PROXY(): boolean {
    return process.env['TRUST_PROXY'] === 'true';
  },

  get CORS_ORIGIN(): string {
    return process.env['CORS_ORIGIN'] || '';
  },

  get LOG_LEVEL(): string {
    return process.env['LOG_LEVEL'] || 'info';
  },

  get ENABLE_HTTPS_ONLY(): boolean {
    return process.env['ENABLE_HTTPS_ONLY'] === 'true';
  },

  get RATE_LIMIT_MAX_REQUESTS(): number {
    return parseInt(process.env['RATE_LIMIT_MAX_REQUESTS'] || '100', 10);
  },

  get RATE_LIMIT_WINDOW_MS(): number {
    return parseInt(process.env['RATE_LIMIT_WINDOW_MS'] || '900000', 10);
  },

  get OTP_EXPIRY_MINUTES(): number {
    return parseInt(process.env['OTP_EXPIRY_MINUTES'] || '5', 10);
  },

  get OTP_LENGTH(): number {
    return parseInt(process.env['OTP_LENGTH'] || '6', 10);
  },

  get OTP_MAX_ATTEMPTS(): number {
    return parseInt(process.env['OTP_MAX_ATTEMPTS'] || '3', 10);
  },

  get BCRYPT_ROUNDS(): number {
    return parseInt(process.env['BCRYPT_ROUNDS'] || '12', 10);
  },

  get JWT_EXPIRES_IN(): string {
    return process.env['JWT_EXPIRES_IN'] || '15m';
  },

  get JWT_REFRESH_EXPIRES_IN(): string {
    return process.env['JWT_REFRESH_EXPIRES_IN'] || '7d';
  },

  get JWT_ALGORITHM(): string {
    return process.env['JWT_ALGORITHM'] || 'HS256';
  },

  get SESSION_SECRET(): string {
    return process.env['SESSION_SECRET'] || '';
  },

  get SMTP_HOST(): string {
    return process.env['SMTP_HOST'] || '';
  },

  get SMTP_PORT(): number {
    return parseInt(process.env['SMTP_PORT'] || '587', 10);
  },

  get SMTP_SECURE(): boolean {
    return process.env['SMTP_SECURE'] === 'true';
  },

  get EMAIL_FROM_NAME(): string {
    return process.env['EMAIL_FROM_NAME'] || 'Skira Enterprise';
  },

  get EMAIL_FROM_ADDRESS(): string {
    return process.env['EMAIL_FROM_ADDRESS'] || '';
  },

  get MSG91_SENDER_ID(): string {
    return process.env['MSG91_SENDER_ID'] || 'MSGIND';
  },

  get MSG91_BASE_URL(): string {
    return process.env['MSG91_BASE_URL'] || 'https://api.msg91.com/api/v5';
  },

  get RAZORPAY_WEBHOOK_SECRET(): string {
    return process.env['RAZORPAY_WEBHOOK_SECRET'] || '';
  },

  get AI_SERVICE_URL(): string {
    return process.env['AI_SERVICE_URL'] || '';
  },

  get AI_SERVICE_API_KEY(): string {
    return process.env['AI_SERVICE_API_KEY'] || '';
  },

  get FCM_SERVER_KEY(): string {
    return process.env['FCM_SERVER_KEY'] || '';
  },

  get SLOW_REQUEST_THRESHOLD(): number {
    return parseInt(process.env['SLOW_REQUEST_THRESHOLD'] || '1000', 10);
  },

  get EMAIL_RATE_LIMIT_PER_SECOND(): number {
    return parseInt(process.env['EMAIL_RATE_LIMIT_PER_SECOND'] || '14', 10);
  },

  get EMAIL_MAX_CONNECTIONS(): number {
    return parseInt(process.env['EMAIL_MAX_CONNECTIONS'] || '5', 10);
  },

  get EMAIL_MAX_MESSAGES(): number {
    return parseInt(process.env['EMAIL_MAX_MESSAGES'] || '100', 10);
  },

  get OTP_LOCKOUT_DURATION(): number {
    return parseInt(process.env['OTP_LOCKOUT_DURATION'] || '30', 10);
  },

  get RATE_LIMIT_OTP_MAX(): number {
    return parseInt(process.env['RATE_LIMIT_OTP_MAX'] || '5', 10);
  },

  get CONTENT_SECURITY_POLICY(): string {
    return process.env['CONTENT_SECURITY_POLICY'] || '';
  },

  get BLACKLISTED_IPS(): string {
    return process.env['BLACKLISTED_IPS'] || '';
  },

  get API_KEY_HEADER(): string {
    return process.env['API_KEY_HEADER'] || 'X-API-Key';
  },

  get INTERNAL_API_KEY(): string {
    return process.env['INTERNAL_API_KEY'] || '';
  },

  get API_KEY(): string {
    return process.env['API_KEY'] || '';
  },

  get AWS_SES_REGION(): string {
    return process.env['AWS_SES_REGION'] || 'ap-south-1';
  },

  get AWS_SES_CONFIGURATION_SET(): string {
    return process.env['AWS_SES_CONFIGURATION_SET'] || '';
  },

  get AWS_SES_SOURCE_ARN(): string {
    return process.env['AWS_SES_SOURCE_ARN'] || '';
  },

  get OAUTH_ENABLED(): boolean {
    return process.env['OAUTH_ENABLED'] === 'true';
  },

  get GOOGLE_CLIENT_ID(): string {
    return process.env['GOOGLE_CLIENT_ID'] || '';
  },

  get GOOGLE_CLIENT_SECRET(): string {
    return process.env['GOOGLE_CLIENT_SECRET'] || '';
  },

  get AUTH_ENABLED(): boolean {
    return process.env['AUTH_ENABLED'] !== 'false';
  },

  get NOTIFICATION_ENABLED(): boolean {
    return process.env['NOTIFICATION_ENABLED'] !== 'false';
  },

  get SECURITY_ENABLED(): boolean {
    return process.env['SECURITY_ENABLED'] !== 'false';
  },

  get USER_ENABLED(): boolean {
    return process.env['USER_ENABLED'] !== 'false';
  },

  get EMAIL_ENABLED(): boolean {
    return process.env['EMAIL_ENABLED'] !== 'false';
  },

  get SMS_ENABLED(): boolean {
    return process.env['SMS_ENABLED'] !== 'false';
  },

  get PUSH_ENABLED(): boolean {
    return process.env['PUSH_ENABLED'] !== 'false';
  },

  get RATE_LIMIT_ENABLED(): boolean {
    return process.env['RATE_LIMIT_ENABLED'] !== 'false';
  },

  get IP_FILTERING_ENABLED(): boolean {
    return process.env['IP_FILTERING_ENABLED'] === 'true';
  },

  get SECURITY_AUDIT_ENABLED(): boolean {
    return process.env['SECURITY_AUDIT_ENABLED'] !== 'false';
  },

  get ENTERPRISE_MODE_ENABLED(): boolean {
    return process.env['ENTERPRISE_MODE_ENABLED'] !== 'false';
  },

  get AUDIT_LOGGING_ENABLED(): boolean {
    return process.env['AUDIT_LOGGING_ENABLED'] !== 'false';
  },

  get COMPLIANCE_MODE_ENABLED(): boolean {
    return process.env['COMPLIANCE_MODE_ENABLED'] === 'true';
  },

  get ENABLE_METRICS(): boolean {
    return process.env['ENABLE_METRICS'] !== 'false';
  },

  get ENABLE_HEALTH_CHECKS(): boolean {
    return process.env['ENABLE_HEALTH_CHECKS'] !== 'false';
  },

  get ENABLE_DEBUG_ENDPOINTS(): boolean {
    return process.env['ENABLE_DEBUG_ENDPOINTS'] !== 'false';
  },

  get npm_package_version(): string {
    return process.env['npm_package_version'] || '1.0.0';
  },
};

// Export secrets manager for direct access
export { secretsManager };
