import { Request, Response } from 'express';
import { auditService } from '../services/audit.service';
import { successResponse, errorResponse } from '../../../shared/utils/response.utils';
import { systemLogger } from '../../../lib/logger';
import { prisma } from '../../../lib/prisma';

// Get audit logs with enhanced filtering and pagination
export const getAuditLogs = async (req: Request, res: Response) => {
  try {
    const {
      userId,
      organizationId,
      action,
      resource,
      startDate,
      endDate,
      severity,
      page = '1',
      limit = '20',
    } = req.query;

    // Build filters object with proper type handling
    const filters = {
      ...(userId && { userId: String(userId) }),
      ...(organizationId && { organizationId: String(organizationId) }),
      ...(action && { action: String(action) }),
      ...(resource && { resource: String(resource) }),
      ...(startDate && { startDate: new Date(String(startDate)) }),
      ...(endDate && { endDate: new Date(String(endDate)) }),
      ...(severity && { severity: String(severity) }),
      page: parseInt(String(page), 10),
      limit: parseInt(String(limit), 10),
    };

    const result = await auditService.getAuditLogs(filters);
    return res.status(200).json(successResponse('Audit logs retrieved successfully', result));
  } catch (error) {
    systemLogger.error('Failed to get audit logs', error);
    return res.status(500).json(errorResponse('Failed to get audit logs'));
  }
};

// Get audit statistics
export const getAuditStats = async (req: Request, res: Response) => {
  try {
    const { userId, organizationId, startDate, endDate } = req.query;
    const filters = {
      ...(userId && { userId: userId as string }),
      ...(organizationId && { organizationId: organizationId as string }),
      ...(startDate && { startDate: new Date(String(startDate)) }),
      ...(endDate && { endDate: new Date(String(endDate)) }),
    };
    const stats = await auditService.getAuditStats(filters);
    return res.status(200).json(successResponse('Audit statistics retrieved successfully', stats));
  } catch (error) {
    systemLogger.error('Failed to get audit statistics', error);
    return res.status(500).json(errorResponse('Failed to get audit statistics'));
  }
};

// Export audit logs to CSV
export const exportAuditLogs = async (req: Request, res: Response) => {
  try {
    const { userId, organizationId, action, resource, startDate, endDate, severity } = req.query;
    const filters = {
      ...(userId && { userId: String(userId) }),
      ...(organizationId && { organizationId: String(organizationId) }),
      ...(action && { action: String(action) }),
      ...(resource && { resource: String(resource) }),
      ...(startDate && { startDate: new Date(String(startDate)) }),
      ...(endDate && { endDate: new Date(String(endDate)) }),
      ...(severity && { severity: String(severity) }),
    };
    const csvContent = await auditService.exportAuditLogsCSV(filters);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=audit-logs.csv');
    return res.send(csvContent);
  } catch (error) {
    systemLogger.error('Failed to export audit logs', error);
    return res.status(500).json(errorResponse('Failed to export audit logs'));
  }
};

// Get table history for a specific record
export const getTableHistory = async (req: Request, res: Response) => {
  try {
    const { tableName, recordId } = req.params;
    if (!tableName || !recordId) {
      return res.status(400).json(errorResponse('Table name and record ID are required'));
    }
    const history = await auditService.getTableHistory(tableName, recordId);
    return res.status(200).json(successResponse('Table history retrieved successfully', history));
  } catch (error) {
    systemLogger.error('Failed to get table history', error);
    return res.status(500).json(errorResponse('Failed to get table history'));
  }
};

// Get audit configurations
export const getAuditConfig = async (_req: Request, res: Response) => {
  try {
    const configs = await prisma.auditConfig.findMany({
      orderBy: {
        tableName: 'asc',
      },
    });
    return res
      .status(200)
      .json(successResponse('Audit configurations retrieved successfully', configs));
  } catch (error) {
    systemLogger.error('Failed to get audit configurations', error);
    return res.status(500).json(errorResponse('Failed to get audit configurations'));
  }
};

