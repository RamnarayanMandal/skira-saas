import { PrismaClient } from '@prisma/client';
import { auditService } from '../domains/security/services/audit.service';

// Extend PrismaClient to include audit context
class AuditablePrismaClient extends PrismaClient {
  private auditContext: {
    userId?: string;
    organizationId?: string;
    teamId?: string;
    ipAddress?: string;
    userAgent?: string;
  } | null = null;

  constructor() {
    super({
      log: ['error'], // Only log errors, disable query logging
    });
  }

  /**
   * Set audit context for the current operation
   */
  setAuditContext(
    context: {
      userId?: string;
      organizationId?: string;
      teamId?: string;
      ipAddress?: string;
      userAgent?: string;
    } | null,
  ) {
    this.auditContext = context;
  }

  /**
   * Clear audit context
   */
  clearAuditContext() {
    this.auditContext = null;
  }

  /**
   * Get current audit context
   */
  getAuditContext() {
    return this.auditContext;
  }

  /**
   * Log audit event manually
   */
  async logAuditEvent(
    action: string,
    resource: string,
    resourceId: string,
    payload?: object,
    severity: 'LOW' | 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'INFO',
  ) {
    if (!this.auditContext?.userId) {
      console.warn('No audit context available for audit logging');
      return;
    }

    try {
      await auditService.log({
        action,
        resource,
        resourceId,
        userId: this.auditContext.userId,
        organizationId: this.auditContext.organizationId || null,
        teamId: this.auditContext.teamId || null,
        ipAddress: this.auditContext.ipAddress || null,
        userAgent: this.auditContext.userAgent || null,
        payload: payload || {},
        severity,
      });
    } catch (error) {
      console.error('Failed to log audit event:', error);
    }
  }

  /**
   * Log Prisma operation with audit context
   */
  async logPrismaOperation(
    operation: 'create' | 'update' | 'delete' | 'upsert',
    model: string,
    data: any,
  ) {
    if (!this.auditContext?.userId) {
      return; // No audit context, skip logging
    }

    try {
      await auditService.logPrismaOperation(operation, model, data, this.auditContext.userId, {
        ...(this.auditContext.organizationId && {
          organizationId: this.auditContext.organizationId,
        }),
        ...(this.auditContext.teamId && { teamId: this.auditContext.teamId }),
        ...(this.auditContext.ipAddress && { ipAddress: this.auditContext.ipAddress }),
        ...(this.auditContext.userAgent && { userAgent: this.auditContext.userAgent }),
      });
    } catch (error) {
      console.error('Failed to audit Prisma operation:', error);
    }
  }
}

// Create and export the auditable Prisma client
export const prisma = new AuditablePrismaClient();

// Export the class for testing purposes
export { AuditablePrismaClient };
