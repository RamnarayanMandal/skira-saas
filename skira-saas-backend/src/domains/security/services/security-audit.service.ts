import { systemLogger } from '../../../lib/logger';

export type SecuritySeverity = 'low' | 'medium' | 'high' | 'critical';
export type SecurityEventType =
  | 'failed_login'
  | 'suspicious_request'
  | 'rate_limit_exceeded'
  | 'invalid_token'
  | 'otp_bruteforce'
  | 'ip_blocked';
export type TimeRange = '24h' | '7d' | '30d';

export interface SecurityEvent {
  id?: string;
  type: SecurityEventType;
  userId?: string;
  ip: string;
  userAgent?: string;
  metadata?: Record<string, any>;
  severity: SecuritySeverity;
  createdAt?: Date;
}

export interface SecurityAnalytics {
  totalEvents: number;
  eventsByType: Record<string, number>;
  topRiskyIPs: Array<{ ip: string; count: number }>;
  recentEvents: SecurityEvent[];
  threatLevel: SecuritySeverity;
}

class SecurityAuditService {
  public readonly MAX_FAILED_ATTEMPTS = 5;
  public readonly LOCKOUT_DURATION = 30 * 60 * 1000; // 30 minutes
  public readonly suspiciousIPs = new Map<string, { attempts: number; lastAttempt: number }>();

  /**
   * Log security event
   */
  async logSecurityEvent(event: SecurityEvent): Promise<void> {
    try {
      // In production, save to dedicated security database or service
      systemLogger.warn(`[SECURITY EVENT] ${event.type}`, {
        ip: event.ip,
        userId: event.userId,
        severity: event.severity,
        metadata: event.metadata,
      });

      // Track suspicious IPs
      this.trackSuspiciousIP(event.ip, event.type);

      // Send alerts for high/critical severity events
      if (event.severity === 'high' || event.severity === 'critical') {
        await this.sendSecurityAlert(event);
      }

      // Store in audit log (you could save to database here)
      await this.storeAuditLog(event);
    } catch (error) {
      systemLogger.error('Failed to log security event', { error });
    }
  }

  /**
   * Check if IP is blocked due to suspicious activity
   */
  isIPBlocked(ip: string): boolean {
    const tracker = this.suspiciousIPs.get(ip);
    if (!tracker) {
      return false;
    }

    const now = Date.now();
    const timeSinceLastAttempt = now - tracker.lastAttempt;

    // Reset if lockout period has passed
    if (timeSinceLastAttempt > this.LOCKOUT_DURATION) {
      this.suspiciousIPs.delete(ip);
      return false;
    }

    return tracker.attempts >= this.MAX_FAILED_ATTEMPTS;
  }

  /**
   * Track suspicious IP activity
   */
  public trackSuspiciousIP(ip: string, eventType: string): void {
    const now = Date.now();
    const tracker = this.suspiciousIPs.get(ip) || { attempts: 0, lastAttempt: 0 };

    // Reset counter if more than 1 hour has passed
    if (now - tracker.lastAttempt > 60 * 60 * 1000) {
      tracker.attempts = 0;
    }

    // Increment attempts for certain event types
    const suspiciousEventTypes = [
      'failed_login',
      'otp_bruteforce',
      'invalid_token',
      'suspicious_request',
    ];
    if (suspiciousEventTypes.includes(eventType)) {
      tracker.attempts++;
      tracker.lastAttempt = now;
      this.suspiciousIPs.set(ip, tracker);
    }
  }

