import {
  SecretsManagerClient,
  GetSecretValueCommand,
  CreateSecretCommand,
  UpdateSecretCommand,
  ListSecretsCommand,
} from '@aws-sdk/client-secrets-manager';
import { logger } from '../lib/logger';

export interface SecretConfig {
  name: string;
  description?: string;
  environment: 'development' | 'staging' | 'production';
  values: Record<string, string>;
}

export interface SecretsManagerConfig {
  region: string;
  accessKeyId?: string | undefined;
  secretAccessKey?: string | undefined;
  sessionToken?: string | undefined;
}

export class AWSSecretsManager {
  private client: SecretsManagerClient;

  constructor(config: SecretsManagerConfig) {
    const clientConfig: any = {
      region: config.region,
    };

    if (config.accessKeyId && config.secretAccessKey) {
      clientConfig.credentials = {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
        sessionToken: config.sessionToken,
      };
    }

    this.client = new SecretsManagerClient(clientConfig);
  }

  /**
   * Get secret value from AWS Secrets Manager
   */
  async getSecret(secretName: string): Promise<Record<string, string>> {
    try {
      const command = new GetSecretValueCommand({
        SecretId: secretName,
      });

      const response = await this.client.send(command);

      if (!response.SecretString) {
        throw new Error(`Secret ${secretName} has no value`);
      }

      const secretValue = JSON.parse(response.SecretString);
      logger.info(`Successfully retrieved secret: ${secretName}`);

      return secretValue;
    } catch (error) {
      logger.error(`Failed to get secret ${secretName}:`, error);
      throw error;
    }
  }

  /**
   * Create a new secret in AWS Secrets Manager
   */
  async createSecret(secretConfig: SecretConfig): Promise<string> {
    try {
      const secretName = this.getSecretName(secretConfig.environment);

      const command = new CreateSecretCommand({
        Name: secretName,
        Description:
          secretConfig.description ||
          `Skira Backend configuration for ${secretConfig.environment} environment`,
        SecretString: JSON.stringify(secretConfig.values, null, 2),
        Tags: [
          {
            Key: 'Environment',
            Value: secretConfig.environment,
          },
          {
            Key: 'Service',
            Value: 'skira-backend',
          },
          {
            Key: 'ManagedBy',
            Value: 'aws-secrets-manager',
          },
        ],
      });

      const response = await this.client.send(command);
      logger.info(`Successfully created secret: ${secretName}`);

      return response.ARN || secretName;
    } catch (error) {
      logger.error(`Failed to create secret for ${secretConfig.environment}:`, error);
      throw error;
    }
  }

  /**
   * Update an existing secret in AWS Secrets Manager
   */
  async updateSecret(secretConfig: SecretConfig): Promise<string> {
    try {
      const secretName = this.getSecretName(secretConfig.environment);

      const command = new UpdateSecretCommand({
        SecretId: secretName,
        Description:
          secretConfig.description ||
          `Skira Backend configuration for ${secretConfig.environment} environment`,
        SecretString: JSON.stringify(secretConfig.values, null, 2),
      });

      const response = await this.client.send(command);
      logger.info(`Successfully updated secret: ${secretName}`);

      return response.ARN || secretName;
    } catch (error) {
      logger.error(`Failed to update secret for ${secretConfig.environment}:`, error);
      throw error;
    }
  }

  /**
   * List all secrets for the application
   */
  async listSecrets(): Promise<string[]> {
    try {
      const command = new ListSecretsCommand({});
      const response = await this.client.send(command);

      const secretNames =
        response.SecretList?.filter((secret: any) => secret.Name?.includes('skira-backend'))
          .map((secret: any) => secret.Name!)
          .filter(Boolean) || [];

      logger.info(`Found ${secretNames.length} secrets for skira-backend`);
      return secretNames;
    } catch (error) {
      logger.error('Failed to list secrets:', error);
      throw error;
    }
  }

  /**
   * Get environment configuration from AWS Secrets Manager
   */
  async getEnvironmentConfig(
    environment: 'development' | 'staging' | 'production',
  ): Promise<Record<string, string>> {
    const secretName = this.getSecretName(environment);
    return this.getSecret(secretName);
  }

