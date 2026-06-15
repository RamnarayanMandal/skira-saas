import { prisma } from '../../../lib/prisma';
import { systemLogger } from '../../../lib/logger';

interface AuditLogData {
  action: string;
  resource: string;
  resourceId: string;
  userId: string;
  organizationId?: string | null;
  teamId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  payload?: object;
  severity?: 'LOW' | 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  metadata?: object;
}

interface AuditChangeData {
  fieldName: string;
  oldValue?: any;
  newValue?: any;
  changeType: 'INSERT' | 'UPDATE' | 'DELETE' | 'SOFT_DELETE';
}

interface TableHistoryData {
  tableName: string;
  recordId: string;
  action: string;
  data: object;
  changedBy: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: object;
}

class AuditService {
  private logger = systemLogger;

  /**
   * Log an audit event
   */
  async log(data: AuditLogData): Promise<void> {
    try {
      const auditLog = await prisma.auditLog.create({
        data: {
          action: data.action,
          resource: data.resource,
          resourceId: data.resourceId,
          userId: data.userId,
          organizationId: data.organizationId || null,
          teamId: data.teamId || null,
          ipAddress: data.ipAddress || null,
          userAgent: data.userAgent || null,
          payload: data.payload || {},
          severity: data.severity || 'INFO',
          metadata: data.metadata || {},
        },
      });

      this.logger.debug('Audit log created', {
        userId: data.userId,
        resource: data.resource,
        resourceId: data.resourceId,
        action: data.action,
        metadata: {
          auditLogId: auditLog.id,
        },
      });
    } catch (error) {
      this.logger.error('Failed to create audit log', error, {
        userId: data.userId,
        resource: data.resource,
        resourceId: data.resourceId,
        action: data.action,
      });
    }
  }

  /**
   * Log an audit event with field-level changes
   */
  async logWithChanges(auditData: AuditLogData, changes: AuditChangeData[]): Promise<void> {
    try {
      const auditLog = await prisma.auditLog.create({
        data: {
          action: auditData.action,
          resource: auditData.resource,
          resourceId: auditData.resourceId,
          userId: auditData.userId,
          organizationId: auditData.organizationId || null,
          teamId: auditData.teamId || null,
          ipAddress: auditData.ipAddress || null,
          userAgent: auditData.userAgent || null,
          payload: auditData.payload || {},
          severity: auditData.severity || 'INFO',
          metadata: auditData.metadata || {},
        },
      });

      // Create audit changes
      if (changes.length > 0) {
        await prisma.auditChange.createMany({
          data: changes.map(change => ({
            auditLogId: auditLog.id,
            fieldName: change.fieldName,
            oldValue: change.oldValue,
            newValue: change.newValue,
            changeType: change.changeType,
          })),
        });
      }

      this.logger.debug('Audit log with changes created', {
        userId: auditData.userId,
        resource: auditData.resource,
        resourceId: auditData.resourceId,
        action: auditData.action,
        changesCount: changes.length,
        metadata: {
          auditLogId: auditLog.id,
        },
      });
    } catch (error) {
      this.logger.error('Failed to create audit log with changes', error, {
        action: auditData.action,
        resource: auditData.resource,
        resourceId: auditData.resourceId,
        userId: auditData.userId,
        changesCount: changes.length,
      });
    }
  }

  /**
   * Log table history for versioning
   */
  async logTableHistory(data: TableHistoryData): Promise<void> {
    try {
      // Get the next version number
      const lastVersion = await prisma.tableHistory.findFirst({
        where: {
          tableName: data.tableName,
          recordId: data.recordId,
        },
        orderBy: {
          version: 'desc',
        },
      });

      const nextVersion = (lastVersion?.version || 0) + 1;

      const tableHistory = await prisma.tableHistory.create({
        data: {
          tableName: data.tableName,
          recordId: data.recordId,
          version: nextVersion,
          action: data.action,
          data: data.data,
          changedBy: data.changedBy,
          ipAddress: data.ipAddress || null,
          userAgent: data.userAgent || null,
          metadata: data.metadata || {},
        },
      });

      this.logger.debug('Table history logged', {
        recordId: data.recordId,
        tableName: data.tableName,
        action: data.action,
        version: nextVersion,
        changedBy: data.changedBy,
        metadata: {
          tableHistoryId: tableHistory.id,
        },
      });
    } catch (error) {
      this.logger.error('Failed to log table history', error, {
        tableName: data.tableName,
        recordId: data.recordId,
        action: data.action,
        changedBy: data.changedBy,
      });
    }
  }

