/**
 * API Key Validation Schemas
 *
 * Zod schemas for validating API key operations
 */

import { z } from 'zod';

// Environment enum validation
const EnvironmentSchema = z.enum(['DEVELOPMENT', 'STAGING', 'PRODUCTION', 'TESTING']);

// API Key status enum validation
const ApiKeyStatusSchema = z.enum(['ACTIVE', 'SUSPENDED', 'REVOKED', 'EXPIRED']);

// Available API scopes
const ApiScopeSchema = z.enum([
  'notifications:read',
  'notifications:write',
  'notifications:send',
  'notifications:templates',
  'users:read',
  'users:write',
  'analytics:read',
  'webhooks:read',
  'webhooks:write',
  'admin:read',
  'admin:write',
]);

// IP address validation helper function
const isValidIP = (ip: string): boolean => {
  // Simple IPv4 validation
  if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(ip)) {
    return ip.split('.').every(octet => {
      const num = parseInt(octet, 10);
      return num >= 0 && num <= 255;
    });
  }

  // Simple IPv6 validation
  if (/^[\da-f:]+$/i.test(ip) && ip.includes(':')) {
    return true; // Basic IPv6 check
  }

  // CIDR notation validation
  if (ip.includes('/')) {
    const [ipPart, maskPart] = ip.split('/');
    if (!maskPart || !ipPart) {
      return false;
    }
    const mask = parseInt(maskPart, 10);
    return isValidIP(ipPart) && mask >= 0 && mask <= 32;
  }

  return false;
};

// IP address validation
const ipAddressSchema = z.string().refine(isValidIP, {
  message: 'Invalid IP address format',
});

// Base API key validation schema
const apiKeyBaseSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .regex(
      /^[a-zA-Z0-9\s\-_]+$/,
      'Name can only contain letters, numbers, spaces, hyphens, and underscores',
    ),

  description: z.string().max(500, 'Description must be less than 500 characters').optional(),

  environment: EnvironmentSchema,

  scopes: z.array(ApiScopeSchema).min(1, 'At least one scope is required').optional(),

  permissions: z.union([z.record(z.any()), z.array(z.string())]).optional(),

  rateLimit: z
    .number()
    .int()
    .min(1, 'Rate limit must be at least 1')
    .max(100000, 'Rate limit cannot exceed 100,000 requests per hour')
    .optional(),

  quotaLimit: z.number().int().min(1, 'Quota limit must be at least 1').optional(),

  expiresAt: z.coerce
    .date()
    .refine(date => date > new Date(), {
      message: 'Expiration date must be in the future',
    })
    .optional(),

  ipWhitelist: z
    .array(ipAddressSchema)
    .max(50, 'Cannot whitelist more than 50 IP addresses')
    .optional(),

  referrerPolicy: z.string().url('Invalid referrer URL').optional(),

  metadata: z.record(z.any()).optional(),

  tags: z.array(z.string().max(50)).max(10, 'Cannot have more than 10 tags').optional(),
});

// Create API key schema
export const createApiKeySchema = apiKeyBaseSchema.extend({
  organizationId: z.string().cuid('Invalid organization ID'),

  projectId: z.string().cuid('Invalid project ID').optional(),
});

// Update API key schema (all fields optional except ID)
export const updateApiKeySchema = apiKeyBaseSchema.partial().extend({
  id: z.string().cuid('Invalid API key ID'),
});

// Regenerate API key schema
export const regenerateApiKeySchema = z.object({
  id: z.string().cuid('Invalid API key ID'),
  expiresAt: z.coerce
    .date()
    .refine(date => date > new Date(), {
      message: 'Expiration date must be in the future',
    })
    .optional(),
  revokeOld: z.boolean().default(true),
});

// Revoke API key schema
export const revokeApiKeySchema = z.object({
  id: z.string().cuid('Invalid API key ID'),
  reason: z
    .string()
    .min(1, 'Revocation reason is required')
    .max(500, 'Reason must be less than 500 characters'),
});

// Suspend/Activate API key schema
export const toggleApiKeyStatusSchema = z.object({
  id: z.string().cuid('Invalid API key ID'),
  reason: z.string().max(500, 'Reason must be less than 500 characters').optional(),
});

