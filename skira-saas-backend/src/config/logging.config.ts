import express from 'express';
import { systemLogger } from '../lib/logger';
import {
  loggingMiddleware,
  errorLoggingMiddleware,
  securityLoggingMiddleware,
  performanceLoggingMiddleware,
} from '../shared/middlewares/logging';
import { envConfig } from './environment.config';

/**
 * Configure logging for the Express application
 */
export const configureLogging = (app: express.Application): void => {
  systemLogger.info('Configuring application logging middleware');

  // 1. Security logging middleware (should be early in the chain)
  if (envConfig.middleware.enableRequestLogging) {
    app.use(securityLoggingMiddleware);
  }

  // 2. Performance monitoring middleware
  if (envConfig.logging.enableMetrics) {
    app.use(performanceLoggingMiddleware);
  }

  // 3. Request/Response logging middleware
  if (envConfig.middleware.enableRequestLogging) {
    app.use(
      loggingMiddleware({
        category: require('../lib/logger').LogCategory.API,
        logBody: envConfig.middleware.enableBodyLogging,
        logQuery: true,
        logHeaders: envConfig.middleware.enableHeaderLogging,
        excludeHealthChecks: true,
        logLevel: envConfig.logging.level === 'debug' ? 'debug' : 'info',
      }),
    );
  }

  systemLogger.info('Logging middleware configured successfully');
};

/**
 * Configure error logging (should be added after all routes)
 */
export const configureErrorLogging = (app: express.Application): void => {
  systemLogger.info('Configuring error logging middleware');

  // Error logging middleware should be last
  app.use(errorLoggingMiddleware);

  // Global error handler with logging
  app.use(
    (error: Error, req: express.Request, res: express.Response, _next: express.NextFunction) => {
      const logger = req.logger || require('../lib/logger').createRequestLogger(req);

      // Log the error with full context
      logger.error('Unhandled application error', error, {
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode || 500,
        userAgent: req.get('User-Agent') || '',
        ipAddress: req.ip || req.socket.remoteAddress || '',
      });

      // Don't expose internal errors in production
      if (process.env['NODE_ENV'] === 'production') {
        res.status(500).json({
          success: false,
          message: 'Internal server error',
        });
      } else {
        res.status(500).json({
          success: false,
          message: error.message,
          stack: error.stack,
        });
      }
    },
  );

  systemLogger.info('Error logging middleware configured successfully');
};

/**
 * Log application startup information
 */
export const logApplicationStartup = (port: number | string): void => {
  const startupInfo = {
    port,
    nodeEnv: process.env['NODE_ENV'] || 'development',
    logLevel: process.env['LOG_LEVEL'] || 'info',
    version: process.env['npm_package_version'] || '1.0.0',
    hostname: process.env['HOSTNAME'] || 'localhost',
    pid: process.pid,
  };

  systemLogger.info('🚀 Skira Backend API Server Starting', {
    metadata: startupInfo,
  });

  // Log environment-specific information
  if (process.env['NODE_ENV'] === 'production') {
    systemLogger.info('Production mode: Structured JSON logging enabled');
  } else {
    systemLogger.info('Development mode: Pretty printing enabled');
  }

  // Log configured services
  const configuredServices = [];

  if (process.env['MSG91_AUTH_KEY']) {
    configuredServices.push('SMS (MSG91)');
  }

  if (process.env['SMTP_HOST']) {
    configuredServices.push('Email (SMTP)');
  }

  if (process.env['FCM_SERVER_KEY']) {
    configuredServices.push('Push Notifications (FCM)');
  }

  if (configuredServices.length > 0) {
    systemLogger.info('External services configured', {
      metadata: { services: configuredServices },
    });
  }
};

/**
 * Log graceful shutdown
 */
export const logGracefulShutdown = (signal: string): void => {
  systemLogger.info('Received shutdown signal', {
    metadata: { signal },
  });
  systemLogger.info('Initiating graceful shutdown...');
};

/**
 * Log shutdown complete
 */
export const logShutdownComplete = (): void => {
  systemLogger.info('👋 Skira Backend API Server shutdown complete');
};

/**
 * Configure process-level logging
 */
export const configureProcessLogging = (): void => {
  // Handle uncaught exceptions
  process.on('uncaughtException', (error: Error) => {
    systemLogger.fatal('Uncaught Exception', error);
    process.exit(1);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason: any, _promise: Promise<any>) => {
    systemLogger.fatal('Unhandled Promise Rejection', reason, {
      metadata: { promiseState: 'rejected' },
    });
    process.exit(1);
  });

  // Handle graceful shutdowns
  process.on('SIGTERM', () => logGracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => logGracefulShutdown('SIGINT'));

  systemLogger.info('Process-level logging configured');
};
