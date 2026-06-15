import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { successResponse, errorResponse } from '../../../shared/utils/response';

const prisma = new PrismaClient({
  log: ['error'], // Only log errors, disable query logging
});

// In-memory IP blocking store (in production, use Redis or database)
const blockedIPs = new Set<string>();
const ipMetrics: Record<
  string,
  {
    requestCount: number;
    lastRequest: Date;
    blockedAt?: Date;
    reason?: string;
    isp?: string;
    state?: string;
  }
> = {};

// India-specific ISP ranges and information (reserved for geolocation features)
const _indianISPs = {
  BSNL: {
    ranges: ['49.14.0.0/15', '59.144.0.0/12', '117.192.0.0/10'],
    name: 'Bharat Sanchar Nigam Limited',
    type: 'government',
  },
  Airtel: {
    ranges: ['106.51.0.0/16', '117.192.0.0/10', '27.109.0.0/16'],
    name: 'Bharti Airtel',
    type: 'private',
  },
  Jio: {
    ranges: ['49.34.0.0/15', '157.33.0.0/16', '14.139.0.0/16'],
    name: 'Reliance Jio',
    type: 'private',
  },
  Vodafone: {
    ranges: ['27.109.0.0/16', '103.25.0.0/16', '117.192.0.0/10'],
    name: 'Vodafone Idea',
    type: 'private',
  },
  MTNL: {
    ranges: ['202.54.0.0/15', '14.139.0.0/16'],
    name: 'Mahanagar Telephone Nigam Limited',
    type: 'government',
  },
};

// Indian states for geographic analysis
const indianStates = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Puducherry',
  'Chandigarh',
  'Dadra and Nagar Haveli',
  'Daman and Diu',
  'Lakshadweep',
  'Andaman and Nicobar Islands',
];

/**
 * Get IP management dashboard with blocked IPs and analytics
 */