// API key list query schema
export const apiKeyListQuerySchema = z.object({
  organizationId: z.string().min(1, 'Organization ID is required').optional(), // Made optional - will be extracted from user context
  projectId: z.string().cuid('Invalid project ID').optional(),
  environment: EnvironmentSchema.optional(),
  status: ApiKeyStatusSchema.optional(),
  search: z.string().max(100).optional(),
  tags: z.string().optional(), // Comma-separated tags
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['name', 'createdAt', 'lastUsedAt', 'expiresAt', 'status']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// API key usage analytics query schema
export const apiKeyUsageQuerySchema = z
  .object({
    id: z.string().cuid('Invalid API key ID'),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    granularity: z.enum(['hour', 'day', 'week', 'month']).default('day'),
    includeErrors: z.boolean().default(true),
    includeGeo: z.boolean().default(false),
  })
  .refine(data => data.endDate > data.startDate, {
    message: 'End date must be after start date',
    path: ['endDate'],
  })
  .refine(
    data => {
      const diffMs = data.endDate.getTime() - data.startDate.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      return diffDays <= 90; // Max 90 days
    },
    {
      message: 'Date range cannot exceed 90 days',
      path: ['endDate'],
    },
  );

// Bulk operations schema
export const bulkRevokeApiKeysSchema = z.object({
  ids: z
    .array(z.string().cuid())
    .min(1, 'At least one API key ID is required')
    .max(50, 'Cannot revoke more than 50 API keys at once'),
  reason: z
    .string()
    .min(1, 'Revocation reason is required')
    .max(500, 'Reason must be less than 500 characters'),
});

export const bulkUpdateApiKeysSchema = z.object({
  ids: z
    .array(z.string().cuid())
    .min(1, 'At least one API key ID is required')
    .max(50, 'Cannot update more than 50 API keys at once'),
  updates: z
    .object({
      rateLimit: z.number().int().min(1).max(100000).optional(),
      quotaLimit: z.number().int().min(1).optional(),
      ipWhitelist: z.array(ipAddressSchema).max(50).optional(),
      tags: z.array(z.string().max(50)).max(10).optional(),
      expiresAt: z.coerce.date().optional(),
      metadata: z.record(z.any()).optional(),
    })
    .refine(updates => Object.keys(updates).length > 0, {
      message: 'At least one update field is required',
    }),
});

// API key validation middleware schema
export const apiKeyAuthSchema = z.object({
  authorization: z
    .string()
    .regex(/^Bearer sk-[a-zA-Z0-9]{32}$/, 'Invalid API key format')
    .or(z.string().regex(/^sk-[a-zA-Z0-9]{32}$/, 'Invalid API key format')),
});

// Usage tracking schema
export const apiKeyUsageRecordSchema = z.object({
  apiKeyId: z.string().cuid(),
  endpoint: z.string().max(500),
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']),
  statusCode: z.number().int().min(100).max(599),
  responseTime: z.number().min(0),
  requestSize: z.number().int().min(0).optional(),
  responseSize: z.number().int().min(0).optional(),
  ipAddress: ipAddressSchema,
  userAgent: z.string().max(500).optional(),
  referer: z.string().max(500).optional(),
  errorCode: z.string().max(50).optional(),
  errorMessage: z.string().max(1000).optional(),
  metadata: z.record(z.any()).optional(),
});

// IP Whitelist management schemas
export const addIpToWhitelistSchema = z.object({
  ips: z.array(ipAddressSchema).min(1).max(50),
  description: z.string().max(500).optional(),
});

export const updateIpWhitelistSchema = z.object({
  ips: z.array(ipAddressSchema).max(100),
  description: z.string().max(500).optional(),
});

// Rotation management schemas
export const rotationIntervalSchema = z.enum(['WEEKLY', 'MONTHLY', 'QUARTERLY', 'ANNUALLY']);

export const setRotationScheduleSchema = z.object({
  interval: rotationIntervalSchema,
  nextRotation: z.string().datetime().optional(),
  gracePeriodHours: z.number().int().min(1).max(168).default(24),
  notifyWebhook: z.string().url().optional(),
  enabled: z.boolean().default(true),
});

export const rotateApiKeySchema = z.object({
  rotateAt: z.string().datetime().optional(),
  gracePeriodHours: z.number().int().min(1).max(168).default(24),
  notifyWebhook: z.string().url().optional(),
});

// Advanced key management schemas
export const apiKeySecurityConfigSchema = z.object({
  requireHttps: z.boolean().default(true),
  allowedUserAgents: z.array(z.string()).max(20).optional(),
  blockedUserAgents: z.array(z.string()).max(20).optional(),
  maxRequestsPerSecond: z.number().int().min(1).max(1000).optional(),
  geoRestrictions: z
    .object({
      allowedCountries: z.array(z.string().length(2)).max(50).optional(),
      blockedCountries: z.array(z.string().length(2)).max(50).optional(),
    })
    .optional(),
});

// Key validation and authentication schemas
export const validateApiKeyRequestSchema = z.object({
  key: z.string().min(10),
  ipAddress: ipAddressSchema.optional(),
  userAgent: z.string().max(500).optional(),
  endpoint: z.string().max(200).optional(),
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD']).optional(),
});

// Export all schemas for use in controllers and middleware
export const ApiKeySchemas = {
  create: createApiKeySchema,
  update: updateApiKeySchema,
  regenerate: regenerateApiKeySchema,
  revoke: revokeApiKeySchema,
  toggleStatus: toggleApiKeyStatusSchema,
  list: apiKeyListQuerySchema,
  usage: apiKeyUsageQuerySchema,
  bulkRevoke: bulkRevokeApiKeysSchema,
  bulkUpdate: bulkUpdateApiKeysSchema,
  auth: apiKeyAuthSchema,
  usageRecord: apiKeyUsageRecordSchema,
  // New schemas for advanced features
  addIpToWhitelist: addIpToWhitelistSchema,
  updateIpWhitelist: updateIpWhitelistSchema,
  setRotationSchedule: setRotationScheduleSchema,
  rotateApiKey: rotateApiKeySchema,
  securityConfig: apiKeySecurityConfigSchema,
  validateApiKey: validateApiKeyRequestSchema,
} as const;

// Type exports from schemas
export type CreateApiKeyData = z.infer<typeof createApiKeySchema>;
export type UpdateApiKeyData = z.infer<typeof updateApiKeySchema>;
export type RegenerateApiKeyData = z.infer<typeof regenerateApiKeySchema>;
export type RevokeApiKeyData = z.infer<typeof revokeApiKeySchema>;
export type ToggleApiKeyStatusData = z.infer<typeof toggleApiKeyStatusSchema>;
export type ApiKeyListQuery = z.infer<typeof apiKeyListQuerySchema>;
export type ApiKeyUsageQuery = z.infer<typeof apiKeyUsageQuerySchema>;
export type BulkRevokeApiKeysData = z.infer<typeof bulkRevokeApiKeysSchema>;
export type BulkUpdateApiKeysData = z.infer<typeof bulkUpdateApiKeysSchema>;
export type ApiKeyUsageRecordData = z.infer<typeof apiKeyUsageRecordSchema>;
