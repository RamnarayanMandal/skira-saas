import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { successResponse, errorResponse } from '../../../shared/utils/response';

const prisma = new PrismaClient({
  log: ['error'], // Only log errors, disable query logging
});

// Enterprise Security Dashboard Interfaces
interface SecurityEvent {
  action: string;
  ipAddress?: string | null;
  createdAt: Date;
  payload?: any;
  userAgent?: string | null;
}

interface FailedLogin {
  ipAddress?: string | null;
  createdAt: Date;
  payload?: any;
}

interface ThreatIP {
  ip: string;
  attemptCount: number;
}

/**
 * Enhanced Security Dashboard - Real-time security metrics aggregation
 */
export const getSecurityDashboard = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const { timeRange = '24h', organizationId } = req.query;

    if (!userId) {
      return res.status(401).json(errorResponse('User authentication required'));
    }

    // Only admin users can access security dashboard
    if (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
      return res.status(403).json(errorResponse('Admin access required'));
    }

    // Calculate time range for queries
    const timeRanges = {
      '1h': new Date(Date.now() - 1 * 60 * 60 * 1000),
      '24h': new Date(Date.now() - 24 * 60 * 60 * 1000),
      '7d': new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      '30d': new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    };

    const startTime = timeRanges[timeRange as keyof typeof timeRanges] || timeRanges['24h'];

    // Get security event counts
    const securityEvents = await (prisma.auditLog as any).findMany({
      where: {
        createdAt: { gte: startTime },
        action: {
          in: [
            'login_failed',
            'suspicious_activity',
            'rate_limit_exceeded',
            'unauthorized_access',
            'password_reset_requested',
            'account_locked',
            'ip_blocked',
            'session_expired',
          ],
        },
        ...(organizationId && { payload: { path: ['organizationId'], equals: organizationId } }),
      },
      select: {
        action: true,
        ipAddress: true,
        createdAt: true,
        userId: true,
      },
    });

    // Get failed login attempts
    const failedLogins = await (prisma.auditLog as any).findMany({
      where: {
        action: 'login_failed',
        createdAt: { gte: startTime },
      },
      select: {
        ipAddress: true,
        createdAt: true,
        payload: true,
      },
    });

    // Get active user sessions
    const activeSessions = await (prisma.userSession as any).count({
      where: {
        isActive: true,
        lastUsedAt: { gte: new Date(Date.now() - 30 * 60 * 1000) }, // Last 30 minutes
      },
    });

    // Get blocked IPs (mock implementation - in real app, this would be in IP management table)
    const blockedIPs = await (prisma.auditLog as any).findMany({
      where: {
        action: 'ip_blocked',
        createdAt: { gte: startTime },
      },
      select: {
        ipAddress: true,
        createdAt: true,
        payload: true,
      },
    });

    // Calculate security metrics
    const totalSecurityEvents = securityEvents.length;
    const criticalEvents = securityEvents.filter((event: SecurityEvent) =>
      ['unauthorized_access', 'account_locked', 'suspicious_activity'].includes(event.action),
    ).length;

    const failedLoginsByIP = failedLogins.reduce(
      (acc: Record<string, number>, login: FailedLogin) => {
        const ip = login.ipAddress || 'unknown';
        acc[ip] = (acc[ip] || 0) + 1;
        return acc;
      },
      {},
    );

    const topThreatIPs: ThreatIP[] = Object.entries(failedLoginsByIP)
      .map(([ip, count]) => ({ ip, attemptCount: count as number }))
      .sort((a: ThreatIP, b: ThreatIP) => b.attemptCount - a.attemptCount)
      .slice(0, 10);

    // Calculate risk score (0-100)
    const riskScore = Math.min(
      100,
      Math.round(criticalEvents * 20 + failedLogins.length * 5 + blockedIPs.length * 10),
    );

    // Get user activity anomalies
    const suspiciousUsers = await (prisma.auditLog as any).findMany({
      where: {
        action: 'suspicious_activity',
        createdAt: { gte: startTime },
      },
      select: {
        userId: true,
        ipAddress: true,
        createdAt: true,
        payload: true,
      },
      take: 10,
    });

    // Security event timeline for charts
    const eventTimeline = securityEvents.reduce(
      (acc: Record<string, number>, event: SecurityEvent) => {
        const hour = new Date(event.createdAt).toISOString().slice(0, 13) + ':00:00.000Z';
        acc[hour] = (acc[hour] || 0) + 1;
        return acc;
      },
      {},
    );

    // Geographic distribution of threats (mock data based on IPs)
    const geographicThreats = topThreatIPs.map(threat => ({
      ip: threat.ip,
      count: threat.attemptCount,
      country: getCountryFromIP(threat.ip), // Mock function
      city: getCityFromIP(threat.ip), // Mock function
    }));

    const dashboardData = {
      overview: {
        totalSecurityEvents,
        criticalEvents,
        riskScore,
        activeSessions,
        blockedIPsCount: blockedIPs.length,
        failedLoginsCount: failedLogins.length,
      },
      metrics: {
        timeRange,
        startTime: startTime.toISOString(),
        endTime: new Date().toISOString(),
      },
      threats: {
        topThreatIPs,
        geographicDistribution: geographicThreats,
        suspiciousUsers: suspiciousUsers.map((user: any) => ({
          userId: user.userId,
          ipAddress: user.ipAddress,
          timestamp: user.createdAt,
          reason: user.payload?.reason || 'Suspicious activity detected',
        })),
      },
      analytics: {
        eventTimeline: Object.entries(eventTimeline).map(([time, count]) => ({
          timestamp: time,
          eventCount: count,
        })),
        securityEventBreakdown: securityEvents.reduce(
          (acc: Record<string, number>, event: SecurityEvent) => {
            acc[event.action] = (acc[event.action] || 0) + 1;
            return acc;
          },
          {},
        ),
      },
      recommendations: generateSecurityRecommendations(
        riskScore,
        criticalEvents,
        failedLogins.length,
      ),
    };

    // Create audit log
    try {
      await (prisma.auditLog as any).create({
        data: {
          action: 'security_dashboard_accessed',
          userId: userId as string,
          ipAddress: req.ip || 'unknown',
          userAgent: req.get('User-Agent'),
          payload: {
            timeRange,
            organizationId,
            metricsCount: totalSecurityEvents,
          },
        },
      });
    } catch (error) {
      console.error('Audit log creation error:', error);
    }

    return res.json(successResponse('Security dashboard data retrieved', dashboardData));
  } catch (error) {
    console.error('Security dashboard error:', error);
    return res.status(500).json(errorResponse('Failed to retrieve security dashboard'));
  }
};