export const getIPManagement = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const { page = 1, limit = 50, status = 'all' } = req.query;

    if (!userId) {
      return res.status(401).json(errorResponse('User authentication required'));
    }

    if (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
      return res.status(403).json(errorResponse('Admin access required'));
    }

    // Get IP blocking events from audit logs
    const ipBlockingEvents = await (prisma.auditLog as any).findMany({
      where: {
        action: {
          in: ['ip_blocked', 'ip_unblocked', 'ip_monitoring'],
        },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string) || 50,
      skip: (parseInt(page as string) - 1) * (parseInt(limit as string) || 50),
      select: {
        id: true,
        action: true,
        ipAddress: true,
        createdAt: true,
        userId: true,
        payload: true,
      },
    });

    // Get recent IP activity patterns
    const recentActivity = await (prisma.auditLog as any).findMany({
      where: {
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
      select: {
        ipAddress: true,
        action: true,
        createdAt: true,
      },
    });

    // Analyze IP patterns
    const ipActivity: Record<
      string,
      {
        requestCount: number;
        lastActivity: Date;
        actions: string[];
        isBlocked: boolean;
        riskScore: number;
      }
    > = {};

    recentActivity.forEach(
      (activity: { ipAddress: string | null; action: string; createdAt: string | Date }) => {
        const ip = activity.ipAddress || 'unknown';
        if (!ipActivity[ip]) {
          ipActivity[ip] = {
            requestCount: 0,
            lastActivity: new Date(activity.createdAt),
            actions: [],
            isBlocked: blockedIPs.has(ip),
            riskScore: 0,
          };
        }

        ipActivity[ip].requestCount++;
        ipActivity[ip].actions.push(activity.action);

        if (new Date(activity.createdAt) > ipActivity[ip].lastActivity) {
          ipActivity[ip].lastActivity = new Date(activity.createdAt);
        }
      },
    );

    // Calculate risk scores
    Object.keys(ipActivity).forEach(ip => {
      const activity = ipActivity[ip];
      if (!activity) {
        return;
      } // Safety check

      const suspiciousActions = activity.actions.filter(action =>
        ['login_failed', 'unauthorized_access', 'rate_limit_exceeded'].includes(action),
      ).length;

      activity.riskScore = Math.min(
        100,
        Math.round(
          suspiciousActions * 20 +
            (activity.requestCount > 100 ? 30 : 0) +
            (activity.isBlocked ? 50 : 0),
        ),
      );
    });

    // Filter IPs based on status
    let filteredIPs = Object.entries(ipActivity);
    if (status === 'blocked') {
      filteredIPs = filteredIPs.filter(([ip]) => blockedIPs.has(ip));
    } else if (status === 'suspicious') {
      filteredIPs = filteredIPs.filter(([, data]) => data.riskScore > 50);
    } else if (status === 'active') {
      filteredIPs = filteredIPs.filter(([, data]) => !data.isBlocked);
    }

    // Get geographic distribution with India-specific details
    const geographicData = Object.keys(ipActivity)
      .slice(0, 20)
      .map(ip => ({
        ip,
        country: getCountryFromIP(ip),
        city: getCityFromIP(ip),
        state: getIndianStateFromIP(ip),
        isp: getISPFromIP(ip),
        requestCount: ipActivity[ip]?.requestCount || 0,
        riskScore: ipActivity[ip]?.riskScore || 0,
      }));

    const managementData = {
      summary: {
        totalIPs: Object.keys(ipActivity).length,
        blockedIPs: Array.from(blockedIPs).length,
        suspiciousIPs: filteredIPs.filter(([, data]) => data.riskScore > 50).length,
        activeMonitoring: Object.keys(ipActivity).length,
      },
      ips: filteredIPs
        .map(([ip, data]) => ({
          ip,
          requestCount: data.requestCount,
          lastActivity: data.lastActivity,
          isBlocked: data.isBlocked,
          riskScore: data.riskScore,
          actions: [...new Set(data.actions)],
          location: {
            country: getCountryFromIP(ip),
            city: getCityFromIP(ip),
            state: getIndianStateFromIP(ip),
            isp: getISPFromIP(ip),
          },
        }))
        .slice(0, parseInt(limit as string) || 50),
      analytics: {
        topThreatIPs: filteredIPs
          .sort(([, a], [, b]) => b.riskScore - a.riskScore)
          .slice(0, 10)
          .map(([ip, data]) => ({ ip, riskScore: data.riskScore })),
        geographicDistribution: geographicData,
        blockingHistory: ipBlockingEvents.map(
          (event: {
            ipAddress: string;
            action: string;
            createdAt: string | Date;
            payload?: { reason?: string };
            userId?: string;
          }) => ({
            ip: event.ipAddress,
            action: event.action,
            timestamp: event.createdAt,
            reason: event.payload?.reason || 'Security violation',
            blockedBy: event.userId,
          }),
        ),
      },
      pagination: {
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 50,
        total: filteredIPs.length,
      },
    };

    // Create audit log
    try {
      await (prisma.auditLog as any).create({
        data: {
          action: 'ip_management_accessed',
          userId: userId as string,
          ipAddress: req.ip || 'unknown',
          userAgent: req.get('User-Agent'),
          payload: {
            page,
            limit,
            status,
            totalIPs: Object.keys(ipActivity).length,
          },
        },
      });
    } catch (error) {
      console.error('Audit log creation error:', error);
    }

    return res.json(successResponse('IP management data retrieved', managementData));
  } catch (error) {
    console.error('IP management error:', error);
    return res.status(500).json(errorResponse('Failed to retrieve IP management data'));
  }
};

/**
 * Block IP address
 */
