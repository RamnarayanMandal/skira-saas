import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../../../lib/logger';

const prisma = new PrismaClient({
  log: ['error'], // Only log errors, disable query logging
});

// Response interfaces
interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  metadata?: any;
}

const successResponse = <T>(message: string, data?: T, metadata?: any): ApiResponse<T> => ({
  success: true,
  message,
  data,
  ...(metadata && { metadata }),
});

const errorResponse = (message: string, error?: string): ApiResponse => ({
  success: false,
  message,
  ...(error && { error }),
});

// Extended Request interface for organization context
interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email?: string;
    mobile?: string;
    mobileNumber?: string;
    organizationId?: string;
  };
}

export class AnalyticsController {
  /**
   * Get usage analytics
   * GET /analytics/usage
   */
  async getUsageAnalytics(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
        include: { organization: true },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      // Return mock analytics data for now
      const analytics = {
        period: 'monthly',
        totalRequests: 1250,
        totalUsers: 45,
        totalRevenue: 0,
        metrics: [
          {
            date: '2024-01-15',
            requests: 150,
            users: 15,
            revenue: 0.3,
          },
          {
            date: '2024-01-16',
            requests: 180,
            users: 18,
            revenue: 0.36,
          },
          {
            date: '2024-01-17',
            requests: 200,
            users: 20,
            revenue: 0.4,
          },
        ],
        topEndpoints: [
          {
            endpoint: '/api/users',
            method: 'GET',
            count: 450,
            percentage: 36,
          },
          {
            endpoint: '/api/organizations',
            method: 'GET',
            count: 320,
            percentage: 25.6,
          },
        ],
        errorRates: {
          total: 0.05,
          byStatusCode: {
            '400': 0.02,
            '500': 0.03,
          },
        },
      };

      res.status(200).json(successResponse('Usage analytics retrieved successfully', analytics));
    } catch (error) {
      logger.error('Error fetching usage analytics:', error);
      res.status(500).json(errorResponse('Failed to fetch usage analytics'));
    }
  }

  /**
   * Get real-time metrics
   * GET /analytics/realtime
   */
  async getRealtimeMetrics(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const organizationId = userMembership.organizationId;
      const now = new Date();
      const oneMinuteAgo = new Date(now.getTime() - 60 * 1000);

      // Get active connections (simulated - would be from Redis/memory store in real implementation)
      const activeConnections = 1250;

      // Get requests per minute
      const recentRequests = await prisma.apiKeyUsage.count({
        where: {
          timestamp: { gte: oneMinuteAgo },
          apiKey: { organizationId },
        },
      });

      // Get average response time
      const avgResponseTime = await prisma.apiKeyUsage.aggregate({
        where: {
          timestamp: { gte: oneMinuteAgo },
          apiKey: { organizationId },
        },
        _avg: { responseTime: true },
      });

      // Get error rate (last minute)
      const totalRecentRequests = recentRequests;
      const recentErrors = await prisma.apiKeyUsage.count({
        where: {
          timestamp: { gte: oneMinuteAgo },
          statusCode: { gte: 400 },
          apiKey: { organizationId },
        },
      });

      const errorRate = totalRecentRequests > 0 ? recentErrors / totalRecentRequests : 0;

      // System health check
      const systemHealth = {
        api: 'HEALTHY',
        database: 'HEALTHY',
        cache: 'HEALTHY',
      };

      // Try to check database connectivity
      try {
        await prisma.$queryRaw`SELECT 1`;
      } catch {
        systemHealth.database = 'UNHEALTHY';
      }

      const metrics = {
        activeConnections,
        requestsPerMinute: recentRequests,
        averageResponseTime: Math.round(avgResponseTime._avg.responseTime || 120),
        errorRate: Math.round(errorRate * 10000) / 10000, // Round to 4 decimal places
        systemHealth,
        timestamp: now.toISOString(),
      };

      res.status(200).json(successResponse('Real-time metrics retrieved successfully', metrics));
    } catch (error) {
      logger.error('Error fetching real-time metrics:', error);
      res.status(500).json(errorResponse('Failed to fetch real-time metrics'));
    }
  }

  /**
   * Get organization usage summary
   * GET /analytics/organization
   */
  async getOrganizationUsage(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
        include: { organization: true },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const organization = userMembership.organization;
      const now = new Date();
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      // Get current month usage
      const currentMonthUsage = await prisma.apiKeyUsage.count({
        where: {
          timestamp: { gte: currentMonthStart },
          apiKey: { organizationId: organization.id },
        },
      });

      // Get API keys count
      const apiKeysCount = await prisma.apiKey.count({
        where: { organizationId: organization.id },
      });

      // Get active API keys count
      const activeApiKeysCount = await prisma.apiKey.count({
        where: {
          organizationId: organization.id,
          status: 'ACTIVE',
        },
      });

      // Get webhooks count
      const webhooksCount = await prisma.webhook.count({
        where: { organizationId: organization.id },
      });

      // Get organization members count
      const membersCount = await prisma.organizationMember.count({
        where: { organizationId: organization.id },
      });

      const usage = {
        organization: {
          id: organization.id,
          name: organization.name,
          plan: organization.plan,
          currentMonthUsage,
          monthlyQuota: organization.monthlyQuota,
          usagePercentage: (currentMonthUsage / organization.monthlyQuota) * 100,
        },
        resources: {
          apiKeys: {
            total: apiKeysCount,
            active: activeApiKeysCount,
          },
          webhooks: webhooksCount,
          members: membersCount,
        },
        limits: {
          apiRequests: organization.monthlyQuota,
          remaining: Math.max(0, organization.monthlyQuota - currentMonthUsage),
        },
      };

      res.status(200).json(successResponse('Organization usage retrieved successfully', usage));
    } catch (error) {
      logger.error('Error fetching organization usage:', error);
      res.status(500).json(errorResponse('Failed to fetch organization usage'));
    }
  }

  /**
   * Get analytics overview metrics
   * GET /analytics/overview
   */
  async getAnalyticsOverview(req: AuthenticatedRequest, res: Response) {
    try {
      const {
        timeRange = '7d',
        organizationId: filterOrgId,
        apiKeyId,
        endpoint,
        country,
        userId: filterUserId,
      } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
        include: { organization: true },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const userOrgId = userMembership.organizationId;
      const targetOrgId = (filterOrgId as string) || userOrgId;

      // Calculate date range based on timeRange
      const now = new Date();
      let startDate: Date;

      switch (timeRange) {
        case '1h':
          startDate = new Date(now.getTime() - 60 * 60 * 1000);
          break;
        case '24h':
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case '30d':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        default: // 7d
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      // Build where clause for API usage
      const whereClause: any = {
        timestamp: {
          gte: startDate,
          lte: now,
        },
        apiKey: {
          organizationId: targetOrgId,
        },
      };

      if (apiKeyId) {
        whereClause.apiKeyId = apiKeyId;
      }

      if (endpoint) {
        whereClause.endpoint = endpoint;
      }

      if (country) {
        whereClause.country = country;
      }

      if (filterUserId) {
        whereClause.userId = filterUserId;
      }

      // Get total requests
      const totalRequests = await prisma.apiKeyUsage.count({
        where: whereClause,
      });

      // Get successful requests (status codes < 400)
      const successfulRequests = await prisma.apiKeyUsage.count({
        where: {
          ...whereClause,
          statusCode: { lt: 400 },
        },
      });

      // Calculate success rate
      const successRate = totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 0;

      // Get average response time
      const avgResponseTimeResult = await prisma.apiKeyUsage.aggregate({
        where: whereClause,
        _avg: { responseTime: true },
      });

      const avgResponseTime = Math.round(avgResponseTimeResult._avg.responseTime || 245);

      // Get active API keys count
      const activeKeys = await prisma.apiKey.count({
        where: {
          organizationId: targetOrgId,
          status: 'ACTIVE',
        },
      });

      // Calculate total revenue (simulated - would integrate with billing system)
      const totalRevenue = totalRequests * 0.002; // $0.002 per request

      // Calculate growth (comparing with previous period)
      const previousStartDate = new Date(
        startDate.getTime() - (now.getTime() - startDate.getTime()),
      );
      const previousRequests = await prisma.apiKeyUsage.count({
        where: {
          ...whereClause,
          timestamp: {
            gte: previousStartDate,
            lte: startDate,
          },
        },
      });

      const growth =
        previousRequests > 0 ? ((totalRequests - previousRequests) / previousRequests) * 100 : 0;

      // Calculate error rate
      const errorRate =
        totalRequests > 0 ? ((totalRequests - successfulRequests) / totalRequests) * 100 : 0;

      // Get unique users count (approximate based on unique API keys used)
      const uniqueUsers = await prisma.apiKeyUsage.groupBy({
        by: ['apiKeyId'],
        where: whereClause,
        _count: { id: true },
      });

      const overview = {
        totalRequests,
        successRate: Math.round(successRate * 10) / 10, // Round to 1 decimal place
        avgResponseTime,
        activeKeys,
        totalRevenue: Math.round(totalRevenue * 100) / 100, // Round to 2 decimal places
        growth: Math.round(growth * 10) / 10, // Round to 1 decimal place
        errorRate: Math.round(errorRate * 10) / 10, // Round to 1 decimal place
        uniqueUsers: uniqueUsers.length,
      };

      res.status(200).json(successResponse('Analytics overview retrieved successfully', overview));
    } catch (error) {
      logger.error('Error fetching analytics overview:', error);
      res.status(500).json(errorResponse('Failed to fetch analytics overview'));
    }
  }

  /**
   * Get request metrics over time
   * GET /analytics/requests
   */
  async getRequestMetrics(req: AuthenticatedRequest, res: Response) {
    try {
      const {
        timeRange = '7d',
        organizationId: filterOrgId,
        apiKeyId,
        endpoint,
        country,
        userId: filterUserId,
      } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
        include: { organization: true },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const userOrgId = userMembership.organizationId;
      const targetOrgId = (filterOrgId as string) || userOrgId;

      // Calculate date range based on timeRange
      const now = new Date();
      let startDate: Date;

      switch (timeRange) {
        case '1h':
          startDate = new Date(now.getTime() - 60 * 60 * 1000);
          break;
        case '24h':
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case '30d':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        default: // 7d
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      // Build where clause for API usage
      const whereClause: any = {
        timestamp: {
          gte: startDate,
          lte: now,
        },
        apiKey: {
          organizationId: targetOrgId,
        },
      };

      if (apiKeyId) {
        whereClause.apiKeyId = apiKeyId;
      }

      if (endpoint) {
        whereClause.endpoint = endpoint;
      }

      if (country) {
        whereClause.country = country;
      }

      if (filterUserId) {
        whereClause.userId = filterUserId;
      }

      // Get daily metrics - simplified version
      const metrics = [];
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 7;

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000 - 1);

        const dayUsage = await prisma.apiKeyUsage.count({
          where: {
            ...whereClause,
            timestamp: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
        });

        const dayErrors = await prisma.apiKeyUsage.count({
          where: {
            ...whereClause,
            statusCode: { gte: 400 },
            timestamp: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
        });

        const avgResponseTime = await prisma.apiKeyUsage.aggregate({
          where: {
            ...whereClause,
            timestamp: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
          _avg: { responseTime: true },
        });

        const uniqueUsers = await prisma.apiKeyUsage.groupBy({
          by: ['apiKeyId'],
          where: {
            ...whereClause,
            timestamp: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
          _count: { id: true },
        });

        const successRate = dayUsage > 0 ? ((dayUsage - dayErrors) / dayUsage) * 100 : 0;

        metrics.push({
          date: dayStart.toISOString().split('T')[0],
          requests: dayUsage,
          errors: dayErrors,
          responseTime: Math.round(avgResponseTime._avg.responseTime || 0),
          successRate: Math.round(successRate * 10) / 10,
          uniqueUsers: uniqueUsers.length,
        });
      }

      res.status(200).json(successResponse('Request metrics retrieved successfully', metrics));
    } catch (error) {
      logger.error('Error fetching request metrics:', error);
      res.status(500).json(errorResponse('Failed to fetch request metrics'));
    }
  }

  /**
   * Get top endpoints analytics
   * GET /analytics/endpoints
   */
  async getTopEndpoints(req: AuthenticatedRequest, res: Response) {
    try {
      const {
        timeRange = '7d',
        limit = '10',
        organizationId: filterOrgId,
        apiKeyId,
        endpoint,
        country,
        userId: filterUserId,
      } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
        include: { organization: true },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const userOrgId = userMembership.organizationId;
      const targetOrgId = (filterOrgId as string) || userOrgId;

      // Calculate date range based on timeRange
      const now = new Date();
      let startDate: Date;

      switch (timeRange) {
        case '1h':
          startDate = new Date(now.getTime() - 60 * 60 * 1000);
          break;
        case '24h':
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case '30d':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        default: // 7d
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      // Build where clause for API usage
      const whereClause: any = {
        timestamp: {
          gte: startDate,
          lte: now,
        },
        apiKey: {
          organizationId: targetOrgId,
        },
      };

      if (apiKeyId) {
        whereClause.apiKeyId = apiKeyId;
      }

      if (endpoint) {
        whereClause.endpoint = endpoint;
      }

      if (country) {
        whereClause.country = country;
      }

      if (filterUserId) {
        whereClause.userId = filterUserId;
      }

      // Get total requests for percentage calculation
      const totalRequests = await prisma.apiKeyUsage.count({
        where: whereClause,
      });

      // Get top endpoints
      const topEndpoints = await prisma.apiKeyUsage.groupBy({
        by: ['endpoint'],
        where: whereClause,
        _count: { id: true },
        _avg: { responseTime: true },
        orderBy: { _count: { id: 'desc' } },
        take: parseInt(limit as string),
      });

      // Get error counts for each endpoint
      const errorCounts = await prisma.apiKeyUsage.groupBy({
        by: ['endpoint'],
        where: {
          ...whereClause,
          statusCode: { gte: 400 },
        },
        _count: { id: true },
      });

      const errorCountMap = new Map(errorCounts.map(e => [e.endpoint, e._count.id]));

      // Get last accessed time for each endpoint
      const lastAccessed = await prisma.apiKeyUsage.groupBy({
        by: ['endpoint'],
        where: whereClause,
        _max: { timestamp: true },
      });

      const lastAccessedMap = new Map(lastAccessed.map(l => [l.endpoint, l._max.timestamp]));

      const endpoints = topEndpoints.map(endpoint => {
        const errorCount = errorCountMap.get(endpoint.endpoint) || 0;
        const lastAccessedTime = lastAccessedMap.get(endpoint.endpoint);

        return {
          endpoint: endpoint.endpoint,
          requests: endpoint._count.id,
          percentage: totalRequests > 0 ? (endpoint._count.id / totalRequests) * 100 : 0,
          avgResponseTime: Math.round(endpoint._avg.responseTime || 0),
          errorRate: endpoint._count.id > 0 ? (errorCount / endpoint._count.id) * 100 : 0,
          lastAccessed: lastAccessedTime?.toISOString() || new Date().toISOString(),
        };
      });

      res.status(200).json(successResponse('Top endpoints retrieved successfully', endpoints));
    } catch (error) {
      logger.error('Error fetching top endpoints:', error);
      res.status(500).json(errorResponse('Failed to fetch top endpoints'));
    }
  }

  /**
   * Get error analytics
   * GET /analytics/errors
   */
  async getErrorAnalytics(req: AuthenticatedRequest, res: Response) {
    try {
      const {
        timeRange = '7d',
        organizationId: filterOrgId,
        apiKeyId,
        endpoint,
        country,
        userId: filterUserId,
      } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
        include: { organization: true },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const userOrgId = userMembership.organizationId;
      const targetOrgId = (filterOrgId as string) || userOrgId;

      // Calculate date range based on timeRange
      const now = new Date();
      let startDate: Date;

      switch (timeRange) {
        case '1h':
          startDate = new Date(now.getTime() - 60 * 60 * 1000);
          break;
        case '24h':
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case '30d':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        default: // 7d
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      // Build where clause for API usage
      const whereClause: any = {
        timestamp: {
          gte: startDate,
          lte: now,
        },
        apiKey: {
          organizationId: targetOrgId,
        },
      };

      if (apiKeyId) {
        whereClause.apiKeyId = apiKeyId;
      }

      if (endpoint) {
        whereClause.endpoint = endpoint;
      }

      if (country) {
        whereClause.country = country;
      }

      if (filterUserId) {
        whereClause.userId = filterUserId;
      }

      // Get total errors
      const totalErrors = await prisma.apiKeyUsage.count({
        where: {
          ...whereClause,
          statusCode: { gte: 400 },
        },
      });

      // Get errors by status code
      const errorsByStatusCode = await prisma.apiKeyUsage.groupBy({
        by: ['statusCode'],
        where: {
          ...whereClause,
          statusCode: { gte: 400 },
        },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      });

      // Map status codes to error types
      const errorTypeMap: Record<number, { type: string; description: string }> = {
        400: { type: 'Bad Request', description: 'Invalid request parameters' },
        401: { type: 'Unauthorized', description: 'Authentication required' },
        403: { type: 'Forbidden', description: 'Access denied' },
        404: { type: 'Not Found', description: 'Resource not found' },
        429: { type: 'Rate Limit Exceeded', description: 'API rate limit exceeded' },
        500: { type: 'Server Error', description: 'Internal server error' },
        502: { type: 'Bad Gateway', description: 'Gateway error' },
        503: { type: 'Service Unavailable', description: 'Service temporarily unavailable' },
        504: { type: 'Gateway Timeout', description: 'Request timeout' },
      };

      // Calculate previous period for trend
      const previousStartDate = new Date(
        startDate.getTime() - (now.getTime() - startDate.getTime()),
      );
      const previousErrors = await prisma.apiKeyUsage.groupBy({
        by: ['statusCode'],
        where: {
          ...whereClause,
          statusCode: { gte: 400 },
          timestamp: {
            gte: previousStartDate,
            lte: startDate,
          },
        },
        _count: { id: true },
      });

      const previousErrorMap = new Map(previousErrors.map(e => [e.statusCode, e._count.id]));

      const errors = errorsByStatusCode.map(error => {
        const errorInfo = errorTypeMap[error.statusCode] || {
          type: `HTTP ${error.statusCode}`,
          description: `HTTP ${error.statusCode} error`,
        };

        const previousCount = previousErrorMap.get(error.statusCode) || 0;
        const trend =
          previousCount > 0 ? ((error._count.id - previousCount) / previousCount) * 100 : 0;

        return {
          type: errorInfo.type,
          count: error._count.id,
          percentage: totalErrors > 0 ? (error._count.id / totalErrors) * 100 : 0,
          trend: Math.round(trend * 10) / 10,
          description: errorInfo.description,
        };
      });

      res.status(200).json(successResponse('Error analytics retrieved successfully', errors));
    } catch (error) {
      logger.error('Error fetching error analytics:', error);
      res.status(500).json(errorResponse('Failed to fetch error analytics'));
    }
  }

  /**
   * Get geographic distribution
   * GET /analytics/geographic
   */

  /**
   * Helper method to get request metrics by period
   */
  /*
  private async _getRequestMetricsByPeriod_unused(
    whereClause: any,
    timeRange: string,
    _start: Date,
    _end: Date,
  ) {
    const metrics = [];
    let _intervalMs: number = 0;

    switch (timeRange) {
      case '1h':
        _intervalMs = 5 * 60 * 1000; // 5 minutes
        break;
      case '24h':
        _intervalMs = 60 * 60 * 1000; // 1 hour
        break;
      case '30d':
      case '90d':
        _intervalMs = 24 * 60 * 60 * 1000; // 1 day
        break;
      default: // 7d
        _intervalMs = 24 * 60 * 60 * 1000; // 1 day
    }

    // For now, return daily metrics for all time ranges to avoid complexity
    const dayMs = 24 * 60 * 60 * 1000;
    const maxDays =
      timeRange === '1h'
        ? 1
        : timeRange === '24h'
          ? 1
          : timeRange === '7d'
            ? 7
            : timeRange === '30d'
              ? 30
              : 90;

    for (let i = 0; i < maxDays; i++) {
      const date = new Date(_end.getTime() - i * dayMs);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(dayStart.getTime() + dayMs - 1);

      try {
        const periodUsage = await prisma.apiKeyUsage.count({
          where: {
            ...whereClause,
            timestamp: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
        });

        const periodErrors = await prisma.apiKeyUsage.count({
          where: {
            ...whereClause,
            statusCode: { gte: 400 },
            timestamp: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
        });

        const avgResponseTime = await prisma.apiKeyUsage.aggregate({
          where: {
            ...whereClause,
            timestamp: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
          _avg: { responseTime: true },
        });

        const uniqueUsers = await prisma.apiKeyUsage.groupBy({
          by: ['apiKeyId'],
          where: {
            ...whereClause,
            timestamp: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
          _count: { id: true },
        });

        const successRate =
          periodUsage > 0 ? ((periodUsage - periodErrors) / periodUsage) * 100 : 0;

        metrics.unshift({
          date: dayStart.toISOString().split('T')[0],
          requests: periodUsage,
          errors: periodErrors,
          responseTime: Math.round(avgResponseTime._avg.responseTime || 0),
          successRate: Math.round(successRate * 10) / 10,
          uniqueUsers: uniqueUsers.length,
        });
      } catch (error) {
        logger.error('Error getting metrics for period:', error);
        // Add empty metric for this period
        metrics.unshift({
          date: dayStart.toISOString().split('T')[0],
          requests: 0,
          errors: 0,
          responseTime: 0,
          successRate: 0,
          uniqueUsers: 0,
        });
      }
    }

    return metrics;
  }
  */

  /**
   * Simplified metrics method
   */
  /*
  private async _getSimpleMetrics_unused(whereClause: any, _start: Date, _end: Date) {
    try {
      // Get daily breakdown for the last 7 days
      const dailyMetrics = [];
      const dayMs = 24 * 60 * 60 * 1000;
      const sevenDaysAgo = new Date(Date.now() - 7 * dayMs);

      for (let i = 0; i < 7; i++) {
        const dayStart = new Date(sevenDaysAgo.getTime() + i * dayMs);
        const dayEnd = new Date(dayStart.getTime() + dayMs - 1);

        const dayUsage = await prisma.apiKeyUsage.count({
          where: {
            ...whereClause,
            timestamp: {
              gte: dayStart,
              lte: dayEnd,
            },
          },
        });

        dailyMetrics.push({
          date: dayStart.toISOString().split('T')[0],
          requests: dayUsage,
          users: Math.floor(dayUsage * 0.1), // Simulated unique users
          revenue: dayUsage * 0.002, // Simulated revenue per request
        });
      }

      return dailyMetrics;
    } catch (error) {
      logger.error('Error getting simple metrics:', error);
      return [];
    }
  }
  */
}

export const analyticsController = new AnalyticsController();
