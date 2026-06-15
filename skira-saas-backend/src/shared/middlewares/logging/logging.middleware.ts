import { Request, Response, NextFunction } from 'express';
import { createRequestLogger, LogCategory, Logger } from '../../../lib/logger';

// Extend Request to include logger
declare global {
  namespace Express {
    interface Request {
      logger: Logger;
      startTime: number;
    }
  }
}

interface LoggingMiddlewareOptions {
  category?: LogCategory;
  logBody?: boolean;
  logQuery?: boolean;
  logHeaders?: boolean;
  excludePaths?: string[];
  excludeHealthChecks?: boolean;
  logLevel?: 'debug' | 'info';
}

/**
 * Express middleware for automatic request/response logging
 */
export const loggingMiddleware = (options: LoggingMiddlewareOptions = {}) => {
  const {
    category = LogCategory.API,
    logBody = false,
    logQuery = true,
    logHeaders = false,
    excludePaths = [],
    excludeHealthChecks = true,
    logLevel = 'info',
  } = options;

  // Default health check paths to exclude
  const defaultExcludePaths = excludeHealthChecks
    ? [
      '/health',
      '/api/v1/auth/health',
      '/api/v1/users/health',
      '/api/v1/notifications/health',
      '/favicon.ico',
      '/robots.txt',
    ]
    : [];

  const allExcludePaths = [...defaultExcludePaths, ...excludePaths];

  return (req: Request, res: Response, next: NextFunction): void => {
    // Skip logging for excluded paths
    if (allExcludePaths.some(path => req.path === path || req.originalUrl === path)) {
      return next();
    }

    // Record start time for response time calculation
    req.startTime = Date.now();

    // Create request-scoped logger
    req.logger = createRequestLogger(req, category);

    // Prepare request context
    const requestContext = {
      method: req.method,
      url: req.originalUrl,
      userAgent: req.get('User-Agent'),
      ipAddress: req.ip || req.socket.remoteAddress,
      ...(logQuery && Object.keys(req.query).length > 0 && { query: req.query }),
      ...(logHeaders && { headers: sanitizeHeaders(req.headers) }),
      ...(logBody && req.body && { body: sanitizeBody(req.body) }),
    };

    // Log incoming request
    if (logLevel === 'debug') {
      req.logger.debug('Incoming Request', requestContext);
    } else {
      req.logger.info('Incoming Request', {
        method: req.method,
        url: req.originalUrl,
        userAgent: req.get('User-Agent') || undefined,
        ipAddress: requestContext.ipAddress,
      });
    }

    // Capture the original res.end to log response
    const originalEnd = res.end;
    res.end = function (chunk?: any, encoding?: any, cb?: any): Response {
      const responseTime = Date.now() - req.startTime;
      const statusCode = res.statusCode;

      // Determine log level based on status code
      let responseLogLevel: 'error' | 'warn' | 'info';
      if (statusCode >= 500) {
        responseLogLevel = 'error';
      } else if (statusCode >= 400) {
        responseLogLevel = 'warn';
      } else {
        responseLogLevel = 'info';
      }

      // Log response
      req.logger[responseLogLevel]('Response Sent', {
        method: req.method,
        url: req.originalUrl,
        statusCode,
        responseTime,
        metadata: {
          contentLength: res.get('Content-Length') || 0,
        },
      });

      // Call original end method
      return originalEnd.call(this, chunk, encoding, cb);
    };

    next();
  };
};

/**
 * Sanitize headers to remove sensitive information
 */
function sanitizeHeaders(headers: any): any {
  const sanitized = { ...headers };
  const sensitiveHeaders = [
    'authorization',
    'cookie',
    'x-api-key',
    'x-auth-token',
    'x-access-token',
  ];

  sensitiveHeaders.forEach(header => {
    if (sanitized[header]) {
      sanitized[header] = '[REDACTED]';
    }
  });

  return sanitized;
}

/**
 * Sanitize request body to remove sensitive information
 */
