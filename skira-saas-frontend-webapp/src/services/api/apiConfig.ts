/**
 * API Configuration
 * Centralized configuration for all API settings using environment management
 */

import { config } from '@/config/environment';
import type { ApiClientConfig } from './apiTypes';

// Helper function to construct API URLs with version prefix
const createApiUrl = (endpoint: string): string => {
  const baseUrl = config.getTyped<string>('api.baseUrl');
  const version = config.getTyped<string>('api.version');

  // If baseUrl is empty, use relative path for proxy
  if (!baseUrl) {
    return `/api/${version}${endpoint}`;
  }

  return `${baseUrl}/api/${version}${endpoint}`;
};

// Export the helper function for use in other parts of the application
export { createApiUrl };

export const API_CONFIG: ApiClientConfig = {
  baseURL: import.meta.env.DEV ? '/api/v1' : createApiUrl(''), // Use relative URL for proxy in development
  timeout: config.getTyped<number>('api.timeout'),
  retries: config.getTyped<number>('api.retryAttempts'),
  retryDelay: config.getTyped<number>('api.retryDelay'),

  rateLimit: {
    requests: import.meta.env.DEV ? 1000 : 100, // Higher limits in development
    window: 60000, // 1 minute window
  },

  cache: {
    enabled: true,
    defaultTtl: config.getTyped<number>('performance.cacheDuration'),
    maxSize: config.getTyped<number>('performance.cacheSizeLimit'),
  },

  security: {
    enableFingerprinting: !import.meta.env.DEV,
    enableCSRF: config.getTyped<boolean>('security.csrfProtection'),
    enableRequestSigning: !import.meta.env.DEV,
  },

  logging: {
    enabled: config.getTyped<boolean>('logging.apiRequests'),
    level: config.getTyped<string>('logging.level') as 'debug' | 'info' | 'warn' | 'error',
    endpoint: !import.meta.env.DEV ? createApiUrl('/logging/client') : undefined,
  },
};

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    GENERATE_OTP: '/auth/otp/generate',
    VERIFY_OTP: '/auth/otp/verify',
    SIGNUP: '/auth/signup',
    SIGNIN: '/auth/signin',
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH_TOKEN: '/auth/refresh',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email',
    SESSIONS: '/auth/sessions',
    SETUP_2FA: '/auth/2fa/setup',
    VERIFY_2FA: '/auth/2fa/verify',
    OAUTH_PROVIDERS: '/auth/oauth/providers',
    OAUTH_AUTHORIZE: '/auth/oauth/authorize',
    OAUTH_SIGNUP: '/auth/oauth/signup',
    OAUTH_SIGNIN: '/auth/oauth/signin',
    OAUTH_GOOGLE: '/auth/oauth/google/authorize',
    OAUTH_GITHUB: '/auth/oauth/github/authorize',
    OAUTH_MICROSOFT: '/auth/oauth/microsoft/authorize',
    OAUTH_APPLE: '/auth/oauth/apple/authorize',
  },

  // Onboarding
  ONBOARDING: {
    COMPLETE: '/onboarding/complete',
    STATUS: '/onboarding/status',
    REGISTER: '/onboarding/register',
    SETUP_OAUTH: '/onboarding/setup-oauth',
    INTEGRATION_GUIDE: '/onboarding/integration-guide',
    CREATE_SAMPLE_PROJECT: '/onboarding/create-sample-project',
  },

  // Users
  USERS: {
    ME: '/users/me',
    UPDATE_PROFILE: '/users/me',
    UPLOAD_AVATAR: '/users/me/avatar',
    CHANGE_PASSWORD: '/users/me/password',
    ENABLE_2FA: '/users/me/2fa/enable',
    DISABLE_2FA: '/users/me/2fa/disable',
    ACTIVITY_LOGS: '/users/me/activity',
  },

  // Organizations
  ORGANIZATIONS: {
    LIST: '/organizations',
    CREATE: '/organizations',
    GET: (id: string) => `/organizations/${id}`,
    UPDATE: (id: string) => `/organizations/${id}`,
    DELETE: (id: string) => `/organizations/${id}`,
    MEMBERS: (id: string) => `/organizations/${id}/members`,
    INVITE_MEMBER: (id: string) => `/organizations/${id}/members/invite`,
    REMOVE_MEMBER: (id: string, memberId: string) => `/organizations/${id}/members/${memberId}`,
    UPDATE_MEMBER: (id: string, memberId: string) => `/organizations/${id}/members/${memberId}`,
    PROJECTS: (id: string) => `/organizations/${id}/projects`,
    ANALYTICS: (id: string) => `/organizations/${id}/analytics`,
    SETTINGS: (id: string) => `/organizations/${id}/settings`,
  },

  // Projects
  PROJECTS: {
    LIST: '/projects',
    CREATE: '/projects',
    GET: (id: string) => `/projects/${id}`,
    UPDATE: (id: string) => `/projects/${id}`,
    DELETE: (id: string) => `/projects/${id}`,
    SETTINGS: (id: string) => `/projects/${id}/settings`,
    ANALYTICS: (id: string) => `/projects/${id}/analytics`,
  },

  // API Keys
  API_KEYS: {
    LIST: '/api-keys',
    CREATE: '/api-keys',
    GET: (id: string) => `/api-keys/${id}`,
    UPDATE: (id: string) => `/api-keys/${id}`,
    DELETE: (id: string) => `/api-keys/${id}`,
    REGENERATE: (id: string) => `/api-keys/${id}/regenerate`,
    USAGE: (id: string) => `/api-keys/${id}/usage`,
    ANALYTICS: (id: string) => `/api-keys/${id}/analytics`,
  },

  // Enterprise Payment Processing (Multi-provider support: Razorpay, Stripe, PayPal)
  PAYMENTS: {
    CALCULATE: '/payments/calculate',
    SESSION: '/enterprise/payments/checkout/create-session',
    VERIFY: '/enterprise/payments/checkout/verify-payment',
    SETUP: '/enterprise/payments/setup',
    STATUS: (organizationId: string) => `/enterprise/payments/status/${organizationId}`,
    CONFIG: '/enterprise/payments/config',
    PROVIDERS: '/enterprise/payments/providers',
    HEALTH: '/enterprise/payments/health',
    ANALYTICS: '/enterprise/payments/analytics',
    SUCCESS: '/enterprise/payments/success',
    WEBHOOK: (provider: string) => `/enterprise/payments/webhook/${provider}`,
    DEBUG_SESSIONS: '/enterprise/payments/debug/sessions',
    DEBUG_TEST_SESSION: '/enterprise/payments/debug/create-test-session',

    // Subscription Management
    SUBSCRIPTIONS: '/enterprise/payments/subscriptions',
    SUBSCRIPTION: (id: string) => `/enterprise/payments/subscriptions/${id}`,
    CANCEL_SUBSCRIPTION: (id: string) => `/enterprise/payments/subscriptions/${id}/cancel`,
    MIGRATE_SUBSCRIPTION: (id: string) => `/enterprise/payments/migrate/${id}`,
  },

  // Subscription Management
  SUBSCRIPTIONS: {
    PLANS: '/subscriptions/plans',
    CURRENT: '/subscriptions/current',
    USAGE: '/subscriptions/usage',
    CANCEL: '/subscriptions/cancel',
    UPGRADE: '/subscriptions/upgrade',
    BILLING_HISTORY: '/subscriptions/billing/history',
    CALCULATE_COST: '/subscriptions/calculate-cost',
    VALIDATE_COUPON: '/subscriptions/validate-coupon',
  },

  // Coupon and Discount Management
  COUPONS: {
    VALIDATE: '/coupons/validate',
  },

  // Notifications (Multi-channel with SMS, Email, Push, In-App)
  NOTIFICATIONS: {
    SEND: '/notifications/send',
    SMS: '/notifications/sms/send',
    EMAIL: '/notifications/email/send',
    PUSH: '/notifications/push/send',
    IN_APP: '/notifications/in-app/send',
    HISTORY: '/notifications/history',
    GET: (id: string) => `/notifications/${id}`,
    CANCEL: (id: string) => `/notifications/${id}/cancel`,
    ANALYTICS: '/notifications/analytics',

    // Templates
    TEMPLATES: '/notifications/templates',
    CREATE_TEMPLATE: '/notifications/templates',
    GET_TEMPLATE: (id: string) => `/notifications/templates/${id}`,
    UPDATE_TEMPLATE: (id: string) => `/notifications/templates/${id}`,
    DELETE_TEMPLATE: (id: string) => `/notifications/templates/${id}`,

    // Preferences
    PREFERENCES: '/notifications/preferences',
    UPDATE_PREFERENCES: '/notifications/preferences',
  },

  // SMS Templates
  SMS_TEMPLATES: {
    LIST: '/sms-templates',
    CREATE: '/sms-templates',
    GET: (id: string) => `/sms-templates/${id}`,
    UPDATE: (id: string) => `/sms-templates/${id}`,
    DELETE: (id: string) => `/sms-templates/${id}`,
    STATS: (id: string) => `/sms-templates/${id}/stats`,
  },

  // Security
  SECURITY: {
    EVENTS: '/security/events',
    ANALYTICS: '/security/analytics',
    BLOCK_IP: '/security/block-ip',
    UNBLOCK_IP: '/security/unblock-ip',
    BLOCKED_IPS: '/security/blocked-ips',
    AUDIT_LOGS: '/security/audit-logs',
  },

  // Security Dashboard
  SECURITY_DASHBOARD: {
    DASHBOARD: '/security-dashboard/dashboard',
    ALERTS: '/security-dashboard/alerts',
  },

  // IP Management
  IP_MANAGEMENT: {
    LIST: '/ip-management',
    BLOCK: '/ip-management/block',
    UNBLOCK: '/ip-management/unblock',
  },

  // Audit Logs
  AUDIT_LOGS: {
    LIST: '/audit-logs',
  },

  // Webhooks
  WEBHOOKS: {
    LIST: '/webhooks',
    CREATE: '/webhooks',
    GET: (id: string) => `/webhooks/${id}`,
    UPDATE: (id: string) => `/webhooks/${id}`,
    DELETE: (id: string) => `/webhooks/${id}`,
    TEST: (id: string) => `/webhooks/${id}/test`,
    EVENTS: (id: string) => `/webhooks/${id}/events`,
  },

  // Workflows
  WORKFLOWS: {
    LIST: '/workflows',
    CREATE: '/workflows',
    GET: (id: string) => `/workflows/${id}`,
    UPDATE: (id: string) => `/workflows/${id}`,
    DELETE: (id: string) => `/workflows/${id}`,
    DUPLICATE: (id: string) => `/workflows/${id}/duplicate`,
    EXECUTE: (id: string) => `/workflows/${id}/execute`,
    STATUS: (id: string) => `/workflows/${id}/status`,
    EXECUTIONS: (id: string) => `/workflows/${id}/executions`,
    ALL_EXECUTIONS: '/workflows/executions',
    ANALYTICS: (id: string) => `/workflows/${id}/analytics`,
  },

  // File Uploads
  UPLOADS: {
    AVATAR: '/uploads/avatar',
    ORGANIZATION_LOGO: '/uploads/organization-logo',
    DOCUMENTS: '/uploads/documents',
    BULK: '/uploads/bulk',
  },

  // Analytics
  ANALYTICS: {
    DASHBOARD: '/analytics/dashboard',
    USAGE: '/analytics/usage',
    PERFORMANCE: '/analytics/performance',
    ERRORS: '/analytics/errors',
    USERS: '/analytics/users',
    OVERVIEW: '/analytics/overview',
    ADVANCED: '/advanced-analytics',
  },

  // Health Check & System Monitoring
  HEALTH: {
    STATUS: '/health',
    METRICS: '/health/metrics',
    SYSTEM: '/health/system',
  },
} as const;

