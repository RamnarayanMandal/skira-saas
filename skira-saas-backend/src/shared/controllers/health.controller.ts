import { Request, Response } from 'express';
import { prisma } from '../../lib/prisma';

export class HealthController {
  /**
   * Basic health check endpoint
   */
  static async healthCheck(_req: Request, res: Response) {
    try {
      // Check database connection
      await prisma.$queryRaw`SELECT 1`;

      const healthData = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env['NODE_ENV'] || 'development',
        version: process.env['npm_package_version'] || '1.0.0',
        database: 'connected',
        memory: {
          used: Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 100) / 100,
          total: Math.round((process.memoryUsage().heapTotal / 1024 / 1024) * 100) / 100,
        },
      };

      res.status(200).json(healthData);
    } catch (error) {
      console.error('Health check failed:', error);

      const errorData = {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env['NODE_ENV'] || 'development',
        version: process.env['npm_package_version'] || '1.0.0',
        database: 'disconnected',
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      res.status(503).json(errorData);
    }
  }

  /**
   * Detailed health check with more system information
   */
  static async detailedHealthCheck(_req: Request, res: Response) {
    try {
      // Check database connection
      await prisma.$queryRaw`SELECT 1`;

      const healthData = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env['NODE_ENV'] || 'development',
        version: process.env['npm_package_version'] || '1.0.0',
        system: {
          platform: process.platform,
          arch: process.arch,
          nodeVersion: process.version,
          cpuUsage: process.cpuUsage(),
          memoryUsage: process.memoryUsage(),
        },
        database: {
          status: 'connected',
          url: process.env['DATABASE_URL'] ? 'configured' : 'not configured',
        },
        services: {
          prisma: 'operational',
        },
      };

      res.status(200).json(healthData);
    } catch (error) {
      console.error('Detailed health check failed:', error);

      const errorData = {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env['NODE_ENV'] || 'development',
        version: process.env['npm_package_version'] || '1.0.0',
        system: {
          platform: process.platform,
          arch: process.arch,
          nodeVersion: process.version,
        },
        database: {
          status: 'disconnected',
          error: error instanceof Error ? error.message : 'Unknown error',
        },
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      res.status(503).json(errorData);
    }
  }

  /**
   * Ready check - indicates if the service is ready to receive traffic
   */
  static async readyCheck(_req: Request, res: Response) {
    try {
      // Check if all critical services are available
      await prisma.$queryRaw`SELECT 1`;

      res.status(200).json({
        status: 'ready',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Ready check failed:', error);

      res.status(503).json({
        status: 'not ready',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Live check - indicates if the service is alive
   */
  static async liveCheck(_req: Request, res: Response) {
    res.status(200).json({
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  }
}

// Export individual functions for backwards compatibility
export const healthCheckController = HealthController.healthCheck;
export const detailedHealthCheckController = HealthController.detailedHealthCheck;
export const readyCheckController = HealthController.readyCheck;
export const liveCheckController = HealthController.liveCheck;