export const blockIP = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const { ip, reason, duration } = req.body;

    if (!userId) {
      return res.status(401).json(errorResponse('User authentication required'));
    }

    if (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
      return res.status(403).json(errorResponse('Admin access required'));
    }

    if (!ip) {
      return res.status(400).json(errorResponse('IP address is required'));
    }

    // Validate IP format
    if (!isValidIP(ip)) {
      return res.status(400).json(errorResponse('Invalid IP address format'));
    }

    // Check if IP is already blocked
    if (blockedIPs.has(ip)) {
      return res.status(400).json(errorResponse('IP address is already blocked'));
    }

    // Block the IP
    blockedIPs.add(ip);

    // Store IP metrics
    ipMetrics[ip] = {
      requestCount: ipMetrics[ip]?.requestCount || 0,
      lastRequest: ipMetrics[ip]?.lastRequest || new Date(),
      blockedAt: new Date(),
      reason: reason || 'Manual block by administrator',
    };

    // Schedule unblock if duration is specified
    if (duration && parseInt(duration) > 0) {
      setTimeout(
        () => {
          blockedIPs.delete(ip);
          if (ipMetrics[ip]) {
            delete ipMetrics[ip].blockedAt;
            delete ipMetrics[ip].reason;
          }
        },
        parseInt(duration) * 60 * 1000,
      ); // duration in minutes
    }

    // Create audit log
    try {
      await (prisma.auditLog as any).create({
        data: {
          action: 'ip_blocked',
          userId: userId as string,
          ipAddress: req.ip || 'unknown',
          userAgent: req.get('User-Agent'),
          payload: {
            blockedIP: ip,
            reason: reason || 'Manual block',
            duration: duration || 'permanent',
            blockedBy: userId,
          },
        },
      });
    } catch (error) {
      console.error('Audit log creation error:', error);
    }

    return res.json(
      successResponse('IP address blocked successfully', {
        blockedIP: ip,
        reason: reason || 'Manual block by administrator',
        blockedAt: new Date().toISOString(),
        duration: duration ? `${duration} minutes` : 'permanent',
        blockedBy: userId,
      }),
    );
  } catch (error) {
    console.error('Block IP error:', error);
    return res.status(500).json(errorResponse('Failed to block IP address'));
  }
};

/**
 * Unblock IP address
 */
export const unblockIP = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const { ip } = req.params;

    if (!userId) {
      return res.status(401).json(errorResponse('User authentication required'));
    }

    if (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
      return res.status(403).json(errorResponse('Admin access required'));
    }

    if (!ip) {
      return res.status(400).json(errorResponse('IP address is required'));
    }

    // Check if IP is blocked
    if (!blockedIPs.has(ip)) {
      return res.status(400).json(errorResponse('IP address is not currently blocked'));
    }

    // Unblock the IP
    blockedIPs.delete(ip);

    // Update IP metrics
    if (ipMetrics[ip]) {
      delete ipMetrics[ip].blockedAt;
      delete ipMetrics[ip].reason;
    }

    // Create audit log
    try {
      await (prisma.auditLog as any).create({
        data: {
          action: 'ip_unblocked',
          userId: userId as string,
          ipAddress: req.ip || 'unknown',
          userAgent: req.get('User-Agent'),
          payload: {
            unblockedIP: ip,
            unblockedBy: userId,
            unblockedAt: new Date().toISOString(),
          },
        },
      });
    } catch (error) {
      console.error('Audit log creation error:', error);
    }

    return res.json(
      successResponse('IP address unblocked successfully', {
        unblockedIP: ip,
        unblockedAt: new Date().toISOString(),
        unblockedBy: userId,
      }),
    );
  } catch (error) {
    console.error('Unblock IP error:', error);
    return res.status(500).json(errorResponse('Failed to unblock IP address'));
  }
};

/**
 * Get IP analytics and insights
 */
export const getIPAnalytics = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const { timeRange = '24h', type = 'threats' } = req.query;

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

    // Get IP-related audit logs
    const ipLogs = await (prisma.auditLog as any).findMany({
      where: {
        createdAt: { gte: startTime },
      },
      select: {
        ipAddress: true,
        action: true,
        createdAt: true,
        payload: true,
      },
    });

    // Analyze IP patterns
    const ipAnalytics = analyzeIPData(ipLogs, type as string);

    return res.json(successResponse('IP analytics retrieved', ipAnalytics));
  } catch (error) {
    console.error('IP analytics error:', error);
    return res.status(500).json(errorResponse('Failed to retrieve IP analytics'));
  }
};

/**
 * Bulk IP operations (block/unblock multiple IPs)
 */