  /**
   * Log Prisma operation automatically
   */
  async logPrismaOperation(
    operation: 'create' | 'update' | 'delete' | 'upsert',
    model: string,
    data: any,
    userId: string,
    context?: {
      organizationId?: string;
      teamId?: string;
      ipAddress?: string;
      userAgent?: string;
    },
  ): Promise<void> {
    const resourceId = data?.id || 'unknown';
    try {
      const action = `${model}.${operation}`;

      await this.log({
        action,
        resource: model,
        resourceId,
        userId,
        organizationId: context?.organizationId || null,
        teamId: context?.teamId || null,
        ipAddress: context?.ipAddress || null,
        userAgent: context?.userAgent || null,
        payload: { operation, data },
        severity: 'INFO',
      });

      // Also log table history for versioning
      await this.logTableHistory({
        tableName: model,
        recordId: resourceId,
        action: operation.toUpperCase(),
        data: data,
        changedBy: userId,
        ipAddress: context?.ipAddress || null,
        userAgent: context?.userAgent || null,
      });

      this.logger.debug('Prisma operation audited', {
        userId,
        resourceId,
        action: operation,
        metadata: {
          model,
        },
      });
    } catch (error) {
      this.logger.error('Failed to audit Prisma operation', error, {
        userId,
        resourceId: resourceId || 'unknown',
        action: operation,
        metadata: {
          model,
        },
      });
    }
  }

  /**
   * Get audit logs with filtering and pagination
   */
  async getAuditLogs(filters: {
    userId?: string;
    organizationId?: string;
    action?: string;
    resource?: string;
    startDate?: Date;
    endDate?: Date;
    severity?: string;
    page?: number;
    limit?: number;
  }) {
    const {
      userId,
      organizationId,
      action,
      resource,
      startDate,
      endDate,
      severity,
      page = 1,
      limit = 20,
    } = filters;

    const where: any = {};

    if (userId) {
      where.userId = userId;
    }
    if (organizationId) {
      where.organizationId = organizationId;
    }
    if (action) {
      where.action = action;
    }
    if (resource) {
      where.resource = resource;
    }
    if (severity) {
      where.severity = severity;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = startDate;
      }
      if (endDate) {
        where.createdAt.lte = endDate;
      }
    }

    const skip = (page - 1) * limit;

    const [auditLogs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
          organization: {
            select: {
              id: true,
              name: true,
            },
          },
          changes: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      auditLogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get audit statistics
   */
  async getAuditStats(filters: {
    userId?: string;
    organizationId?: string;
    startDate?: Date;
    endDate?: Date;
  }) {
    const { userId, organizationId, startDate, endDate } = filters;

    const where: any = {};

    if (userId) {
      where.userId = userId;
    }
    if (organizationId) {
      where.organizationId = organizationId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = startDate;
      }
      if (endDate) {
        where.createdAt.lte = endDate;
      }
    }

    const [totalLogs, totalUsers, totalOrganizations, actionStats, resourceStats, severityStats] =
      await Promise.all([
        prisma.auditLog.count({ where }),
        prisma.auditLog.groupBy({
          by: ['userId'],
          where,
          _count: true,
        }),
        prisma.auditLog.groupBy({
          by: ['organizationId'],
          where,
          _count: true,
        }),
        prisma.auditLog.groupBy({
          by: ['action'],
          where,
          _count: true,
        }),
        prisma.auditLog.groupBy({
          by: ['resource'],
          where,
          _count: true,
        }),
        prisma.auditLog.groupBy({
          by: ['severity'],
          where,
          _count: true,
        }),
      ]);

    return {
      totalLogs,
      uniqueUsers: totalUsers.length,
      uniqueOrganizations: totalOrganizations.length,
      actionStats: actionStats.map(stat => ({
        action: stat.action,
        count: stat._count,
      })),
      resourceStats: resourceStats.map(stat => ({
        resource: stat.resource,
        count: stat._count,
      })),
      severityStats: severityStats.map(stat => ({
        severity: stat.severity,
        count: stat._count,
      })),
    };
  }