  /**
   * Get security analytics
   */
  async getSecurityAnalytics(_timeRange: TimeRange = '24h'): Promise<SecurityAnalytics> {
    try {
      // In production, query from your security events database
      const mockEvents: SecurityEvent[] = [
        {
          type: 'failed_login',
          ip: '192.168.1.100',
          severity: 'medium',
          createdAt: new Date(),
        },
      ];

      const eventsByType = mockEvents.reduce(
        (acc, event) => {
          acc[event.type] = (acc[event.type] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

      const ipCounts = mockEvents.reduce(
        (acc, event) => {
          acc[event.ip] = (acc[event.ip] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

      const topRiskyIPs = Object.entries(ipCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([ip, count]) => ({ ip, count }));

      const threatLevel = this.calculateThreatLevel(mockEvents);

      return {
        totalEvents: mockEvents.length,
        eventsByType,
        topRiskyIPs,
        recentEvents: mockEvents.slice(0, 20),
        threatLevel,
      };
    } catch (error) {
      systemLogger.error('Failed to get security analytics', { error });
      throw new Error('Failed to retrieve security analytics');
    }
  }

  /**
   * Calculate overall threat level
   */
  public calculateThreatLevel(events: SecurityEvent[]): SecuritySeverity {
    const criticalEvents = events.filter(e => e.severity === 'critical').length;
    const highEvents = events.filter(e => e.severity === 'high').length;
    const mediumEvents = events.filter(e => e.severity === 'medium').length;

    if (criticalEvents > 0) {
      return 'critical';
    }
    if (highEvents > 5) {
      return 'high';
    }
    if (mediumEvents > 20) {
      return 'medium';
    }
    return 'low';
  }

  /**
   * Send security alert
   */
  public async sendSecurityAlert(event: SecurityEvent): Promise<void> {
    try {
      // In production, integrate with your alerting system (email, Slack, PagerDuty, etc.)
      systemLogger.error(`🚨 SECURITY ALERT: ${event.type}`, {
        ip: event.ip,
        userId: event.userId,
        severity: event.severity,
        timestamp: new Date().toISOString(),
      });

      // Example: Send email alert
      // await emailService.sendSecurityAlert(event);

      // Example: Send to monitoring service
      // await monitoringService.sendAlert(event);
    } catch (error) {
      systemLogger.error('Failed to send security alert', { error });
    }
  }

  /**
   * Store audit log
   */
  public async storeAuditLog(event: SecurityEvent): Promise<void> {
    try {
      // In production, store in dedicated audit database
      systemLogger.info('Storing security event', {
        event: event.type,
        ip: event.ip,
      });
    } catch (error) {
      systemLogger.error('Failed to store audit log', error);
    }
  }

  /**
   * Cleanup old security data
   */
  async cleanupOldData(): Promise<void> {
    try {
      // Clean up in-memory tracking older than 24 hours
      const now = Date.now();
      const oneDayAgo = now - 24 * 60 * 60 * 1000;

      for (const [ip, tracker] of this.suspiciousIPs.entries()) {
        if (tracker.lastAttempt < oneDayAgo) {
          this.suspiciousIPs.delete(ip);
        }
      }

      // In production, clean up database records older than retention period
      // const retentionPeriod = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000); // 90 days
      // await prisma.securityEvent.deleteMany({
      //   where: { createdAt: { lt: retentionPeriod } }
      // });
    } catch (error) {
      systemLogger.error('Failed to cleanup old security data', { error });
    }
  }

  /**
   * Get blocked IPs
   */
  getBlockedIPs(): string[] {
    const now = Date.now();
    const blockedIPs: string[] = [];

    for (const [ip, tracker] of this.suspiciousIPs.entries()) {
      if (tracker.attempts >= this.MAX_FAILED_ATTEMPTS) {
        const timeSinceLastAttempt = now - tracker.lastAttempt;
        if (timeSinceLastAttempt <= this.LOCKOUT_DURATION) {
          blockedIPs.push(ip);
        }
      }
    }

    return blockedIPs;
  }

  /**
   * Manually block IP
   */
  blockIP(ip: string): void {
    this.suspiciousIPs.set(ip, {
      attempts: this.MAX_FAILED_ATTEMPTS,
      lastAttempt: Date.now(),
    });
  }

  /**
   * Manually unblock IP
   */
  unblockIP(ip: string): void {
    this.suspiciousIPs.delete(ip);
  }
}

// Export singleton instance
export const securityAuditService = new SecurityAuditService();

// Helper function to log security events easily
export const logSecurityEvent = (
  type: SecurityEventType,
  ip: string,
  severity: SecuritySeverity = 'medium',
  metadata?: Record<string, any>,
  userId?: string,
  userAgent?: string,
): void => {
  securityAuditService.logSecurityEvent({
    type,
    ip,
    severity,
    metadata: metadata || {},
    userId: userId || '',
    userAgent: userAgent || '',
  });
};
