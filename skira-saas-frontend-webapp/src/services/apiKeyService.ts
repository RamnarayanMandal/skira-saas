/**
 * API Key Service
 * Handles API key management, usage analytics, and security settings
 */

import { apiService } from './api';

export interface ApiKey {
  id: string;
  name: string;
  description?: string;
  key?: string; // Only shown once during creation
  keyPrefix: string; // Key prefix for display
  hashedKey: string;
  environment: 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION' | 'TESTING';
  status: 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'REVOKED';
  scopes: string[];
  permissions:
    | {
        read: boolean;
        write: boolean;
        delete: boolean;
      }
    | string[]; // Can be object or array
  rateLimit: number;
  quotaLimit?: number;
  currentUsage: number;
  lastUsedAt?: string;
  lastUsedIp?: string;
  usageResetDate: string;
  ipWhitelist: string[];
  referrerPolicy?: string;
  expiresAt?: string;
  revokedAt?: string;
  revokedBy?: string;
  revokedReason?: string;
  metadata: Record<string, unknown>;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  organizationId: string;
  projectId?: string;
  userId: string;
  teamId?: string;
  organization?: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    logo?: string;
    website?: string;
    industry?: string;
    size: string;
    plan: string;
    status: string;
    settings: Record<string, unknown>;
    billingEmail: string;
    contactEmail: string;
    address?: string;
    monthlyQuota: number;
    currentUsage: number;
    resetDate: string;
    ssoEnabled: boolean;
    ssoProvider?: string;
    ipWhitelist: string[];
    webhookUrl?: string;
    webhookSecret?: string;
    createdAt: string;
    updatedAt: string;
  };
  creator?: {
    id: string;
    email?: string;
    mobile?: string;
    password?: string;
    fullName?: string;
    authMethod: string;
    isActive: boolean;
    role: string;
    createdAt: string;
    updatedAt: string;
  };
  usageStats: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
  };
  // Legacy fields for backward compatibility
  keyPreview?: string;
  createdBy?: string;
  usage?: {
    totalRequests: number;
    requestsThisMonth: number;
    lastRequest?: string;
    errorRate: number;
  };
}

export interface ApiKeyUsage {
  keyId: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  requestsByDay: Array<{
    date: string;
    requests: number;
    errors: number;
    avgResponseTime: number;
  }>;
  topEndpoints: Array<{
    endpoint: string;
    method: string;
    count: number;
    avgResponseTime: number;
  }>;
  errorsByType: Array<{
    statusCode: number;
    count: number;
    percentage: number;
  }>;
  geographicDistribution: Array<{
    country: string;
    requests: number;
    percentage: number;
  }>;
}

export interface CreateApiKeyData {
  name: string;
  environment: ApiKey['environment'];
  permissions: string[];
  rateLimit?: {
    requests: number;
    window: number;
  };
  ipWhitelist?: string[];
  expiresAt?: string;
  projectId?: string;
  organizationId?: string;
}

export interface ApiKeyResponse {
  apiKeys: ApiKey[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Get all API keys
export const getApiKeys = async (params?: {
  page?: number;
  limit?: number;
  environment?: string;
  status?: string;
  organizationId?: string;
}) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.environment) queryParams.append('environment', params.environment);
  if (params?.status) queryParams.append('status', params.status);
  // Only include organizationId if it exists and is not empty
  if (params?.organizationId && params.organizationId.trim() !== '') {
    queryParams.append('organizationId', params.organizationId);
  }

  return await apiService.get<ApiKeyResponse>(`/api-keys?${queryParams.toString()}`);
};

// Get specific API key
export const getApiKey = async (id: string) => {
  return await apiService.get(`/api-keys/${id}`);
};

// Create new API key
export const createApiKey = async (data: CreateApiKeyData) => {
  // Only include organizationId in the request if it exists and is not empty
  const requestData = { ...data };
  if (!requestData.organizationId || requestData.organizationId.trim() === '') {
    delete requestData.organizationId;
  }

  return await apiService.post('/api-keys', requestData);
};

// Update API key
export const updateApiKey = async (id: string, data: Partial<CreateApiKeyData>) => {
  return await apiService.put(`/api-keys/${id}`, data);
};