/**
 * Get real-time security alerts
 */
export const getSecurityAlerts = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const { severity = 'all', limit = 50 } = req.query;

    if (!userId) {
      return res.status(401).json(errorResponse('User authentication required'));
    }

    if (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
      return res.status(403).json(errorResponse('Admin access required'));
    }

    // Get recent security alerts (last 24 hours)
    const recentAlerts = await (prisma.auditLog as any).findMany({
      where: {
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        action: {
          in: [
            'suspicious_activity',
            'unauthorized_access',
            'account_locked',
            'ip_blocked',
            'rate_limit_exceeded',
            'multiple_failed_logins',
          ],
        },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string) || 50,
      select: {
        id: true,
        action: true,
        ipAddress: true,
        userAgent: true,
        createdAt: true,
        userId: true,
        payload: true,
      },
    });

    // Transform alerts with severity levels
    const alerts = recentAlerts
      .map((alert: any) => {
        const alertSeverity = getAlertSeverity(alert.action);

        // Filter by severity if specified
        if (severity !== 'all' && alertSeverity !== severity) {
          return null;
        }

        return {
          id: alert.id,
          severity: alertSeverity,
          type: alert.action,
          title: getAlertTitle(alert.action),
          description: getAlertDescription(alert.action, alert.payload),
          ipAddress: alert.ipAddress,
          userId: alert.userId,
          timestamp: alert.createdAt,
          metadata: alert.payload,
          resolved: false, // In real implementation, track resolution status
        };
      })
      .filter(Boolean);

    return res.json(
      successResponse('Security alerts retrieved', {
        alerts,
        totalCount: alerts.length,
        unreadCount: alerts.filter((alert: any) => !alert?.resolved).length,
        severityBreakdown: alerts.reduce((acc: Record<string, number>, alert: any) => {
          if (alert) {
            acc[alert.severity] = (acc[alert.severity] || 0) + 1;
          }
          return acc;
        }, {}),
      }),
    );
  } catch (error) {
    console.error('Security alerts error:', error);
    return res.status(500).json(errorResponse('Failed to retrieve security alerts'));
  }
};