// Rate limiting configurations per endpoint type
export const RATE_LIMITS = {
  AUTH: { requests: 10, window: 60000 }, // 10 requests per minute
  USER_UPDATES: { requests: 20, window: 60000 }, // 20 requests per minute
  API_KEYS: { requests: 50, window: 60000 }, // 50 requests per minute
  PAYMENTS: { requests: 30, window: 60000 }, // 30 payment requests per minute
  SUBSCRIPTIONS: { requests: 20, window: 60000 }, // 20 subscription requests per minute
  NOTIFICATIONS: { requests: 100, window: 60000 }, // 100 requests per minute
  ANALYTICS: { requests: 200, window: 60000 }, // 200 requests per minute
  DEFAULT: { requests: 300, window: 60000 }, // 300 requests per minute
} as const;

// Cache TTL configurations per endpoint type
export const CACHE_TTL = {
  USER_PROFILE: 5 * 60 * 1000, // 5 minutes
  ORGANIZATIONS: 10 * 60 * 1000, // 10 minutes
  API_KEYS: 2 * 60 * 1000, // 2 minutes
  PAYMENTS: 1 * 60 * 1000, // 1 minute (short cache for payment data)
  SUBSCRIPTIONS: 5 * 60 * 1000, // 5 minutes
  ANALYTICS: 30 * 60 * 1000, // 30 minutes
  STATIC_DATA: 60 * 60 * 1000, // 1 hour
  DEFAULT: 5 * 60 * 1000, // 5 minutes
} as const;