  /**
   * Initialize secrets for all environments
   */
  async initializeSecrets(): Promise<void> {
    const environments: Array<'development' | 'staging' | 'production'> = [
      'development',
      'staging',
      'production',
    ];

    for (const env of environments) {
      try {
        const secretName = this.getSecretName(env);
        await this.getSecret(secretName);
        logger.info(`Secret ${secretName} already exists`);
      } catch (error) {
        logger.info(`Creating secret for ${env} environment...`);
        const defaultConfig = this.getDefaultConfig(env);
        await this.createSecret({
          name: this.getSecretName(env),
          environment: env,
          description: `Skira Backend configuration for ${env} environment`,
          values: defaultConfig,
        });
      }
    }
  }

  /**
   * Get the secret name for an environment
   */
  private getSecretName(environment: string): string {
    return `skira-backend/${environment}`;
  }

  /**
   * Get default configuration for an environment
   */
  private getDefaultConfig(
    environment: 'development' | 'staging' | 'production',
  ): Record<string, string> {
    const baseConfig: Record<string, string> = {
      NODE_ENV: environment,
      PORT: environment === 'development' ? '3000' : '8080',
      HOSTNAME: environment === 'development' ? 'localhost' : `${environment}.skira.tech`,
      APP_URL:
        environment === 'development'
          ? 'http://localhost:3000'
          : `https://${environment}.skira.tech`,
      DATABASE_URL: `postgresql://${environment}_user:${environment}_password@${environment}-db.skira.tech:5432/skira_${environment}_db`,
      JWT_SECRET: `skira-jwt-secret-key-${environment}-2024-make-it-long-and-secure`,
      JWT_EXPIRES_IN: '15m',
      JWT_REFRESH_SECRET: `skira-refresh-secret-key-${environment}-2024-make-it-long-and-secure`,
      JWT_REFRESH_EXPIRES_IN: '7d',
      JWT_ALGORITHM: 'HS256',
      SESSION_SECRET: `skira-session-secret-${environment}-2024`,
      BCRYPT_ROUNDS: '12',
      OAUTH_ENABLED: environment === 'development' ? 'false' : 'true',
      MSG91_AUTH_KEY: `your-${environment}-msg91-auth-key`,
      MSG91_TEMPLATE_ID: `your-${environment}-msg91-template-id`,
      MSG91_SENDER_ID: environment === 'development' ? 'MSGIND' : 'SKIRA',
      MSG91_BASE_URL: 'https://api.msg91.com/api/v5',
      SMTP_HOST: 'email-smtp.ap-south-1.amazonaws.com',
      SMTP_PORT: '587',
      SMTP_SECURE: 'false',
      SMTP_USER: `your-${environment}-smtp-username`,
      SMTP_PASS: `your-${environment}-smtp-password`,
      EMAIL_FROM_NAME:
        environment === 'staging' ? 'Skira Enterprise (Staging)' : 'Skira Enterprise',
      EMAIL_FROM_ADDRESS:
        environment === 'staging' ? 'noreply-staging@skira.tech' : 'noreply@skira.tech',
      AWS_SES_REGION: 'ap-south-1',
      AWS_SES_CONFIGURATION_SET: `skira-${environment}-ses-config`,
      AWS_SES_SOURCE_ARN: `arn:aws:ses:ap-south-1:123456789012:identity/skira-${environment}.tech`,
      AWS_REGION: 'ap-south-1',
      AWS_ACCESS_KEY_ID: `your-${environment}-aws-access-key`,
      AWS_SECRET_ACCESS_KEY: `your-${environment}-aws-secret-key`,
      OTP_EXPIRY_MINUTES: '5',
      OTP_LENGTH: '6',
      OTP_MAX_ATTEMPTS: '3',
      OTP_LOCKOUT_DURATION: '30',
      RATE_LIMIT_WINDOW_MS: '900000',
      RATE_LIMIT_MAX_REQUESTS:
        environment === 'development' ? '1000' : environment === 'staging' ? '500' : '100',
      RATE_LIMIT_OTP_MAX:
        environment === 'development' ? '10' : environment === 'staging' ? '5' : '3',
      ENABLE_HTTPS_ONLY: environment === 'development' ? 'false' : 'true',
      TRUST_PROXY: environment === 'development' ? 'false' : 'true',
      CONTENT_SECURITY_POLICY:
        environment === 'production'
          ? "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https:;"
          : "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;",
      API_KEY_HEADER: 'X-API-Key',
      INTERNAL_API_KEY: `skira-internal-api-key-${environment}`,
      API_KEY: `skira-test-api-key-${environment}`,
      RAZORPAY_KEY_ID:
        environment === 'production'
          ? 'rzp_live_production_key_id'
          : `rzp_test_${environment}_key_id`,
      RAZORPAY_KEY_SECRET: `${environment}_razorpay_secret_key`,
      RAZORPAY_WEBHOOK_SECRET: `${environment}_razorpay_webhook_secret`,
      AI_SERVICE_URL:
        environment === 'development'
          ? 'http://localhost:8001'
          : `https://${environment}-ai.skira.tech`,
      AI_SERVICE_API_KEY: `your-${environment}-ai-service-api-key`,
      FCM_SERVER_KEY: `your-${environment}-fcm-server-key`,
      LOG_LEVEL:
        environment === 'development' ? 'debug' : environment === 'staging' ? 'info' : 'warn',
      SLOW_REQUEST_THRESHOLD:
        environment === 'development' ? '1000' : environment === 'staging' ? '2000' : '5000',
      EMAIL_RATE_LIMIT_PER_SECOND:
        environment === 'development' ? '14' : environment === 'staging' ? '10' : '5',
      EMAIL_MAX_CONNECTIONS:
        environment === 'development' ? '5' : environment === 'staging' ? '3' : '2',
      EMAIL_MAX_MESSAGES:
        environment === 'development' ? '100' : environment === 'staging' ? '50' : '25',
      AUTH_ENABLED: 'true',
      NOTIFICATION_ENABLED: 'true',
      SECURITY_ENABLED: 'true',
      USER_ENABLED: 'true',
      EMAIL_ENABLED: 'true',
      SMS_ENABLED: 'true',
      PUSH_ENABLED: 'true',
      RATE_LIMIT_ENABLED: 'true',
      IP_FILTERING_ENABLED: environment === 'development' ? 'false' : 'true',
      SECURITY_AUDIT_ENABLED: 'true',
      ENTERPRISE_MODE_ENABLED: 'true',
      AUDIT_LOGGING_ENABLED: 'true',
      COMPLIANCE_MODE_ENABLED: environment === 'production' ? 'true' : 'false',
      ENABLE_METRICS: 'true',
      ENABLE_HEALTH_CHECKS: 'true',
      ENABLE_DEBUG_ENDPOINTS: environment === 'production' ? 'false' : 'true',
      npm_package_version: '1.0.0',
    };

    // Environment-specific CORS origins
    if (environment === 'development') {
      baseConfig['CORS_ORIGIN'] =
        'http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173';
    } else if (environment === 'staging') {
      baseConfig['CORS_ORIGIN'] = 'https://staging.skira.tech,https://staging-frontend.skira.tech';
    } else {
      baseConfig['CORS_ORIGIN'] =
        'https://skira.tech,https://app.skira.tech,https://admin.skira.tech';
    }

    return baseConfig;
  }

  /**
   * Validate that all required secrets exist
   */
  async validateSecrets(): Promise<{ valid: boolean; missing: string[]; errors: string[] }> {
    const environments: Array<'development' | 'staging' | 'production'> = [
      'development',
      'staging',
      'production',
    ];
    const missing: string[] = [];
    const errors: string[] = [];

    for (const env of environments) {
      try {
        const secretName = this.getSecretName(env);
        await this.getSecret(secretName);
      } catch (error) {
        missing.push(env);
        errors.push(`Failed to access secret for ${env}: ${error}`);
      }
    }

    return {
      valid: missing.length === 0,
      missing,
      errors,
    };
  }
}

// Export singleton instance
let secretsManagerInstance: AWSSecretsManager | null = null;

export function getSecretsManager(config?: SecretsManagerConfig): AWSSecretsManager {
  if (!secretsManagerInstance) {
    if (!config) {
      throw new Error('AWS Secrets Manager configuration is required for first initialization');
    }
    secretsManagerInstance = new AWSSecretsManager(config);
  }
  return secretsManagerInstance;
}

export function setSecretsManager(instance: AWSSecretsManager): void {
  secretsManagerInstance = instance;
}
