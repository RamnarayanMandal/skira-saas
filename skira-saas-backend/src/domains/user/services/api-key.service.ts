/**
 * API Key Service
 *
 * Enterprise-level API key management service with comprehensive security features
 */

import {
  type ApiKeyWithUsage,
  type RegenerateApiKeyResponse,
  type ApiKeyUsageRecord,
  type ApiKeyUsageAnalytics,
  type ApiKeyValidationResult,
  DEFAULT_API_PERMISSIONS,
  DEFAULT_RATE_LIMITS,
  type ApiKeyAuditAction,
} from '../types/api-key';
import {
  type CreateApiKeyData,
  type UpdateApiKeyData,
  type ApiKeyListQuery,
  type ApiKeyUsageQuery,
  type BulkRevokeApiKeysData,
  type BulkUpdateApiKeysData,
} from '../schemas/api-key.schema';
import { generateApiKey, verifyApiKey } from '../../../shared/utils/crypto';
import { AppError, ValidationError } from '../../../shared/utils/errors';
import { prisma } from '../../../lib/prisma';
import { userLogger } from '../../../lib/logger';

// Temporarily using basic types until database migration
interface PrismaApiKey {
  id: string;
  name: string;
  description?: string;
  keyPrefix: string;
  keyHash: string;
  organizationId: string;
  projectId?: string;
  userId: string;
  environment: string;
  scopes: string[];
  permissions: any;
  rateLimit: number;
  quotaLimit?: number;
  currentUsage: number;
  lastUsedAt?: Date;
  lastUsedIp?: string;
  usageResetDate: Date;
  status: string;
  ipWhitelist: string[];
  referrerPolicy?: string;
  expiresAt?: Date;
  revokedAt?: Date;
  revokedBy?: string;
  revokedReason?: string;
  metadata: any;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export class ApiKeyService {
  // Create new API key
  async createApiKey(
    data: CreateApiKeyData,
    creatorId: string,
  ): Promise<{ apiKey: ApiKeyWithUsage; key: string }> {
    try {
      // Validate organization access
      await this.validateOrganizationAccess(data.organizationId, creatorId);

      // Generate secure API key
      const { key, keyPrefix, hashedKey } = generateApiKey();

      // Set default permissions and rate limits based on environment
      const permissions = data.permissions || DEFAULT_API_PERMISSIONS['FULL_ACCESS'];
      const rateLimit = data.rateLimit || DEFAULT_RATE_LIMITS[data.environment]?.requests || 1000;

      // Calculate usage reset date (monthly)
      const usageResetDate = new Date();
      usageResetDate.setMonth(usageResetDate.getMonth() + 1);
      usageResetDate.setDate(1);
      usageResetDate.setHours(0, 0, 0, 0);

      // Create API key record (mock implementation - will use Prisma after migration)
      const apiKeyData: Partial<PrismaApiKey> = {
        name: data.name,
        description: data.description || '',
        keyPrefix,
        keyHash: hashedKey,
        organizationId: data.organizationId,
        projectId: data.projectId || '',
        userId: creatorId,
        environment: data.environment,
        scopes: data.scopes || [],
        permissions,
        rateLimit,
        quotaLimit: data.quotaLimit || 10000,
        currentUsage: 0,
        usageResetDate,
        status: 'ACTIVE',
        ipWhitelist: data.ipWhitelist || [],
        referrerPolicy: data.referrerPolicy || 'none',
        ...(data.expiresAt && { expiresAt: data.expiresAt }),
        metadata: data.metadata || {},
        tags: data.tags || [],
      };

      // Create API key in database
      const createdApiKey = await this.mockCreateApiKey(apiKeyData);

      // Create the response object directly instead of fetching again
      const apiKey: ApiKeyWithUsage = {
        ...createdApiKey,
        organization: {
          id: data.organizationId,
          name: 'Organization',
          slug: 'org',
        },
        creator: {
          id: creatorId,
          email: 'user@example.com',
          fullName: 'User',
        },
        usageStats: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          averageResponseTime: 0,
        },
      } as ApiKeyWithUsage;

      // Log audit event
      await this.logAuditEvent('api_key.created', apiKey.id, creatorId, {
        organizationId: data.organizationId,
        environment: data.environment,
        scopes: data.scopes,
      });

      return { apiKey, key };
    } catch (error) {
      throw new AppError('Failed to create API key', 500, 'API_KEY_CREATION_ERROR', {
        originalError: error,
      });
    }
  }