/**
 * Get threat intelligence summary
 */
export const getThreatIntelligence = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const { timeRange = '24h' } = req.query;

    if (!userId) {
      return res.status(401).json(errorResponse('User authentication required'));
    }

    if (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
      return res.status(403).json(errorResponse('Admin access required'));
    }

    const timeRanges = {
      '1h': new Date(Date.now() - 1 * 60 * 60 * 1000),
      '24h': new Date(Date.now() - 24 * 60 * 60 * 1000),
      '7d': new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      '30d': new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    };

    const startTime = timeRanges[timeRange as keyof typeof timeRanges] || timeRanges['24h'];

    // Get all security-related events
    const threatEvents = await (prisma.auditLog as any).findMany({
      where: {
        createdAt: { gte: startTime },
        action: {
          in: [
            'login_failed',
            'suspicious_activity',
            'unauthorized_access',
            'rate_limit_exceeded',
            'account_locked',
            'ip_blocked',
          ],
        },
      },
      select: {
        action: true,
        ipAddress: true,
        userAgent: true,
        createdAt: true,
        userId: true,
        payload: true,
      },
    });

    // Analyze IP patterns
    const ipAnalysis = analyzeIPPatterns(threatEvents);

    // Analyze user agent patterns
    const userAgentAnalysis = analyzeUserAgentPatterns(threatEvents);

    // Generate threat trends
    const threatTrends = generateThreatTrends(threatEvents, timeRange as string);

    const intelligence = {
      summary: {
        totalThreats: threatEvents.length,
        uniqueIPs: new Set(threatEvents.map((e: any) => e.ipAddress)).size,
        uniqueUserAgents: new Set(threatEvents.map((e: any) => e.userAgent)).size,
        timeRange,
        analysisTime: new Date().toISOString(),
      },
      ipIntelligence: ipAnalysis,
      userAgentIntelligence: userAgentAnalysis,
      threatTrends,
      recommendations: generateThreatRecommendations(threatEvents),
    };

    return res.json(successResponse('Threat intelligence retrieved', intelligence));
  } catch (error) {
    console.error('Threat intelligence error:', error);
    return res.status(500).json(errorResponse('Failed to retrieve threat intelligence'));
  }
};

// Helper Functions

function getCountryFromIP(_ip: string): string {
  // Mock implementation - in real app, use GeoIP service
  const mockCountries = ['United States', 'Russia', 'China', 'Germany', 'France', 'Unknown'];
  return mockCountries[Math.floor(Math.random() * mockCountries.length)] || 'Unknown';
}

function getCityFromIP(_ip: string): string {
  // Mock implementation - in real app, use GeoIP service
  const mockCities = ['New York', 'Moscow', 'Beijing', 'Berlin', 'Paris', 'Unknown'];
  return mockCities[Math.floor(Math.random() * mockCities.length)] || 'Unknown';
}

function generateSecurityRecommendations(
  riskScore: number,
  criticalEvents: number,
  failedLogins: number,
): string[] {
  const recommendations = [];

  if (riskScore > 70) {
    recommendations.push('High risk detected: Consider implementing additional security measures');
  }

  if (criticalEvents > 5) {
    recommendations.push('Multiple critical security events detected: Review access controls');
  }

  if (failedLogins > 50) {
    recommendations.push(
      'High number of failed logins: Consider implementing CAPTCHA or account lockout',
    );
  }

  if (recommendations.length === 0) {
    recommendations.push('Security posture is good: Continue monitoring');
  }

  return recommendations;
}

function getAlertSeverity(action: string): string {
  const severityMap: Record<string, string> = {
    unauthorized_access: 'critical',
    account_locked: 'critical',
    suspicious_activity: 'high',
    ip_blocked: 'medium',
    rate_limit_exceeded: 'medium',
    multiple_failed_logins: 'medium',
  };

  return severityMap[action] || 'low';
}