function sanitizeBody(body: any): any {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const sanitized = { ...body };
  const sensitiveFields = [
    'password',
    'confirmPassword',
    'oldPassword',
    'newPassword',
    'otp',
    'token',
    'accessToken',
    'refreshToken',
    'apiKey',
    'secret',
    'creditCard',
    'cvv',
    'ssn',
  ];

  // Recursively sanitize nested objects
  const sanitizeObject = (obj: any): any => {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }

    const result = Array.isArray(obj) ? [] : {};

    for (const [key, value] of Object.entries(obj)) {
      const lowerKey = key.toLowerCase();

      if (sensitiveFields.some(field => lowerKey.includes(field))) {
        (result as any)[key] = '[REDACTED]';
      } else if (typeof value === 'object' && value !== null) {
        (result as any)[key] = sanitizeObject(value);
      } else {
        (result as any)[key] = value;
      }
    }

    return result;
  };

  return sanitizeObject(sanitized);
}

/**
 * Error logging middleware - should be used after all routes
 */
export const errorLoggingMiddleware = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const logger = req.logger || createRequestLogger(req);

  const errorContext = {
    method: req.method,
    url: req.originalUrl,
    statusCode: res.statusCode || 500,
    userAgent: req.get('User-Agent') || undefined,
    ipAddress: req.ip || req.socket.remoteAddress || undefined,
    responseTime: req.startTime ? Date.now() - req.startTime : undefined,
  };

  // Log the error
  logger.error('Request Error', error, errorContext);

  next(error);
};

/**
 * Security event logging middleware
 */
export const securityLoggingMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  const logger = req.logger || createRequestLogger(req, LogCategory.SECURITY);

  // Log suspicious patterns
  const suspiciousPatterns = [
    /\.\.\//, // Path traversal
    /<script/i, // XSS attempts
    /union.*select/i, // SQL injection
    /exec\s*\(/i, // Code injection
    /javascript:/i, // JavaScript injection
    /data:.*base64/i, // Base64 data URLs
  ];

  const checkForSuspiciousContent = (content: string): boolean => {
    return suspiciousPatterns.some(pattern => pattern.test(content));
  };

  // Check URL for suspicious patterns
  if (checkForSuspiciousContent(req.originalUrl)) {
    logger.security('Suspicious URL pattern detected', {
      url: req.originalUrl,
      method: req.method,
      ipAddress: req.ip || req.socket.remoteAddress || undefined,
      userAgent: req.get('User-Agent') || undefined,
    });
  }

  // Check query parameters
  for (const [key, value] of Object.entries(req.query)) {
    if (typeof value === 'string' && checkForSuspiciousContent(value)) {
      logger.security('Suspicious query parameter detected', {
        parameter: key,
        value: value.substring(0, 100),
        url: req.originalUrl,
        method: req.method,
        ipAddress: req.ip || req.socket.remoteAddress || undefined,
      });
    }
  }

  // Check request body for suspicious content
  if (req.body && typeof req.body === 'object') {
    const bodyString = JSON.stringify(req.body);
    if (checkForSuspiciousContent(bodyString)) {
      logger.security('Suspicious request body detected', {
        url: req.originalUrl,
        method: req.method,
        ipAddress: req.ip || req.socket.remoteAddress || undefined,
        bodySize: bodyString.length,
      });
    }
  }

  next();
};

/**
 * Performance monitoring middleware
 */
export const performanceLoggingMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  req.startTime = Date.now();

  // Monitor slow requests
  const originalEnd = res.end;
  res.end = function (chunk?: any, encoding?: any, cb?: any): Response {
    const responseTime = Date.now() - req.startTime;
    const slowRequestThreshold = parseInt(process.env['SLOW_REQUEST_THRESHOLD'] || '1000'); // 1 second default

    if (responseTime > slowRequestThreshold) {
      const logger = req.logger || createRequestLogger(req, LogCategory.PERFORMANCE);
      logger.warn('Slow Request Detected', {
        method: req.method,
        url: req.originalUrl,
        responseTime,
        statusCode: res.statusCode,
        threshold: slowRequestThreshold,
      });
    }

    return originalEnd.call(this, chunk, encoding, cb);
  };

  next();
};