  /**
   * Get table history for a specific record
   */
  async getTableHistory(tableName: string, recordId: string) {
    const history = await prisma.tableHistory.findMany({
      where: {
        tableName,
        recordId,
      },
      orderBy: {
        version: 'desc',
      },
    });

    return history;
  }

  /**
   * Clean up old audit data based on retention policies
   */
  async cleanupOldAuditData(): Promise<{
    deletedAuditLogs: number;
    deletedTableHistory: number;
    deletedAuditChanges: number;
  }> {
    try {
      // Get audit configurations
      const auditConfigs = await prisma.auditConfig.findMany();

      let totalDeletedAuditLogs = 0;
      let totalDeletedTableHistory = 0;
      let totalDeletedAuditChanges = 0;

      for (const config of auditConfigs) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - config.retentionDays);

        // Delete old audit logs
        const deletedAuditLogs = await prisma.auditLog.deleteMany({
          where: {
            resource: config.tableName,
            createdAt: {
              lt: cutoffDate,
            },
          },
        });

        // Delete old table history
        const deletedTableHistory = await prisma.tableHistory.deleteMany({
          where: {
            tableName: config.tableName,
            changedAt: {
              lt: cutoffDate,
            },
          },
        });

        // Delete old audit changes (cascaded with audit logs)
        const deletedAuditChanges = await prisma.auditChange.deleteMany({
          where: {
            auditLog: {
              resource: config.tableName,
              createdAt: {
                lt: cutoffDate,
              },
            },
          },
        });

        totalDeletedAuditLogs += deletedAuditLogs.count;
        totalDeletedTableHistory += deletedTableHistory.count;
        totalDeletedAuditChanges += deletedAuditChanges.count;
      }

      this.logger.info('Audit data cleanup completed', {
        metadata: {
          deletedAuditLogs: totalDeletedAuditLogs,
          deletedTableHistory: totalDeletedTableHistory,
          deletedAuditChanges: totalDeletedAuditChanges,
        },
      });

      return {
        deletedAuditLogs: totalDeletedAuditLogs,
        deletedTableHistory: totalDeletedTableHistory,
        deletedAuditChanges: totalDeletedAuditChanges,
      };
    } catch (error) {
      this.logger.error('Failed to cleanup old audit data', error);
      throw error;
    }
  }

  /**
   * Export audit logs to CSV
   */
  async exportAuditLogsCSV(filters: {
    userId?: string;
    organizationId?: string;
    action?: string;
    resource?: string;
    startDate?: Date;
    endDate?: Date;
    severity?: string;
  }): Promise<string> {
    const { auditLogs } = await this.getAuditLogs({
      ...filters,
      page: 1,
      limit: 10000, // Large limit for export
    });

    const headers = [
      'ID',
      'Action',
      'Resource',
      'Resource ID',
      'User ID',
      'Organization ID',
      'IP Address',
      'User Agent',
      'Severity',
      'Created At',
    ];

    const rows = auditLogs.map(log => [
      log.id,
      log.action,
      log.resource,
      log.resourceId,
      log.userId,
      log.organizationId || '',
      log.ipAddress || '',
      log.userAgent || '',
      log.severity,
      log.createdAt.toISOString(),
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    return csvContent;
  }
}

export const auditService = new AuditService();