export const bulkIPOperation = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const { operation, ips, reason } = req.body;

    if (!userId) {
      return res.status(401).json(errorResponse('User authentication required'));
    }

    if (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
      return res.status(403).json(errorResponse('Admin access required'));
    }

    if (!operation || !ips || !Array.isArray(ips)) {
      return res.status(400).json(errorResponse('Operation and IPs array are required'));
    }

    if (!['block', 'unblock'].includes(operation)) {
      return res.status(400).json(errorResponse('Operation must be "block" or "unblock"'));
    }

    const results = [];
    const errors = [];

    for (const ip of ips) {
      if (!isValidIP(ip)) {
        errors.push(`Invalid IP format: ${ip}`);
        continue;
      }

      try {
        if (operation === 'block') {
          if (!blockedIPs.has(ip)) {
            blockedIPs.add(ip);
            ipMetrics[ip] = {
              requestCount: ipMetrics[ip]?.requestCount || 0,
              lastRequest: ipMetrics[ip]?.lastRequest || new Date(),
              ...ipMetrics[ip],
              blockedAt: new Date(),
              reason: reason || 'Bulk operation',
            };
            results.push({ ip, status: 'blocked' });
          } else {
            results.push({ ip, status: 'already_blocked' });
          }
        } else {
          if (blockedIPs.has(ip)) {
            blockedIPs.delete(ip);
            if (ipMetrics[ip]) {
              delete ipMetrics[ip].blockedAt;
              delete ipMetrics[ip].reason;
            }
            results.push({ ip, status: 'unblocked' });
          } else {
            results.push({ ip, status: 'not_blocked' });
          }
        }
      } catch (error) {
        errors.push(`Error processing ${ip}: ${error}`);
      }
    }

    // Create audit log
    try {
      await (prisma.auditLog as any).create({
        data: {
          action: `bulk_ip_${operation}`,
          userId: userId as string,
          ipAddress: req.ip || 'unknown',
          userAgent: req.get('User-Agent'),
          payload: {
            operation,
            ipsCount: ips.length,
            successCount: results.length,
            errorCount: errors.length,
            reason: reason || 'Bulk operation',
          },
        },
      });
    } catch (error) {
      console.error('Audit log creation error:', error);
    }

    return res.json(
      successResponse(`Bulk ${operation} operation completed`, {
        operation,
        results,
        errors,
        summary: {
          total: ips.length,
          successful: results.length,
          failed: errors.length,
        },
      }),
    );
  } catch (error) {
    console.error('Bulk IP operation error:', error);
    return res.status(500).json(errorResponse('Failed to perform bulk IP operation'));
  }
};

// Helper Functions

function isValidIP(ip: string): boolean {
  const ipv4Regex =
    /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
  return ipv4Regex.test(ip) || ipv6Regex.test(ip);
}

function getCountryFromIP(ip: string): string {
  // Enhanced for Indian IP ranges using ISP database
  const ipParts = ip.split('.');
  const firstOctet = parseInt(ipParts[0] || '0');

  // Check against Indian ISP ranges for accurate geolocation
  for (const [_ispName, ispData] of Object.entries(_indianISPs)) {
    for (const range of ispData.ranges) {
      const [rangeIp, _cidr] = range.split('/');
      if (!rangeIp) {
        continue;
      }

      const rangeParts = rangeIp.split('.');
      const rangeFirstOctet = parseInt(rangeParts[0] || '0');

      // Simple CIDR check for first octet (enterprise enhancement point)
      if (Math.abs(firstOctet - rangeFirstOctet) <= 2) {
        return 'India';
      }
    }
  }

  // Fallback: Common Indian IP ranges (major ISPs)
  if (
    (firstOctet >= 49 && firstOctet <= 50) || // BSNL
    (firstOctet >= 106 && firstOctet <= 107) || // Airtel
    (firstOctet >= 157 && firstOctet <= 158) || // Jio
    (firstOctet >= 27 && firstOctet <= 28) || // Vodafone
    (firstOctet >= 202 && firstOctet <= 203) || // MTNL
    (firstOctet >= 14 && firstOctet <= 15) || // Various Indian ISPs
    (firstOctet >= 117 && firstOctet <= 118)
  ) {
    // Various Indian ISPs
    return 'India';
  }

  // Mock implementation for other countries
  const mockCountries = [
    'United States',
    'Russia',
    'China',
    'Germany',
    'France',
    'Brazil',
    'United Kingdom',
  ];
  const hash = ip.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  return mockCountries[hash % mockCountries.length] || 'Unknown';
}

