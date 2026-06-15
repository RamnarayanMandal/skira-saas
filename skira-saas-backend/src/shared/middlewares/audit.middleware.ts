import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../lib/prisma';
import { systemLogger } from '../../lib/logger';

// Extend Request to include audit context
declare global {
  namespace Express {
    interface Request {
      auditContext?: {
        userId?: string;
        organizationId?: string;
        teamId?: string;
        ipAddress?: string;
        userAgent?: string;
      };
    }
  }
}

/**
 * Audit middleware that sets audit context for Prisma operations
 */
export const auditMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  try {
    // Extract user information from request
    const userId = (req as any).user?.userId;
    const organizationId = (req as any).user?.organizationId;
    const teamId = (req as any).user?.teamId;
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.get('User-Agent');

    // Set audit context
    const auditContext = {
      ...(userId && { userId }),
      ...(organizationId && { organizationId }),
      ...(teamId && { teamId }),
      ...(ipAddress && { ipAddress }),
      ...(userAgent && { userAgent }),
    };

    // Set context on request for other middlewares/services
    req.auditContext = auditContext;

    // Set context on Prisma client for automatic audit logging
    if (userId) {
      prisma.setAuditContext(auditContext);
    }

    systemLogger.debug('Audit context set', {
      userId,
      organizationId,
      ipAddress: ipAddress?.substring(0, 100), // Truncate for logging
      userAgent: userAgent?.substring(0, 100), // Truncate for logging
      path: req.path,
      method: req.method,
      metadata: {
        teamId,
      },
    });

    next();
  } catch (error) {
    systemLogger.error('Failed to set audit context', error);
    next(); // Continue even if audit context fails
  }
};

/**
 * Audit context cleanup middleware (should be used after response)
 */
export const auditCleanupMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  // Clean up audit context after response
  res.on('finish', () => {
    try {
      prisma.clearAuditContext();
      delete req.auditContext;
    } catch (error) {
      systemLogger.error('Failed to cleanup audit context', error);
    }
  });

  next();
};

/**
 * Manual audit logging helper
 */
export const logAuditEvent = async (
  req: Request,
  action: string,
  resource: string,
  resourceId: string,
  payload?: object,
  severity: 'LOW' | 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'INFO',
): Promise<void> => {
  try {
    const auditContext = req.auditContext;

    if (!auditContext?.userId) {
      systemLogger.warn('No audit context available for manual audit logging', {
        resource,
        resourceId,
        action,
      });
      return;
    }

    const { auditService } = await import('../../domains/security/services/audit.service');

    await auditService.log({
      action,
      resource,
      resourceId,
      userId: auditContext.userId,
      organizationId: auditContext.organizationId || null,
      teamId: auditContext.teamId || null,
      ipAddress: auditContext.ipAddress || null,
      userAgent: auditContext.userAgent || null,
      payload: payload || {},
      severity,
    });

    systemLogger.debug('Manual audit event logged', {
      userId: auditContext.userId,
      resource,
      resourceId,
      action,
    });
  } catch (error) {
    systemLogger.error('Failed to log manual audit event', error, {
      resource,
      resourceId,
      action,
    });
  }
};

/**
 * Audit logging for field-level changes
 */
export const logAuditChanges = async (
  req: Request,
  action: string,
  resource: string,
  resourceId: string,
  changes: Array<{
    fieldName: string;
    oldValue?: any;
    newValue?: any;
    changeType: 'INSERT' | 'UPDATE' | 'DELETE' | 'SOFT_DELETE';
  }>,
  payload?: object,
  severity: 'LOW' | 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'INFO',
): Promise<void> => {
  try {
    const auditContext = req.auditContext;

    if (!auditContext?.userId) {
      systemLogger.warn('No audit context available for field-level audit logging', {
        action,
        resource,
        resourceId,
        changesCount: changes.length,
      });
      return;
    }

    const { auditService } = await import('../../domains/security/services/audit.service');

    await auditService.logWithChanges(
      {
        action,
        resource,
        resourceId,
        userId: auditContext.userId,
        organizationId: auditContext.organizationId || null,
        teamId: auditContext.teamId || null,
        ipAddress: auditContext.ipAddress || null,
        userAgent: auditContext.userAgent || null,
        payload: payload || {},
        severity,
      },
      changes,
    );

    systemLogger.debug('Field-level audit changes logged', {
      userId: auditContext.userId,
      resource,
      resourceId,
      action,
      changesCount: changes.length,
    });
  } catch (error) {
    systemLogger.error('Failed to log field-level audit changes', error, {
      resource,
      resourceId,
      action,
      changesCount: changes.length,
    });
  }
};

/**
 * Get audit context from request
 */
export const getAuditContext = (req: Request) => {
  return req.auditContext;
};

/**
 * Check if audit context is available
 */
export const hasAuditContext = (req: Request): boolean => {
  return !!req.auditContext?.userId;
};