function getAlertTitle(action: string): string {
  const titleMap: Record<string, string> = {
    unauthorized_access: 'Unauthorized Access Attempt',
    account_locked: 'Account Locked Due to Security',
    suspicious_activity: 'Suspicious User Activity',
    ip_blocked: 'IP Address Blocked',
    rate_limit_exceeded: 'Rate Limit Exceeded',
    multiple_failed_logins: 'Multiple Failed Login Attempts',
  };

  return titleMap[action] || 'Security Event';
}

function getAlertDescription(action: string, payload: any): string {
  const baseDescriptions: Record<string, string> = {
    unauthorized_access: 'An unauthorized access attempt was detected',
    account_locked: 'User account has been locked due to security concerns',
    suspicious_activity: 'Suspicious user behavior patterns detected',
    ip_blocked: 'IP address has been blocked due to malicious activity',
    rate_limit_exceeded: 'API rate limits have been exceeded',
    multiple_failed_logins: 'Multiple failed login attempts from same source',
  };

  let description = baseDescriptions[action] || 'Security event occurred';

  if (payload?.reason) {
    description += `: ${payload.reason}`;
  }

  return description;
}

function analyzeIPPatterns(events: any[]): any {
  const ipFrequency: Record<string, number> = {};
  const ipActions: Record<string, string[]> = {};

  events.forEach(event => {
    const ip = event.ipAddress || 'unknown';
    ipFrequency[ip] = (ipFrequency[ip] || 0) + 1;

    if (!ipActions[ip]) {
      ipActions[ip] = [];
    }
    ipActions[ip].push(event.action);
  });

  const suspiciousIPs = Object.entries(ipFrequency)
    .filter(([_ip, count]) => count > 10)
    .map(([ip, count]) => ({
      ip,
      eventCount: count,
      actions: [...new Set(ipActions[ip])],
      riskLevel: count > 50 ? 'high' : count > 20 ? 'medium' : 'low',
    }));

  return {
    totalUniqueIPs: Object.keys(ipFrequency).length,
    suspiciousIPs,
    topThreatIPs: suspiciousIPs.slice(0, 10),
  };
}

function analyzeUserAgentPatterns(events: any[]): any {
  const userAgentFrequency: Record<string, number> = {};

  events.forEach(event => {
    const ua = event.userAgent || 'unknown';
    userAgentFrequency[ua] = (userAgentFrequency[ua] || 0) + 1;
  });

  const suspiciousUserAgents = Object.entries(userAgentFrequency)
    .filter(([_ua, count]) => count > 20)
    .map(([userAgent, count]) => ({
      userAgent,
      eventCount: count,
      riskLevel: count > 100 ? 'high' : 'medium',
    }));

  return {
    totalUniqueUserAgents: Object.keys(userAgentFrequency).length,
    suspiciousUserAgents,
    automatedTrafficDetected: suspiciousUserAgents.length > 0,
  };
}

function generateThreatTrends(events: any[], timeRange: string): any {
  const hourlyTrends: Record<string, number> = {};

  events.forEach(event => {
    const hour = new Date(event.createdAt).toISOString().slice(0, 13);
    hourlyTrends[hour] = (hourlyTrends[hour] || 0) + 1;
  });

  const trendData = Object.entries(hourlyTrends)
    .map(([hour, count]) => ({
      timestamp: hour + ':00:00.000Z',
      threatCount: count,
    }))
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  return {
    timeRange,
    dataPoints: trendData,
    peakHour: trendData.reduce(
      (max, current) => (current.threatCount > max.threatCount ? current : max),
      { timestamp: '', threatCount: 0 },
    ),
  };
}

function generateThreatRecommendations(events: any[]): string[] {
  const recommendations = [];

  const ipCounts: Record<string, number> = {};
  events.forEach(event => {
    const ip = event.ipAddress || 'unknown';
    ipCounts[ip] = (ipCounts[ip] || 0) + 1;
  });

  const highVolumeIPs = Object.entries(ipCounts).filter(([_ip, count]) => count > 20);

  if (highVolumeIPs.length > 0) {
    recommendations.push(`Consider blocking ${highVolumeIPs.length} high-volume threat IPs`);
  }

  const recentEvents = events.filter(
    e => new Date(e.createdAt) > new Date(Date.now() - 60 * 60 * 1000),
  );

  if (recentEvents.length > 20) {
    recommendations.push('High threat activity in last hour: Enable enhanced monitoring');
  }

  return recommendations;
}
