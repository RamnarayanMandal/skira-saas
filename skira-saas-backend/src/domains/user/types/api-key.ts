/**
 * API Key Type Definitions
 *
 * Enterprise-level type definitions for API key management
 */

// API Key with related data (using basic types until database migration)
export interface ApiKeyWithUsage {
  id: string;
  name: string;
  description?: string;
  keyPrefix: string;
  organizationId: string;
  projectId?: string;
  userId: string;
  environment: 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION' | 'TESTING';
  scopes: string[];
  permissions: Record<string, any>;
  rateLimit: number;
  quotaLimit?: number;
  currentUsage: number;
  lastUsedAt?: Date;
  lastUsedIp?: string;
  usageResetDate: Date;
  status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED' | 'EXPIRED';
  ipWhitelist: string[];
  referrerPolicy?: string;
  expiresAt?: Date;
  revokedAt?: Date;
  revokedBy?: string;
  revokedReason?: string;
  metadata: Record<string, any>;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;

  // Related data
  organization: {
    id: string;
    name: string;
    slug: string;
  };
  project?: {
    id: string;
    name: string;
    environment: string;
  };
  creator: {
    id: string;
    email?: string;
    fullName?: string;
  };
  usageStats?: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
  };
}

// API Key creation and update types
export interface CreateApiKeyRequest {
  name: string;
  description?: string;
  organizationId: string;
  projectId?: string;
  environment: 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION' | 'TESTING';
  scopes?: string[];
  permissions?: Record<string, any>;
  rateLimit?: number;
  quotaLimit?: number;
  expiresAt?: Date;
  ipWhitelist?: string[];
  referrerPolicy?: string;
  metadata?: Record<string, any>;
  tags?: string[];
}

export interface UpdateApiKeyRequest {
  name?: string;
  description?: string;
  scopes?: string[];
  permissions?: Record<string, any>;
  rateLimit?: number;
  quotaLimit?: number;
  expiresAt?: Date;
  ipWhitelist?: string[];
  referrerPolicy?: string;
  metadata?: Record<string, any>;
  tags?: string[];
}

// API Key regeneration
export interface RegenerateApiKeyRequest {
  expiresAt?: Date;
  revokeOld?: boolean;
}

export interface RegenerateApiKeyResponse {
  key: string;
  keyPrefix: string;
  expiresAt?: Date;
  oldKeyRevoked: boolean;
}

// API Key usage tracking
export interface ApiKeyUsageRecord {
  id: string;
  apiKeyId: string;
  endpoint: string;
  method: string;
  statusCode: number;
  responseTime: number;
  requestSize?: number;
  responseSize?: number;
  ipAddress: string;
  userAgent?: string;
  referer?: string;
  timestamp: Date;
  errorCode?: string;
  errorMessage?: string;
  metadata: Record<string, any>;
}

// Usage analytics
export interface ApiKeyUsageAnalytics {
  keyId: string;
  period: {
    startDate: Date;
    endDate: Date;
  };
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  totalDataTransfer: number;
  uniqueIPs: number;
  topEndpoints: {
    endpoint: string;
    method: string;
    requests: number;
    avgResponseTime: number;
  }[];
  errorBreakdown: {
    statusCode: number;
    count: number;
    percentage: number;
  }[];
  hourlyDistribution: {
    hour: number;
    requests: number;
  }[];
  geographicDistribution: {
    country: string;
    requests: number;
  }[];
}

// API Key validation result
export interface ApiKeyValidationResult {
  isValid: boolean;
  apiKey?: ApiKeyWithUsage;
  reason?: string;
  errorCode?: string;
  rateLimitInfo?: {
    limit: number;
    remaining: number;
    resetTime: Date;
  };
}

// Response wrapper types
export interface ApiKeyResponse {
  success: boolean;
  message: string;
  data: ApiKeyWithUsage;
}

export interface ApiKeyListResponse {
  success: boolean;
  message: string;
  data: {
    apiKeys: ApiKeyWithUsage[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

export interface ApiKeyUsageResponse {
  success: boolean;
  message: string;
  data: ApiKeyUsageAnalytics;
}

// Available API scopes and permissions
export type ApiScope =
  | 'notifications:read'
  | 'notifications:write'
  | 'notifications:send'
  | 'notifications:templates'
  | 'users:read'
  | 'users:write'
  | 'analytics:read'
  | 'webhooks:read'
  | 'webhooks:write'
  | 'admin:read'
  | 'admin:write';

export interface ApiPermissions {
  notifications?: {
    read?: boolean;
    write?: boolean;
    send?: boolean;
    templates?: boolean;
    analytics?: boolean;
  };
  users?: {
    read?: boolean;
    write?: boolean;
  };
  webhooks?: {
    read?: boolean;
    write?: boolean;
  };
  analytics?: {
    read?: boolean;
  };
  admin?: {
    read?: boolean;
    write?: boolean;
  };
}

// Default permission sets for different key types
export const DEFAULT_API_PERMISSIONS: Record<string, ApiPermissions> = {
  FULL_ACCESS: {
    notifications: { read: true, write: true, send: true, templates: true, analytics: true },
    users: { read: true, write: true },
    webhooks: { read: true, write: true },
    analytics: { read: true },
  },
  READ_ONLY: {
    notifications: { read: true, analytics: true },
    users: { read: true },
    webhooks: { read: true },
    analytics: { read: true },
  },
  NOTIFICATIONS_ONLY: {
    notifications: { read: true, send: true, analytics: true },
  },
  WEBHOOKS_ONLY: {
    webhooks: { read: true, write: true },
  },
  ANALYTICS_ONLY: {
    analytics: { read: true },
    notifications: { analytics: true },
  },
};

// Rate limiting configurations
export interface RateLimitConfig {
  requests: number;
  windowMs: number;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
  keyGenerator?: (req: any) => string;
}

export const DEFAULT_RATE_LIMITS: Record<string, RateLimitConfig> = {
  DEVELOPMENT: {
    requests: 1000,
    windowMs: 60 * 60 * 1000, // 1 hour
  },
  STAGING: {
    requests: 5000,
    windowMs: 60 * 60 * 1000, // 1 hour
  },
  PRODUCTION: {
    requests: 10000,
    windowMs: 60 * 60 * 1000, // 1 hour
  },
  TESTING: {
    requests: 100,
    windowMs: 60 * 60 * 1000, // 1 hour
  },
};

// API Key statuses and their meanings
export const API_KEY_STATUS_DESCRIPTIONS = {
  ACTIVE: 'Key is active and can be used',
  SUSPENDED: 'Key is temporarily suspended',
  REVOKED: 'Key has been permanently revoked',
  EXPIRED: 'Key has expired',
} as const;

// Audit log types for API keys
export type ApiKeyAuditAction =
  | 'api_key.created'
  | 'api_key.updated'
  | 'api_key.regenerated'
  | 'api_key.revoked'
  | 'api_key.suspended'
  | 'api_key.activated'
  | 'api_key.used'
  | 'api_key.rate_limited'
  | 'api_key.expired';

// API Key creation response (includes the plain text key)
export interface CreateApiKeyResponse {
  success: boolean;
  message: string;
  data: {
    apiKey: ApiKeyWithUsage;
    key: string; // Plain text key - only returned once
    warning: string;
  };
}