// Delete API key
export const deleteApiKey = async (id: string) => {
  return await apiService.delete(`/api-keys/${id}`);
};

// Regenerate API key
export const regenerateApiKey = async (id: string) => {
  return await apiService.post(`/api-keys/${id}/regenerate`);
};

// Revoke API key
export const revokeApiKey = async (id: string, reason?: string) => {
  const data = reason ? { reason } : {};
  return await apiService.post(`/api-keys/${id}/revoke`, data);
};

// Get API key usage analytics
export const getApiKeyUsage = async (id: string, timeRange: string = '7d') => {
  return await apiService.get(`/api-keys/${id}/usage?timeRange=${timeRange}`);
};

// Get API key analytics
export const getApiKeyAnalytics = async (id: string, timeRange: string = '7d') => {
  return await apiService.get(`/api-keys/${id}/analytics?timeRange=${timeRange}`);
};

// API Key Scopes/Permissions
export const API_KEY_SCOPES = {
  READ: {
    label: 'Read',
    description: 'View data and resources',
    endpoints: ['GET /users/me', 'GET /organizations', 'GET /api-keys'],
  },
  WRITE: {
    label: 'Write',
    description: 'Create and modify resources',
    endpoints: ['POST /notifications', 'PUT /users/me', 'POST /organizations'],
  },
  DELETE: {
    label: 'Delete',
    description: 'Remove resources',
    endpoints: ['DELETE /api-keys', 'DELETE /organizations', 'DELETE /projects'],
  },
  ADMIN: {
    label: 'Admin',
    description: 'Administrative functions',
    endpoints: ['POST /organizations/*/members/invite', 'PUT /organizations/*/members/*'],
  },
  NOTIFICATIONS: {
    label: 'Notifications',
    description: 'Send notifications via SMS, email, push',
    endpoints: ['POST /notifications/send', 'GET /notifications/history'],
  },
  ANALYTICS: {
    label: 'Analytics',
    description: 'View analytics and usage data',
    endpoints: ['GET /analytics/*', 'GET /*/analytics'],
  },
} as const;

// Environment Types
export const ENVIRONMENT_TYPES = {
  DEVELOPMENT: {
    label: 'Development',
    color: 'blue',
    maxRate: 10000,
    description: 'For testing and development purposes',
  },
  STAGING: {
    label: 'Staging',
    color: 'yellow',
    maxRate: 5000,
    description: 'For staging and pre-production testing',
  },
  PRODUCTION: {
    label: 'Production',
    color: 'green',
    maxRate: 1000,
    description: 'For production applications',
  },
  TESTING: {
    label: 'Testing',
    color: 'purple',
    maxRate: 10000,
    description: 'For automated testing and QA',
  },
} as const;

// Default rate limits by environment
export const DEFAULT_RATE_LIMITS = {
  DEVELOPMENT: { requests: 10000, window: 3600 }, // 10k per hour
  STAGING: { requests: 5000, window: 3600 }, // 5k per hour
  PRODUCTION: { requests: 1000, window: 3600 }, // 1k per hour
  TESTING: { requests: 10000, window: 3600 }, // 10k per hour
} as const;

// Utility functions
export const maskApiKey = (key: string): string => {
  if (!key) return '';
  const prefix = key.substring(0, 8);
  const suffix = key.substring(key.length - 4);
  const masked = '•'.repeat(Math.max(0, key.length - 12));
  return `${prefix}${masked}${suffix}`;
};

export const getEnvironmentColor = (environment: ApiKey['environment']): string => {
  return ENVIRONMENT_TYPES[environment]?.color || 'gray';
};

export const getStatusColor = (status: ApiKey['status']): string => {
  switch (status) {
    case 'ACTIVE':
      return 'green';
    case 'INACTIVE':
      return 'yellow';
    case 'EXPIRED':
      return 'orange';
    case 'REVOKED':
      return 'red';
    default:
      return 'gray';
  }
};

export const formatUsage = (usage: number): string => {
  if (usage >= 1000000) {
    return `${(usage / 1000000).toFixed(1)}M`;
  } else if (usage >= 1000) {
    return `${(usage / 1000).toFixed(1)}K`;
  }
  return usage.toString();
};