// Update audit configuration for a table
export const updateAuditConfig = async (req: Request, res: Response) => {
  try {
    const { tableName } = req.params;
    const { isEnabled, trackFields, excludeFields, retentionDays } = req.body;
    if (!tableName) {
      return res.status(400).json(errorResponse('Table name is required'));
    }

    const config = await prisma.auditConfig.upsert({
      where: { tableName },
      update: {
        isEnabled,
        trackFields,
        excludeFields,
        retentionDays,
        updatedAt: new Date(),
      },
      create: {
        tableName,
        isEnabled: isEnabled !== undefined ? isEnabled : true,
        trackFields: trackFields || [],
        excludeFields: excludeFields || [],
        retentionDays: retentionDays || 2555,
      },
    });
    return res
      .status(200)
      .json(successResponse('Audit configuration updated successfully', config));
  } catch (error) {
    systemLogger.error('Failed to update audit configuration', error);
    return res.status(500).json(errorResponse('Failed to update audit configuration'));
  }
};

// Clean up old audit data
export const cleanupAuditData = async (_req: Request, res: Response) => {
  try {
    const result = await auditService.cleanupOldAuditData();
    return res
      .status(200)
      .json(successResponse('Audit data cleanup completed successfully', result));
  } catch (error) {
    systemLogger.error('Failed to cleanup audit data', error);
    return res.status(500).json(errorResponse('Failed to cleanup audit data'));
  }
};

// Get audit logs by resource
export const getAuditLogsByResource = async (req: Request, res: Response) => {
  try {
    const { resource, resourceId } = req.params;
    const { page = '1', limit = '20' } = req.query;
    if (!resource || !resourceId) {
      return res.status(400).json(errorResponse('Resource and resource ID are required'));
    }
    const filters = {
      resource,
      resourceId,
      page: parseInt(String(page), 10),
      limit: parseInt(String(limit), 10),
    };
    const result = await auditService.getAuditLogs(filters);
    return res
      .status(200)
      .json(successResponse('Resource audit logs retrieved successfully', result));
  } catch (error) {
    systemLogger.error('Failed to get resource audit logs', error);
    return res.status(500).json(errorResponse('Failed to get resource audit logs'));
  }
};

// Get audit logs by user
export const getAuditLogsByUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { page = '1', limit = '20' } = req.query;
    if (!userId) {
      return res.status(400).json(errorResponse('User ID is required'));
    }
    const filters = {
      userId,
      page: parseInt(String(page), 10),
      limit: parseInt(String(limit), 10),
    };
    const result = await auditService.getAuditLogs(filters);
    return res.status(200).json(successResponse('User audit logs retrieved successfully', result));
  } catch (error) {
    systemLogger.error('Failed to get user audit logs', error);
    return res.status(500).json(errorResponse('Failed to get user audit logs'));
  }
};

// Get audit logs by organization
export const getAuditLogsByOrganization = async (req: Request, res: Response) => {
  try {
    const { organizationId } = req.params;
    const { page = '1', limit = '20' } = req.query;
    if (!organizationId) {
      return res.status(400).json(errorResponse('Organization ID is required'));
    }
    const filters = {
      organizationId,
      page: parseInt(String(page), 10),
      limit: parseInt(String(limit), 10),
    };
    const result = await auditService.getAuditLogs(filters);
    return res
      .status(200)
      .json(successResponse('Organization audit logs retrieved successfully', result));
  } catch (error) {
    systemLogger.error('Failed to get organization audit logs', error);
    return res.status(500).json(errorResponse('Failed to get organization audit logs'));
  }
};

// Handle frontend log entry
export const logAuditEntry = async (req: Request, res: Response) => {
  try {
    const { timestamp, action, details, userAgent, url, ip } = req.body;
    // Call to your audit service 'logAction' method, ensure it exists
    await auditService.log({
      action: action || 'user_action',
      resource: 'frontend',
      resourceId: 'frontend_log',
      userId: (req as any).user?.userId,
      ipAddress: ip || req.ip,
      userAgent: userAgent || req.get('User-Agent'),
      payload: {
        timestamp,
        details,
        url,
        source: 'frontend',
      },
    });
    return res.status(200).json(successResponse('Audit log entry recorded'));
  } catch (error) {
    systemLogger.error('Failed to log audit entry', error);
    return res.status(500).json(errorResponse('Failed to record audit log entry'));
  }
};
