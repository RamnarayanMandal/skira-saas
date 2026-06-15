import { IModuleConfig } from '../modules/base';

export interface AppModuleConfig {
  auth: IModuleConfig;
  notification: IModuleConfig;
  security: IModuleConfig;
  user: IModuleConfig;
  organization: IModuleConfig;
  'api-keys': IModuleConfig;
}

export const defaultModuleConfig: AppModuleConfig = {
  auth: {
    enabled: true,
    dependencies: [],
    config: {
      jwtSecret: process.env['JWT_SECRET'],
      accessTokenExpiry: process.env['ACCESS_TOKEN_EXPIRY'] || '15m',
      refreshTokenExpiry: process.env['REFRESH_TOKEN_EXPIRY'] || '7d',
      otpExpiry: process.env['OTP_EXPIRY'] || '5m',
      maxOtpAttempts: Number(process.env['MAX_OTP_ATTEMPTS']) || 3,
    },
  },
  notification: {
    enabled: true,
    dependencies: [],
    config: {
      emailEnabled: process.env['EMAIL_ENABLED'] === 'true',
      smsEnabled: process.env['SMS_ENABLED'] === 'true',
      pushEnabled: process.env['PUSH_ENABLED'] === 'true',
      emailProvider: process.env['EMAIL_PROVIDER'] || 'sendgrid',
      smsProvider: process.env['SMS_PROVIDER'] || 'twilio',
      pushProvider: process.env['PUSH_PROVIDER'] || 'firebase',
    },
  },
  security: {
    enabled: true,
    dependencies: [],
    config: {
      rateLimitEnabled: process.env['RATE_LIMIT_ENABLED'] !== 'false',
      ipFilteringEnabled: process.env['IP_FILTERING_ENABLED'] === 'true',
      securityAuditEnabled: process.env['SECURITY_AUDIT_ENABLED'] !== 'false',
      corsOrigin: process.env['CORS_ORIGIN'] || '*',
      trustedProxies: process.env['TRUSTED_PROXIES']?.split(',') || [],
    },
  },
  user: {
    enabled: true,
    dependencies: [],
    config: {
      registrationEnabled: process.env['REGISTRATION_ENABLED'] !== 'false',
      profileUpdateEnabled: process.env['PROFILE_UPDATE_ENABLED'] !== 'false',
      defaultRole: process.env['DEFAULT_USER_ROLE'] || 'USER',
    },
  },
  organization: {
    enabled: true,
    dependencies: ['auth', 'user'],
    config: {
      multiTenantEnabled: process.env['MULTI_TENANT_ENABLED'] !== 'false',
      organizationCreationEnabled: process.env['ORG_CREATION_ENABLED'] !== 'false',
      maxMembersPerOrg: Number(process.env['MAX_ORG_MEMBERS']) || 1000,
      defaultOrgPlan: process.env['DEFAULT_ORG_PLAN'] || 'free',
    },
  },
  'api-keys': {
    enabled: true,
    dependencies: ['auth', 'user'],
    config: {
      environmentsEnabled: process.env['API_KEY_ENVIRONMENTS_ENABLED'] !== 'false',
      maxKeysPerUser: Number(process.env['MAX_API_KEYS_PER_USER']) || 10,
      keyExpiryEnabled: process.env['API_KEY_EXPIRY_ENABLED'] !== 'false',
      usageTrackingEnabled: process.env['API_KEY_USAGE_TRACKING_ENABLED'] !== 'false',
    },
  },
};

export const getModuleConfig = (overrides: Partial<AppModuleConfig> = {}): AppModuleConfig => {
  return {
    ...defaultModuleConfig,
    ...overrides,
    auth: { ...defaultModuleConfig.auth, ...overrides.auth },
    notification: { ...defaultModuleConfig.notification, ...overrides.notification },
    security: { ...defaultModuleConfig.security, ...overrides.security },
    user: { ...defaultModuleConfig.user, ...overrides.user },
    organization: { ...defaultModuleConfig.organization, ...overrides.organization },
    'api-keys': { ...defaultModuleConfig['api-keys'], ...overrides['api-keys'] },
  };
};
