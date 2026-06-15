import Redis from 'ioredis';
import { systemLogger } from '../lib/logger';

/**
 * Redis client configuration for caching and session management
 */
class RedisClient {
  private static instance: Redis | null = null;

  static getInstance(): Redis {
    if (!RedisClient.instance) {
      const redisUrl = process.env['REDIS_URL'] || 'redis://localhost:6379';
      const url = new URL(redisUrl);

      RedisClient.instance = new Redis({
        host: url.hostname,
        port: parseInt(url.port) || 6379,
        password: process.env['REDIS_PASSWORD'] || undefined,
        db: parseInt(process.env['REDIS_DB'] || '0'),
        enableReadyCheck: true,
        maxRetriesPerRequest: 3,
        lazyConnect: true,
        keepAlive: 30000,
        family: 4, // IPv4
        connectTimeout: 10000,
        commandTimeout: 5000,
      } as any);

      RedisClient.instance.on('connect', () => {
        systemLogger.info('Redis connected successfully', {
          event: 'redis_connected',
          host: url.hostname,
          port: parseInt(url.port) || 6379,
        });
      });

      RedisClient.instance.on('error', (error: Error) => {
        systemLogger.error('Redis connection error', error, {
          event: 'redis_connection_error',
          host: url.hostname,
          port: parseInt(url.port) || 6379,
        });
      });

      RedisClient.instance.on('ready', () => {
        systemLogger.info('Redis is ready for operations', {
          event: 'redis_ready',
          host: url.hostname,
          port: parseInt(url.port) || 6379,
        });
      });
    }

    return RedisClient.instance;
  }

  static async disconnect(): Promise<void> {
    try {
      if (RedisClient.instance) {
        await RedisClient.instance.disconnect();
        RedisClient.instance = null;
      }
    } catch (error) {
      systemLogger.error('Failed to disconnect Redis', error);
      throw error;
    }
  }
}

export const redis = RedisClient.getInstance();

/**
 * API Usage tracking utilities
 */
export class ApiUsageTracker {
  private redis: Redis;

  constructor() {
    this.redis = RedisClient.getInstance();
  }

  /**
   * Get usage key for a user in a specific month
   */
  private getUsageKey(userId: string, date: Date = new Date()): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    return `usage:${userId}:${year}-${month}`;
  }

  /**
   * Increment API usage for a user
   */
  async incrementUsage(userId: string): Promise<number> {
    try {
      const key = this.getUsageKey(userId);

      // Increment the counter
      const newCount = await this.redis.incr(key);

      // Set expiry to 31 days if this is a new key
      if (newCount === 1) {
        await this.redis.expire(key, 31 * 24 * 60 * 60); // 31 days in seconds
      }

      return newCount;
    } catch (error) {
      systemLogger.error('Failed to increment usage', error, { userId });
      throw error;
    }
  }

  /**
   * Get current usage for a user
   */
  async getCurrentUsage(userId: string): Promise<number> {
    try {
      const key = this.getUsageKey(userId);
      const usage = await this.redis.get(key);
      return parseInt(usage || '0');
    } catch (error) {
      systemLogger.error('Failed to get current usage', error, { userId });
      throw error;
    }
  }

  /**
   * Reset usage for a user (admin function)
   */
  async resetUsage(userId: string): Promise<void> {
    try {
      const key = this.getUsageKey(userId);
      await this.redis.del(key);
    } catch (error) {
      systemLogger.error('Failed to reset usage', error, { userId });
      throw error;
    }
  }

  /**
   * Get usage for multiple users
   */
  async getBulkUsage(userIds: string[]): Promise<Record<string, number>> {
    try {
      const keys = userIds.map(userId => this.getUsageKey(userId));
      const pipeline = this.redis.pipeline();

      keys.forEach(key => pipeline.get(key));

      const results = await pipeline.exec();
      const usageMap: Record<string, number> = {};

      userIds.forEach((userId, index) => {
        const result = results?.[index];
        if (result && Array.isArray(result)) {
          usageMap[userId] = parseInt(String(result[1] || '0'));
        } else {
          usageMap[userId] = 0;
        }
      });

      return usageMap;
    } catch (error) {
      systemLogger.error('Failed to get bulk usage', error, { userIds });
      throw error;
    }
  }
}

export const apiUsageTracker = new ApiUsageTracker();