function getCityFromIP(ip: string): string {
  const country = getCountryFromIP(ip);

  if (country === 'India') {
    // Major Indian cities
    const indianCities = [
      'Mumbai',
      'Delhi',
      'Bangalore',
      'Hyderabad',
      'Chennai',
      'Kolkata',
      'Pune',
      'Ahmedabad',
      'Jaipur',
      'Surat',
      'Lucknow',
      'Kanpur',
      'Nagpur',
      'Indore',
      'Thane',
      'Bhopal',
      'Visakhapatnam',
      'Pimpri-Chinchwad',
      'Patna',
      'Vadodara',
      'Ghaziabad',
      'Ludhiana',
      'Agra',
      'Nashik',
    ];
    const hash = ip.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return indianCities[hash % indianCities.length] || 'Unknown';
  } else {
    // International cities
    const mockCities = ['New York', 'Moscow', 'Beijing', 'Berlin', 'Paris', 'São Paulo', 'London'];
    const hash = ip.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return mockCities[hash % mockCities.length] || 'Unknown';
  }
}

function getISPFromIP(ip: string): string {
  const ipParts = ip.split('.');
  const firstOctet = parseInt(ipParts[0] || '0');

  // Map to Indian ISPs based on common IP ranges
  if (firstOctet >= 49 && firstOctet <= 50) {
    return 'BSNL';
  }
  if (firstOctet >= 106 && firstOctet <= 107) {
    return 'Airtel';
  }
  if (firstOctet >= 157 && firstOctet <= 158) {
    return 'Jio';
  }
  if (firstOctet >= 27 && firstOctet <= 28) {
    return 'Vodafone';
  }
  if (firstOctet >= 202 && firstOctet <= 203) {
    return 'MTNL';
  }
  if (firstOctet >= 14 && firstOctet <= 15) {
    return 'Other Indian ISP';
  }

  return 'International ISP';
}

function getIndianStateFromIP(ip: string): string {
  if (getCountryFromIP(ip) !== 'India') {
    return 'N/A';
  }

  // Mock state mapping based on IP hash
  const ipHash = ip.split('.').reduce((acc, part) => acc + parseInt(part || '0'), 0);
  return indianStates[ipHash % indianStates.length] || 'Unknown';
}

function analyzeIPData(logs: any[], analysisType: string): any {
  const ipFrequency: Record<string, number> = {};
  const ipActions: Record<string, string[]> = {};
  const ipTimeline: Record<string, any[]> = {};

  logs.forEach(log => {
    const ip = log.ipAddress || 'unknown';
    ipFrequency[ip] = (ipFrequency[ip] || 0) + 1;

    if (!ipActions[ip]) {
      ipActions[ip] = [];
    }
    ipActions[ip].push(log.action);

    if (!ipTimeline[ip]) {
      ipTimeline[ip] = [];
    }
    ipTimeline[ip].push({
      action: log.action,
      timestamp: log.createdAt,
    });
  });

  if (analysisType === 'threats') {
    return {
      type: 'threats',
      topThreatIPs: Object.entries(ipFrequency)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 20)
        .map(([ip, count]) => ({
          ip,
          requestCount: count,
          suspiciousActions: (ipActions[ip] || []).filter(action =>
            ['login_failed', 'unauthorized_access', 'rate_limit_exceeded'].includes(action),
          ).length,
          isBlocked: blockedIPs.has(ip),
          location: {
            country: getCountryFromIP(ip),
            city: getCityFromIP(ip),
          },
        })),
    };
  }

  return {
    type: analysisType,
    totalUniqueIPs: Object.keys(ipFrequency).length,
    totalRequests: Object.values(ipFrequency).reduce((sum, count) => sum + count, 0),
    averageRequestsPerIP: Math.round(
      Object.values(ipFrequency).reduce((sum, count) => sum + count, 0) /
        Object.keys(ipFrequency).length,
    ),
  };
}
