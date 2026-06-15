import { PrismaClient } from '@prisma/client';
import { userLogger } from '../../../lib/logger';

/**
 * Database-based API Usage Tracking Service
 * Provides enterprise-level API usage tracking with PostgreSQL storage
 * Replaces Redis dependency for better data persistence and consistency
 */
export class DatabaseApiUsageTracker {
  private readonly prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient({
      log: ['error'], // Only log errors, disable query logging
    });
  }

  /**
   * Generate usage month key in YYYY-MM format
   * @param date - Date to generate key for (defaults to current date)
   * @returns Usage month string in YYYY-MM format
   */
  private getUsageMonth(date: Date = new Date()): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    return `${year}-${month}`;
  }

  /**
   * Increment API usage count for a user
   * Uses database UPSERT for atomic operations and data consistency
   * @param userId - User ID to increment usage for
   * @returns New usage count for the current month
   */
  async incrementUsage(userId: string): Promise<number> {
    try {
      const usageMonth = this.getUsageMonth();

      // Use upsert for atomic increment operation
      const usage = await this.prisma.apiUsage.upsert({
        where: {
          userId_usageMonth: {
            userId,
            usageMonth,
          },
        },
        update: {
          count: {
            increment: 1,
          },
          lastUsedAt: new Date(),
        },
        create: {
          userId,
          usageMonth,
          count: 1,
          lastUsedAt: new Date(),
        },
      });

      return usage.count;
    } catch (error) {
      userLogger.error('Error incrementing API usage:', { event: 'debug_error' });
      throw new Error('Failed to track API usage');
    }
  }

  /**
   * Get current month's API usage for a user
   * @param userId - User ID to get usage for
   * @param date - Optional date to get usage for specific month
   * @returns Current usage count
   */
  async getCurrentUsage(userId: string, date?: Date): Promise<number> {
    try {
      const usageMonth = this.getUsageMonth(date);

      const usage = await this.prisma.apiUsage.findUnique({
        where: {
          userId_usageMonth: {
            userId,
            usageMonth,
          },
        },
      });

      return usage?.count || 0;
    } catch (error) {
      userLogger.error('Error getting current API usage:', { event: 'debug_error' });
      return 0;
    }
  }

  /**
   * Get usage statistics for a user across multiple months
   * @param userId - User ID to get usage history for
   * @param monthsBack - Number of months back to retrieve (default: 12)
   * @returns Array of usage records
   */
  async getUsageHistory(
    userId: string,
    monthsBack: number = 12,
  ): Promise<Array<{ month: string; count: number; lastUsedAt: Date }>> {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - monthsBack);

      const startMonth = this.getUsageMonth(startDate);
      const endMonth = this.getUsageMonth(endDate);

      const usage = await this.prisma.apiUsage.findMany({
        where: {
          userId,
          usageMonth: {
            gte: startMonth,
            lte: endMonth,
          },
        },
        orderBy: {
          usageMonth: 'desc',
        },
      });

      return usage.map((u: any) => ({
        month: u.usageMonth,
        count: u.count,
        lastUsedAt: u.lastUsedAt,
      }));
    } catch (error) {
      userLogger.error('Error getting usage history:', { event: 'debug_error' });
      return [];
    }
  }

  /**
   * Reset usage for a user in the current month
   * Administrative function for usage management
   * @param userId - User ID to reset usage for
   */
  async resetCurrentUsage(userId: string): Promise<void> {
    try {
      const usageMonth = this.getUsageMonth();

      await this.prisma.apiUsage.deleteMany({
        where: {
          userId,
          usageMonth,
        },
      });
    } catch (error) {
      userLogger.error('Error resetting API usage:', { event: 'debug_error' });
      throw new Error('Failed to reset API usage');
    }
  }

  /**
   * Get bulk usage data for multiple users (for analytics/admin)
   * @param userIds - Array of user IDs to get usage for
   * @param date - Optional date to get usage for specific month
   * @returns Record of userId to usage count
   */
  async getBulkUsage(userIds: string[], date?: Date): Promise<Record<string, number>> {
    try {
      const usageMonth = this.getUsageMonth(date);

      const usageRecords = await this.prisma.apiUsage.findMany({
        where: {
          userId: {
            in: userIds,
          },
          usageMonth,
        },
      });

      // Create a map with all requested users initialized to 0
      const usageMap: Record<string, number> = {};
      userIds.forEach(userId => {
        usageMap[userId] = 0;
      });

      // Update with actual usage data
      usageRecords.forEach((record: any) => {
        usageMap[record.userId] = record.count;
      });

      return usageMap;
    } catch (error) {
      userLogger.error('Error getting bulk API usage:', { event: 'debug_error' });
      return userIds.reduce(
        (acc, userId) => {
          acc[userId] = 0;
          return acc;
        },
        {} as Record<string, number>,
      );
    }
  }

  /**
   * Get usage analytics for admin dashboard
   * @param limit - Number of top users to return
   * @returns Top API users for current month with usage statistics
   */
  async getTopUsers(limit: number = 10): Promise<
    Array<{
      userId: string;
      count: number;
      lastUsedAt: Date;
      user?: {
        email?: string;
        fullName?: string;
      };
    }>
  > {
    try {
      const usageMonth = this.getUsageMonth();

      const topUsage = await this.prisma.apiUsage.findMany({
        where: {
          usageMonth,
        },
        include: {
          user: {
            select: {
              email: true,
              fullName: true,
            },
          },
        },
        orderBy: {
          count: 'desc',
        },
        take: limit,
      });

      return topUsage.map((record: any) => ({
        userId: record.userId,
        count: record.count,
        lastUsedAt: record.lastUsedAt,
        user: record.user,
      }));
    } catch (error) {
      userLogger.error('Error getting top API users:', { event: 'debug_error' });
      return [];
    }
  }

  /**
   * Clean up old usage records (for data retention)
   * @param monthsToKeep - Number of months of data to retain
   */
  async cleanupOldUsage(monthsToKeep: number = 24): Promise<void> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setMonth(cutoffDate.getMonth() - monthsToKeep);
      const cutoffMonth = this.getUsageMonth(cutoffDate);

      await this.prisma.apiUsage.deleteMany({
        where: {
          usageMonth: {
            lt: cutoffMonth,
          },
        },
      });

      userLogger.info('Cleaned up ${deletedCount.count} old usage records', { event: 'debug_log' });
    } catch (error) {
      userLogger.error('Error cleaning up old usage records:', { event: 'debug_error' });
      throw new Error('Failed to clean up old usage records');
    }
  }

  /**
   * Get current month's total API calls across all users
   * @returns Total API calls for current month
   */
  async getTotalMonthlyUsage(): Promise<number> {
    try {
      const usageMonth = this.getUsageMonth();

      const result = await this.prisma.apiUsage.aggregate({
        where: {
          usageMonth,
        },
        _sum: {
          count: true,
        },
      });

      return result._sum.count || 0;
    } catch (error) {
      userLogger.error('Error getting total monthly usage:', { event: 'debug_error' });
      return 0;
    }
  }

  /**
   * Health check for the database connection
   * @returns Boolean indicating if database is accessible
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      userLogger.error('Database health check failed:', { event: 'debug_error' });
      return false;
    }
  }

  /**
   * Disconnect from database (for cleanup)
   */
  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }
}

// Export singleton instance
export const apiUsageTracker = new DatabaseApiUsageTracker();