// Request timeout configurations
export const TIMEOUTS = {
  AUTH: 60000, // 60 seconds (1 minute)
  PAYMENTS: 1200000, // 60 seconds (1 minute)
  SUBSCRIPTIONS: 60000, // 60 seconds (1 minute)
  UPLOADS: 60000, // 60 seconds (1 minute)
  ANALYTICS: 60000, // 60 seconds (1 minute)
  DEFAULT: 60000, // 60 seconds (1 minute)
} as const;

// Error retry configurations
export const RETRY_CONFIG = {
  AUTH: { retries: 0, delay: 1000 },
  PAYMENTS: { retries: 1, delay: 2000 }, // Reduced retries for payments
  SUBSCRIPTIONS: { retries: 0, delay: 1500 }, // Disabled retries for subscriptions
  UPLOADS: { retries: 1, delay: 2000 }, // Reduced retries
  CRITICAL: { retries: 1, delay: 1000 }, // Reduced retries
  DEFAULT: { retries: 0, delay: 1000 }, // Disabled retries
} as const;

// HTTP Status Code mappings
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
} as const;

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection failed. Please check your internet connection.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  RATE_LIMIT_ERROR: 'Too many requests. Please wait before trying again.',
  UNAUTHORIZED_ERROR: 'Your session has expired. Please log in again.',
  FORBIDDEN_ERROR: 'You do not have permission to perform this action.',
  NOT_FOUND_ERROR: 'The requested resource was not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
} as const;

// Feature flags for API behavior
export const FEATURE_FLAGS = {
  ENABLE_REQUEST_LOGGING: import.meta.env.DEV,
  ENABLE_RESPONSE_LOGGING: import.meta.env.DEV,
  ENABLE_PERFORMANCE_MONITORING: true,
  ENABLE_ERROR_REPORTING: !import.meta.env.DEV,
  ENABLE_OFFLINE_SUPPORT: false,
  ENABLE_BACKGROUND_SYNC: false,
  ENABLE_REQUEST_DEDUPLICATION: true,
  ENABLE_OPTIMISTIC_UPDATES: true,
} as const;

// Security headers
export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
} as const;

// Content types
export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  URL_ENCODED: 'application/x-www-form-urlencoded',
  TEXT: 'text/plain',
  XML: 'application/xml',
} as const;