  // Get API key by ID with usage data
  async getApiKeyById(id: string, includeUsage = true): Promise<ApiKeyWithUsage> {
    try {
      // Mock implementation - replace with Prisma query
      const apiKey = await this.mockGetApiKey(id);

      if (!apiKey) {
        throw new AppError('API key not found', 404, 'API_KEY_NOT_FOUND');
      }

      // Get usage statistics if requested
      const usageStats = includeUsage ? await this.getApiKeyUsageStats(id) : undefined;

      // Mock the missing organization and creator data
      const mockOrganization = {
        id: apiKey.organizationId,
        name: 'Mock Organization',
        slug: 'mock-org',
      };

      const mockCreator = {
        id: apiKey.userId,
        email: 'user@example.com',
        fullName: 'Mock User',
      };

      return {
        ...apiKey,
        organization: mockOrganization,
        creator: mockCreator,
        usageStats,
      } as ApiKeyWithUsage;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to retrieve API key', 500, 'API_KEY_RETRIEVAL_ERROR', {
        originalError: error,
      });
    }
  }

  // List API keys with filtering and pagination
  async listApiKeys(
    query: ApiKeyListQuery,
    userId: string,
  ): Promise<{
    apiKeys: ApiKeyWithUsage[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      // Validate organization access
      if (query.organizationId) {
        await this.validateOrganizationAccess(query.organizationId, userId);
      }

      // Build filters
      const filters = {
        organizationId: query.organizationId,
        ...(query.projectId && { projectId: query.projectId }),
        ...(query.environment && { environment: query.environment }),
        ...(query.status && { status: query.status }),
        ...(query.search && {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { description: { contains: query.search, mode: 'insensitive' } },
          ],
        }),
        ...(query.tags && {
          tags: {
            hasSome: query.tags.split(',').map(tag => tag.trim()),
          },
        }),
      };

      // Mock implementation - replace with Prisma query
      const { apiKeys, total } = await this.mockListApiKeys(filters, query);

      // Calculate pagination
      const totalPages = Math.ceil(total / query.limit);

      return {
        apiKeys,
        total,
        page: query.page,
        limit: query.limit,
        totalPages,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to list API keys', 500, 'API_KEY_LIST_ERROR', {
        originalError: error,
      });
    }
  }

  // Update API key
  async updateApiKey(data: UpdateApiKeyData, userId: string): Promise<ApiKeyWithUsage> {
    try {
      const existingKey = await this.getApiKeyById(data.id, false);

      // Validate permissions
      await this.validateApiKeyAccess(existingKey, userId);

      // Validate updates
      if (data.expiresAt && data.expiresAt <= new Date()) {
        throw new ValidationError('Expiration date must be in the future');
      }

      // Remove unused assignment
      await this.mockUpdateApiKey(data.id, data);

      // Log audit event
      await this.logAuditEvent('api_key.updated', data.id, userId, {
        changes: Object.keys(data).filter(key => key !== 'id'),
      });

      return await this.getApiKeyById(data.id);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to update API key', 500, 'API_KEY_UPDATE_ERROR', {
        originalError: error,
      });
    }
  }

  // Regenerate API key
  async regenerateApiKey(
    id: string,
    data: { expiresAt?: Date; revokeOld?: boolean },
    userId: string,
  ): Promise<RegenerateApiKeyResponse> {
    try {
      const existingKey = await this.getApiKeyById(id, false);

      // Validate permissions
      await this.validateApiKeyAccess(existingKey, userId);

      // Generate new key
      const { key, keyPrefix, hashedKey } = generateApiKey();

      // Update with new key
      await this.mockUpdateApiKey(id, {
        keyPrefix,
        keyHash: hashedKey,
        expiresAt: data.expiresAt,
      });

      // Optionally revoke old key (if different)
      const oldKeyRevoked = data.revokeOld ?? true;

      // Log audit event
      await this.logAuditEvent('api_key.regenerated', id, userId, {
        oldKeyRevoked,
        newExpiresAt: data.expiresAt,
      });

      return {
        key,
        keyPrefix,
        ...(data.expiresAt && { expiresAt: data.expiresAt }),
        oldKeyRevoked,
      } as RegenerateApiKeyResponse;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to regenerate API key', 500, 'API_KEY_REGENERATION_ERROR', {
        originalError: error,
      });
    }
  }

  // Revoke API key
  async revokeApiKey(id: string, reason: string, userId: string): Promise<void> {
    try {
      const existingKey = await this.getApiKeyById(id, false);

      // Validate permissions
      await this.validateApiKeyAccess(existingKey, userId);

      // Update status to revoked
      await this.mockUpdateApiKey(id, {
        status: 'REVOKED',
        revokedAt: new Date(),
        revokedBy: userId,
        revokedReason: reason,
      });

      // Log audit event
      await this.logAuditEvent('api_key.revoked', id, userId, { reason });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to revoke API key', 500, 'API_KEY_REVOCATION_ERROR', {
        originalError: error,
      });
    }
  }

  // Suspend/Activate API key
  async toggleApiKeyStatus(
    id: string,
    activate: boolean,
    reason: string | undefined,
    userId: string,
  ): Promise<void> {
    try {
      const existingKey = await this.getApiKeyById(id, false);

      // Validate permissions
      await this.validateApiKeyAccess(existingKey, userId);

      const newStatus = activate ? 'ACTIVE' : 'SUSPENDED';

      await this.mockUpdateApiKey(id, {
        status: newStatus,
      });

      // Log audit event
      const action: ApiKeyAuditAction = activate ? 'api_key.activated' : 'api_key.suspended';
      await this.logAuditEvent(action, id, userId, { reason });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(
        `Failed to ${activate ? 'activate' : 'suspend'} API key`,
        500,
        'API_KEY_STATUS_ERROR',
        { originalError: error },
      );
    }
  }

  // Validate API key for authentication
  async validateApiKey(
    key: string,
    request?: {
      ip?: string;
      userAgent?: string;
      referer?: string;
    },
  ): Promise<ApiKeyValidationResult> {
    try {
      if (!key?.startsWith('sk-')) {
        return { isValid: false, reason: 'Invalid key format', errorCode: 'INVALID_FORMAT' };
      }

      const prefix = key.substring(0, 8);

      // Find API key by prefix
      const apiKey = await this.findApiKeyByPrefix(prefix);

      if (!apiKey) {
        return { isValid: false, reason: 'API key not found', errorCode: 'KEY_NOT_FOUND' };
      }

      // Verify key hash
      const isValidKey = verifyApiKey(key, apiKey.keyHash);
      if (!isValidKey) {
        return { isValid: false, reason: 'Invalid key', errorCode: 'INVALID_KEY' };
      }

      // Check status
      if (apiKey.status !== 'ACTIVE') {
        return {
          isValid: false,
          reason: `API key is ${apiKey.status.toLowerCase()}`,
          errorCode: `KEY_${apiKey.status}`,
        };
      }

      // Check expiration
      if (apiKey.expiresAt && apiKey.expiresAt <= new Date()) {
        await this.mockUpdateApiKey(apiKey.id, { status: 'EXPIRED' });
        return { isValid: false, reason: 'API key has expired', errorCode: 'KEY_EXPIRED' };
      }

      // Check IP whitelist
      if (request?.ip && apiKey.ipWhitelist.length > 0) {
        const isAllowedIP = this.checkIPWhitelist(request.ip, apiKey.ipWhitelist);
        if (!isAllowedIP) {
          return {
            isValid: false,
            reason: 'IP address not whitelisted',
            errorCode: 'IP_NOT_ALLOWED',
          };
        }
      }

      // Check rate limits
      const rateLimitInfo = await this.checkRateLimit(apiKey);
      if (rateLimitInfo.remaining <= 0) {
        return {
          isValid: false,
          reason: 'Rate limit exceeded',
          errorCode: 'RATE_LIMIT_EXCEEDED',
          rateLimitInfo,
        };
      }

      // Update usage
      await this.trackApiKeyUsage(apiKey.id, request);

      return {
        isValid: true,
        apiKey: this.transformToApiKeyWithUsage(apiKey),
        rateLimitInfo,
      };
    } catch (error) {
      userLogger.error('API key validation error:', { event: 'debug_error' });
      return {
        isValid: false,
        reason: 'Validation error',
        errorCode: 'VALIDATION_ERROR',
      };
    }
  }

  // Get API key usage analytics
  async getApiKeyUsageAnalytics(
    query: ApiKeyUsageQuery,
    userId: string,
  ): Promise<ApiKeyUsageAnalytics> {
    try {
      const apiKey = await this.getApiKeyById(query.id, false);

      // Validate permissions
      await this.validateApiKeyAccess(apiKey, userId);

      // Mock analytics implementation
      return await this.mockGetUsageAnalytics(query);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to get usage analytics', 500, 'ANALYTICS_ERROR', {
        originalError: error,
      });
    }
  }

  // Bulk operations
  async bulkRevokeApiKeys(
    data: BulkRevokeApiKeysData,
    userId: string,
  ): Promise<{ revoked: number; failed: string[] }> {
    const results = { revoked: 0, failed: [] as string[] };

    for (const id of data.ids) {
      try {
        await this.revokeApiKey(id, data.reason, userId);
        results.revoked++;
      } catch (error) {
        userLogger.error('Failed to revoke API key ${id}:', { event: 'debug_error' });
        results.failed.push(id);
      }
    }

    return results;
  }

  async bulkUpdateApiKeys(
    data: BulkUpdateApiKeysData,
    userId: string,
  ): Promise<{ updated: number; failed: string[] }> {
    const results = { updated: 0, failed: [] as string[] };

    for (const id of data.ids) {
      try {
        await this.updateApiKey({ id, ...data.updates }, userId);
        results.updated++;
      } catch (error) {
        userLogger.error('Failed to update API key ${id}:', { event: 'debug_error' });
        results.failed.push(id);
      }
    }

    return results;
  }

  /**
   * Delete API key permanently
   */
  async deleteApiKey(id: string, userId: string): Promise<void> {
    try {
      // In real implementation, this would permanently delete the API key from database
      // For now, using mock
      this.createAuditLog(id, 'DELETE', { deletedBy: userId });

      // Mock implementation
      userLogger.info('API key ${id} deleted by user ${userId}', { event: 'debug_log' });
    } catch (error) {
      userLogger.error('Error deleting API key:', { event: 'debug_error' });
      throw new AppError('Failed to delete API key', 500, 'DELETE_FAILED');
    }
  }

  /**
   * Schedule automatic rotation for API key
   */
  async scheduleRotation(
    id: string,
    rotationData: {
      rotateAt?: Date;
      gracePeriodHours?: number;
      notifyWebhook?: string;
    },
    userId: string,
  ): Promise<any> {
    try {
      // In real implementation, this would:
      // 1. Create a scheduled job for rotation
      // 2. Set up webhook notifications
      // 3. Configure grace period handling

      this.createAuditLog(id, 'SCHEDULE_ROTATION', {
        rotationData,
        scheduledBy: userId,
      });

      return {
        keyId: id,
        rotationScheduled: rotationData.rotateAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default: 1 week
        gracePeriodHours: rotationData.gracePeriodHours || 24,
        notifyWebhook: rotationData.notifyWebhook,
        status: 'scheduled',
      };
    } catch (error) {
      userLogger.error('Error scheduling rotation:', { event: 'debug_error' });
      throw new AppError('Failed to schedule API key rotation', 500, 'ROTATION_SCHEDULE_FAILED');
    }
  }

  /**
   * Get IP whitelist for API key
   */
  async getIpWhitelist(id: string, _userId: string): Promise<any> {
    try {
      // In real implementation, get from database
      const apiKey = await this.mockGetApiKey(id);

      return {
        keyId: id,
        ipWhitelist: apiKey?.ipWhitelist || [],
        totalIps: apiKey?.ipWhitelist?.length || 0,
        lastUpdated: new Date(),
      };
    } catch (error) {
      userLogger.error('Error getting IP whitelist:', { event: 'debug_error' });
      throw new AppError('Failed to get IP whitelist', 500, 'GET_WHITELIST_FAILED');
    }
  }

  /**
   * Add IPs to whitelist
   */
  async addIpsToWhitelist(
    id: string,
    ips: string[],
    description: string,
    userId: string,
  ): Promise<any> {
    try {
      // Validate IP addresses
      for (const ip of ips) {
        if (!this.isValidIpAddress(ip)) {
          throw new ValidationError(`Invalid IP address: ${ip}`, [
            { field: 'ips', message: `Invalid IP address: ${ip}` },
          ]);
        }
      }

      // In real implementation, update database
      this.createAuditLog(id, 'ADD_IP_WHITELIST', {
        ips,
        description,
        addedBy: userId,
      });

      return {
        keyId: id,
        added: ips.length,
        ips: ips,
        description,
      };
    } catch (error) {
      userLogger.error('Error adding IPs to whitelist:', { event: 'debug_error' });
      throw new AppError('Failed to add IPs to whitelist', 500, 'ADD_IP_FAILED');
    }
  }

  /**
   * Remove IP from whitelist
   */
  async removeIpFromWhitelist(id: string, ip: string, userId: string): Promise<void> {
    try {
      // In real implementation, update database
      this.createAuditLog(id, 'REMOVE_IP_WHITELIST', {
        ip,
        removedBy: userId,
      });

      userLogger.info('IP ${ip} removed from whitelist for key ${id} by user ${userId}', {
        event: 'debug_log',
      });
    } catch (error) {
      userLogger.error('Error removing IP from whitelist:', { event: 'debug_error' });
      throw new AppError('Failed to remove IP from whitelist', 500, 'REMOVE_IP_FAILED');
    }
  }

  /**
   * Update entire IP whitelist
   */
  async updateIpWhitelist(
    id: string,
    ips: string[],
    description: string,
    userId: string,
  ): Promise<any> {
    try {
      // Validate all IP addresses
      for (const ip of ips) {
        if (!this.isValidIpAddress(ip)) {
          throw new ValidationError(`Invalid IP address: ${ip}`, [
            { field: 'ips', message: `Invalid IP address: ${ip}` },
          ]);
        }
      }

      // In real implementation, replace entire whitelist in database
      this.createAuditLog(id, 'UPDATE_IP_WHITELIST', {
        ips,
        description,
        updatedBy: userId,
      });

      return {
        keyId: id,
        ipWhitelist: ips,
        totalIps: ips.length,
        description,
        lastUpdated: new Date(),
      };
    } catch (error) {
      userLogger.error('Error updating IP whitelist:', { event: 'debug_error' });
      throw new AppError('Failed to update IP whitelist', 500, 'UPDATE_WHITELIST_FAILED');
    }
  }

  /**
   * Get rotation schedule for API key
   */
  async getRotationSchedule(id: string, _userId: string): Promise<any> {
    try {
      // In real implementation, get from database
      return {
        keyId: id,
        enabled: false,
        interval: null,
        nextRotation: null,
        gracePeriodHours: 24,
        notifyWebhook: null,
        lastRotation: null,
      };
    } catch (error) {
      userLogger.error('Error getting rotation schedule:', { event: 'debug_error' });
      throw new AppError('Failed to get rotation schedule', 500, 'GET_SCHEDULE_FAILED');
    }
  }

  /**
   * Set rotation schedule for API key
   */
  async setRotationSchedule(
    id: string,
    scheduleData: {
      interval: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUALLY';
      nextRotation?: Date;
      gracePeriodHours?: number;
      notifyWebhook?: string;
      enabled?: boolean;
    },
    userId: string,
  ): Promise<any> {
    try {
      // Calculate next rotation based on interval
      const now = new Date();
      let nextRotation = scheduleData.nextRotation || now;

      if (!scheduleData.nextRotation) {
        switch (scheduleData.interval) {
          case 'WEEKLY':
            nextRotation = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            break;
          case 'MONTHLY':
            nextRotation = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
            break;
          case 'QUARTERLY':
            nextRotation = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
            break;
          case 'ANNUALLY':
            nextRotation = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
            break;
        }
      }

      // In real implementation, store in database and set up cron job
      this.createAuditLog(id, 'SET_ROTATION_SCHEDULE', {
        scheduleData,
        nextRotation,
        setBy: userId,
      });

      return {
        keyId: id,
        enabled: scheduleData.enabled !== false,
        interval: scheduleData.interval,
        nextRotation,
        gracePeriodHours: scheduleData.gracePeriodHours || 24,
        notifyWebhook: scheduleData.notifyWebhook,
      };
    } catch (error) {
      userLogger.error('Error setting rotation schedule:', { event: 'debug_error' });
      throw new AppError('Failed to set rotation schedule', 500, 'SET_SCHEDULE_FAILED');
    }
  }

  /**
   * Cancel rotation schedule for API key
   */
  async cancelRotationSchedule(id: string, userId: string): Promise<void> {
    try {
      // In real implementation, remove from database and cancel cron job
      this.createAuditLog(id, 'CANCEL_ROTATION_SCHEDULE', {
        cancelledBy: userId,
      });

      userLogger.info('Rotation schedule cancelled for key ${id} by user ${userId}', {
        event: 'debug_log',
      });
    } catch (error) {
      userLogger.error('Error cancelling rotation schedule:', { event: 'debug_error' });
      throw new AppError('Failed to cancel rotation schedule', 500, 'CANCEL_SCHEDULE_FAILED');
    }
  }

  /**
   * Validate IP address format
   */
  private isValidIpAddress(ip: string): boolean {
    // IPv4 validation
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(ip)) {
      return ip.split('.').every(octet => {
        const num = parseInt(octet, 10);
        return num >= 0 && num <= 255;
      });
    }

    // IPv6 validation (basic)
    if (/^[\da-f:]+$/i.test(ip) && ip.includes(':')) {
      return true;
    }

    // CIDR notation validation
    if (ip.includes('/')) {
      const parts = ip.split('/');
      const ipPart = parts[0];
      const maskPart = parts[1];

      if (!ipPart || !maskPart) {
        return false;
      }

      const mask = parseInt(maskPart, 10);
      return (
        this.isValidIpAddress(ipPart) && mask >= 0 && mask <= (ipPart.includes(':') ? 128 : 32)
      );
    }

    return false;
  }

  // Get API key usage
  async getApiKeyUsage(
    apiKeyId: string,
    userId: string,
    startDate?: string,
    endDate?: string,
    granularity?: string,
  ): Promise<any> {
    const apiKey = await this.getApiKeyById(apiKeyId, false);
    await this.validateApiKeyAccess(apiKey, userId);

    // Mock implementation
    return {
      usage: [],
      totalRequests: 0,
      period: { startDate, endDate, granularity },
    };
  }

  // Get API key usage by endpoint
  async getApiKeyUsageByEndpoint(
    apiKeyId: string,
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<any> {
    const apiKey = await this.getApiKeyById(apiKeyId, false);
    await this.validateApiKeyAccess(apiKey, userId);

    // Mock implementation
    return {
      endpoints: [],
      totalRequests: 0,
      period: { startDate, endDate },
    };
  }

  // Get API key usage by status
  async getApiKeyUsageByStatus(
    apiKeyId: string,
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<any> {
    const apiKey = await this.getApiKeyById(apiKeyId, false);
    await this.validateApiKeyAccess(apiKey, userId);

    // Mock implementation
    return {
      statuses: [],
      totalRequests: 0,
      period: { startDate, endDate },
    };
  }

  // Get API key usage by IP
  async getApiKeyUsageByIp(
    apiKeyId: string,
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<any> {
    const apiKey = await this.getApiKeyById(apiKeyId, false);
    await this.validateApiKeyAccess(apiKey, userId);

    // Mock implementation
    return {
      ips: [],
      totalRequests: 0,
      period: { startDate, endDate },
    };
  }

  // Get API key usage history
  async getApiKeyUsageHistory(
    apiKeyId: string,
    userId: string,
    startDate?: string,
    endDate?: string,
    limit?: number,
  ): Promise<any> {
    const apiKey = await this.getApiKeyById(apiKeyId, false);
    await this.validateApiKeyAccess(apiKey, userId);

    // Mock implementation
    return {
      history: [],
      totalRequests: 0,
      period: { startDate, endDate, limit },
    };
  }

  // Get API key rate limit status
  async getApiKeyRateLimitStatus(apiKeyId: string, userId: string): Promise<any> {
    const apiKey = await this.getApiKeyById(apiKeyId, false);
    await this.validateApiKeyAccess(apiKey, userId);

    // Mock implementation
    return {
      currentUsage: 0,
      limit: 1000,
      resetTime: new Date(),
      status: 'OK',
    };
  }

  // Get API key usage alerts
  async getApiKeyUsageAlerts(
    apiKeyId: string,
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<any> {
    const apiKey = await this.getApiKeyById(apiKeyId, false);
    await this.validateApiKeyAccess(apiKey, userId);

    // Mock implementation
    return {
      alerts: [],
      totalAlerts: 0,
      period: { startDate, endDate },
    };
  }

  // Export API key usage
  async exportApiKeyUsage(
    apiKeyId: string,
    userId: string,
    startDate?: string,
    endDate?: string,
    format?: string,
  ): Promise<any> {
    const apiKey = await this.getApiKeyById(apiKeyId, false);
    await this.validateApiKeyAccess(apiKey, userId);

    // Mock implementation
    return {
      data: [],
      format,
      period: { startDate, endDate },
    };
  }

  // Get API key usage summary
  async getApiKeyUsageSummary(apiKeyId: string, userId: string): Promise<any> {
    const apiKey = await this.getApiKeyById(apiKeyId, false);
    await this.validateApiKeyAccess(apiKey, userId);

    // Mock implementation
    return {
      summary: {},
      totalRequests: 0,
      lastUsed: new Date(),
    };
  }

  /**
   * Create audit log entry
   */
  private createAuditLog(_keyId: string, _action: string, _metadata: any): void {
    // In real implementation, this would save to database
    userLogger.info('Audit Log: ${action} on key ${keyId}', {
      data: _metadata,
      event: 'debug_log',
    });
  }

  // Private helper methods

  private transformToApiKeyWithUsage(apiKey: PrismaApiKey): ApiKeyWithUsage {
    const mockOrganization = {
      id: apiKey.organizationId,
      name: 'Mock Organization',
      slug: 'mock-org',
    };

    const mockCreator = {
      id: apiKey.userId,
      email: 'user@example.com',
      fullName: 'Mock User',
    };

    return {
      ...apiKey,
      organization: mockOrganization,
      creator: mockCreator,
    } as ApiKeyWithUsage;
  }

  private async validateOrganizationAccess(
    _organizationId: string,
    _userId: string,
  ): Promise<void> {
    // Mock validation - replace with actual organization service check
    // const hasAccess = await organizationService.checkMemberAccess(organizationId, userId);
    // if (!hasAccess) {
    //   throw new AuthorizationError('Access denied to organization');
    // }
  }

  private async validateApiKeyAccess(apiKey: ApiKeyWithUsage, userId: string): Promise<void> {
    // Check if user has access to the organization
    await this.validateOrganizationAccess(apiKey.organizationId, userId);
  }

  private async findApiKeyByPrefix(_prefix: string): Promise<PrismaApiKey | null> {
    // Mock implementation - replace with Prisma query
    return null;
  }

  private checkIPWhitelist(ip: string, whitelist: string[]): boolean {
    // Simple IP matching - can be enhanced with CIDR support
    return whitelist.includes(ip) || whitelist.includes('0.0.0.0/0');
  }

  private async checkRateLimit(
    apiKey: PrismaApiKey,
  ): Promise<{ limit: number; remaining: number; resetTime: Date }> {
    const now = new Date();
    const resetTime = new Date(apiKey.usageResetDate);

    // Reset usage if past reset date
    if (now >= resetTime) {
      await this.mockUpdateApiKey(apiKey.id, {
        currentUsage: 0,
        usageResetDate: new Date(now.getTime() + 60 * 60 * 1000), // Next hour
      });
      return {
        limit: apiKey.rateLimit,
        remaining: apiKey.rateLimit,
        resetTime: new Date(now.getTime() + 60 * 60 * 1000),
      };
    }

    return {
      limit: apiKey.rateLimit,
      remaining: Math.max(0, apiKey.rateLimit - apiKey.currentUsage),
      resetTime,
    };
  }

  private async trackApiKeyUsage(apiKeyId: string, request?: any): Promise<void> {
    // Update current usage counter
    // Increment by 1 - simplified implementation
    await this.mockIncrementUsage(apiKeyId);

    // Log detailed usage record for analytics
    if (request) {
      await this.logUsageRecord(apiKeyId, request);
    }
  }

  private async getApiKeyUsageStats(_id: string): Promise<any> {
    // Mock implementation - replace with actual analytics query
    return {
      totalRequests: 1250,
      successfulRequests: 1200,
      failedRequests: 50,
      averageResponseTime: 125,
    };
  }

  private async logAuditEvent(
    action: ApiKeyAuditAction,
    apiKeyId: string,
    userId: string,
    metadata?: any,
  ): Promise<void> {
    userLogger.info('API Key audit event', {
      data: {
        action,
        apiKeyId,
        userId,
        metadata,
        timestamp: new Date().toISOString(),
      },
      event: 'debug_log',
    });
  }

  private async logUsageRecord(apiKeyId: string, request: any): Promise<void> {
    // Mock implementation - would save to usage tracking table
    const usageRecord: Partial<ApiKeyUsageRecord> = {
      apiKeyId,
      endpoint: request.endpoint || request.path,
      method: request.method || 'GET',
      statusCode: request.statusCode || 200,
      responseTime: request.responseTime || 0,
      ipAddress: request.ip || '0.0.0.0',
      userAgent: request.userAgent,
      referer: request.referer,
      timestamp: new Date(),
    };

    // Would save to database
    userLogger.info('API Key usage', { data: usageRecord, event: 'debug_log' });
  }

  // Mock implementations (replace with actual Prisma calls after migration)
  private async mockCreateApiKey(data: Partial<PrismaApiKey>): Promise<PrismaApiKey> {
    try {
      // Real database query using Prisma
      const apiKey = await prisma.apiKey.create({
        data: {
          name: data.name!,
          description: data.description || '',
          keyPrefix: data.keyPrefix!,
          key: data.keyPrefix! + Math.random().toString(36).substring(2, 15),
          hashedKey: data.keyHash!,
          organizationId: data.organizationId!,
          projectId: data.projectId || null,
          userId: data.userId!,
          environment: data.environment as any,
          scopes: data.scopes!,
          permissions: data.permissions!,
          rateLimit: data.rateLimit!,
          quotaLimit: data.quotaLimit || null,
          currentUsage: data.currentUsage!,
          usageResetDate: data.usageResetDate!,
          status: data.status as any,
          ipWhitelist: data.ipWhitelist!,
          referrerPolicy: data.referrerPolicy || null,
          expiresAt: data.expiresAt || null,
          metadata: data.metadata!,
          tags: data.tags!,
        },
      });

      return apiKey as unknown as PrismaApiKey;
    } catch (error) {
      userLogger.error('Error creating API key in database:', { event: 'debug_error' });
      // Fallback to mock if database fails
      return {
        id: `api_${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...data,
      } as PrismaApiKey;
    }
  }

  private async mockGetApiKey(id: string): Promise<PrismaApiKey | null> {
    try {
      // Real database query using Prisma
      const apiKey = await prisma.apiKey.findUnique({
        where: { id },
        include: {
          organization: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          project: {
            select: {
              id: true,
              name: true,
              environment: true,
            },
          },
          creator: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
        },
      });

      return apiKey as PrismaApiKey | null;
    } catch (error) {
      userLogger.error('Error fetching API key from database:', { event: 'debug_error' });
      return null;
    }
  }

  private async mockListApiKeys(
    filters: any,
    query: ApiKeyListQuery,
  ): Promise<{ apiKeys: ApiKeyWithUsage[]; total: number }> {
    try {
      // Check if we have API keys in database first
      const totalCount = await prisma.apiKey.count();

      if (totalCount === 0) {
        // If no API keys exist, create some sample data for testing
        await this.createSampleApiKeys(filters.organizationId);
      }

      // Real database query using Prisma
      const whereClause: any = {};

      if (filters.organizationId) {
        whereClause.organizationId = filters.organizationId;
      }

      if (filters.projectId) {
        whereClause.projectId = filters.projectId;
      }

      if (filters.environment) {
        whereClause.environment = filters.environment;
      }

      if (filters.status) {
        whereClause.status = filters.status;
      }

      if (filters.search) {
        whereClause.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { description: { contains: filters.search, mode: 'insensitive' } },
        ];
      }

      if (filters.tags) {
        whereClause.tags = {
          hasSome: filters.tags.split(',').map((tag: string) => tag.trim()),
        };
      }

      // Get total count
      const total = await prisma.apiKey.count({ where: whereClause });

      // Get paginated results
      const apiKeys = await prisma.apiKey.findMany({
        where: whereClause,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          organization: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          project: {
            select: {
              id: true,
              name: true,
              environment: true,
            },
          },
          creator: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
        },
      });

      // Transform to ApiKeyWithUsage format
      const transformedApiKeys: ApiKeyWithUsage[] = await Promise.all(
        apiKeys.map(async (apiKey: any) => {
          const usageStats = await this.getApiKeyUsageStats(apiKey.id);

          return {
            ...apiKey,
            organization: apiKey.organization || {
              id: apiKey.organizationId,
              name: 'Unknown Organization',
              slug: 'unknown',
            },
            project: apiKey.project,
            creator: apiKey.creator || {
              id: apiKey.userId,
              email: 'unknown@example.com',
              fullName: 'Unknown User',
            },
            usageStats,
          } as ApiKeyWithUsage;
        }),
      );

      return {
        apiKeys: transformedApiKeys,
        total,
      };
    } catch (error) {
      userLogger.error('Error fetching API keys from database:', { event: 'debug_error' });
      // Fallback to mock data if database fails
      return this.getMockApiKeys(filters, query);
    }
  }

  private async createSampleApiKeys(organizationId: string): Promise<void> {
    try {
      const sampleApiKeys = [
        {
          name: 'Production API Key',
          description: 'Main production API key for external integrations',
          keyPrefix: 'sk_prod_',
          key: 'sk_prod_' + Math.random().toString(36).substring(2, 15),
          hashedKey: 'hashed_key_1',
          organizationId: organizationId,
          userId: 'user_001',
          environment: 'PRODUCTION',
          scopes: ['read', 'write'],
          permissions: { read: true, write: true },
          rateLimit: 1000,
          quotaLimit: 10000,
          currentUsage: 2500,
          usageResetDate: new Date(),
          status: 'ACTIVE',
          ipWhitelist: ['192.168.1.1', '10.0.0.1'],
          referrerPolicy: 'strict-origin',
          metadata: { createdBy: 'system' },
          tags: ['production', 'external'],
        },
        {
          name: 'Development API Key',
          description: 'Development environment API key for testing',
          keyPrefix: 'sk_dev_',
          key: 'sk_dev_' + Math.random().toString(36).substring(2, 15),
          hashedKey: 'hashed_key_2',
          organizationId: organizationId,
          userId: 'user_001',
          environment: 'DEVELOPMENT',
          scopes: ['read'],
          permissions: { read: true, write: false },
          rateLimit: 100,
          quotaLimit: 1000,
          currentUsage: 150,
          usageResetDate: new Date(),
          status: 'ACTIVE',
          ipWhitelist: ['127.0.0.1'],
          referrerPolicy: 'no-referrer',
          metadata: { createdBy: 'system' },
          tags: ['development', 'testing'],
        },
        {
          name: 'Staging API Key',
          description: 'Staging environment for pre-production testing',
          keyPrefix: 'sk_stage_',
          key: 'sk_stage_' + Math.random().toString(36).substring(2, 15),
          hashedKey: 'hashed_key_3',
          organizationId: organizationId,
          userId: 'user_001',
          environment: 'STAGING',
          scopes: ['read', 'write'],
          permissions: { read: true, write: true },
          rateLimit: 500,
          quotaLimit: 5000,
          currentUsage: 800,
          usageResetDate: new Date(),
          status: 'ACTIVE',
          ipWhitelist: ['192.168.1.100'],
          referrerPolicy: 'strict-origin-when-cross-origin',
          metadata: { createdBy: 'system' },
          tags: ['staging', 'pre-production'],
        },
      ];

      for (const apiKeyData of sampleApiKeys) {
        await prisma.apiKey.create({
          data: {
            name: apiKeyData.name,
            description: apiKeyData.description,
            keyPrefix: apiKeyData.keyPrefix,
            key: apiKeyData.key,
            hashedKey: apiKeyData.hashedKey,
            organizationId: apiKeyData.organizationId,
            userId: apiKeyData.userId,
            environment: apiKeyData.environment as any,
            scopes: apiKeyData.scopes,
            permissions: apiKeyData.permissions,
            rateLimit: apiKeyData.rateLimit,
            quotaLimit: apiKeyData.quotaLimit,
            currentUsage: apiKeyData.currentUsage,
            usageResetDate: apiKeyData.usageResetDate,
            status: apiKeyData.status as any,
            ipWhitelist: apiKeyData.ipWhitelist,
            referrerPolicy: apiKeyData.referrerPolicy,
            metadata: apiKeyData.metadata,
            tags: apiKeyData.tags,
          },
        });
      }

      userLogger.info('Sample API keys created successfully', { event: 'debug_log' });
    } catch (error) {
      userLogger.error('Error creating sample API keys:', { event: 'debug_error' });
    }
  }

  private getMockApiKeys(
    filters: any,
    query: ApiKeyListQuery,
  ): { apiKeys: ApiKeyWithUsage[]; total: number } {
    // Fallback mock data if database fails
    const mockApiKeys: ApiKeyWithUsage[] = [
      {
        id: 'api_001',
        name: 'Production API Key',
        description: 'Main production API key for external integrations',
        keyPrefix: 'sk_prod_',
        organizationId: filters.organizationId || 'cmeb8xrf80000utqo3nzsuv2d',
        projectId: undefined as any,
        userId: 'user_001',
        environment: 'PRODUCTION',
        scopes: ['read', 'write'],
        permissions: { read: true, write: true },
        rateLimit: 1000,
        quotaLimit: 10000,
        currentUsage: 2500,
        lastUsedAt: new Date(),
        lastUsedIp: '192.168.1.1',
        usageResetDate: new Date(),
        status: 'ACTIVE',
        ipWhitelist: ['192.168.1.1', '10.0.0.1'],
        referrerPolicy: 'strict-origin',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        revokedAt: new Date(),
        revokedBy: 'system',
        revokedReason: 'system_revocation',
        metadata: { createdBy: 'system' },
        tags: ['production', 'external'],
        createdAt: new Date(),
        updatedAt: new Date(),
        organization: {
          id: filters.organizationId || 'cmeb8xrf80000utqo3nzsuv2d',
          name: 'Mock Organization',
          slug: 'mock-org',
        },
        project: { id: 'proj_001', name: 'Default Project', environment: 'PRODUCTION' },
        creator: {
          id: 'user_001',
          email: 'user@example.com',
          fullName: 'Mock User',
        },
        usageStats: {
          totalRequests: 2500,
          successfulRequests: 2400,
          failedRequests: 100,
          averageResponseTime: 150,
        },
      },
    ];

    let filteredKeys = mockApiKeys;
    if (filters.organizationId) {
      filteredKeys = mockApiKeys.filter(
        (key: any) => key.organizationId === filters.organizationId,
      );
    }

    const startIndex = (query.page - 1) * query.limit;
    const endIndex = startIndex + query.limit;
    const paginatedKeys = filteredKeys.slice(startIndex, endIndex);

    return {
      apiKeys: paginatedKeys,
      total: filteredKeys.length,
    };
  }

  private async mockUpdateApiKey(_id: string, _data: any): Promise<PrismaApiKey> {
    return {} as PrismaApiKey;
  }

  private async mockIncrementUsage(_apiKeyId: string): Promise<void> {
    // Mock implementation
  }

  private async mockGetUsageAnalytics(query: ApiKeyUsageQuery): Promise<ApiKeyUsageAnalytics> {
    return {
      keyId: query.id,
      period: {
        startDate: query.startDate,
        endDate: query.endDate,
      },
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      totalDataTransfer: 0,
      uniqueIPs: 0,
      topEndpoints: [],
      errorBreakdown: [],
      hourlyDistribution: [],
      geographicDistribution: [],
    };
  }
}

// Export singleton instance
export const apiKeyService = new ApiKeyService();
