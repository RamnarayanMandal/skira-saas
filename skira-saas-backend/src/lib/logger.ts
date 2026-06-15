import pino from 'pino';
import { Request, Response } from 'express';

// Define log levels
export enum LogLevel {
  TRACE = 'trace',
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  FATAL = 'fatal',
}

// Define log categories for better organization
export enum LogCategory {
  AUTH = 'auth',
  USER = 'user',
  NOTIFICATION = 'notification',
  DATABASE = 'database',
  SECURITY = 'security',
  API = 'api',
  SYSTEM = 'system',
  EXTERNAL = 'external',
  PERFORMANCE = 'performance',
}

// Define log context interface
export interface LogContext {
  userId?: string | undefined;
  sessionId?: string | undefined;
  requestId?: string | undefined;
  ipAddress?: string | undefined;
  userAgent?: string | undefined;
  method?: string | undefined;
  url?: string | undefined;
  statusCode?: number | undefined;
  responseTime?: number | undefined;
  category?: LogCategory | undefined;
  metadata?: Record<string, any> | undefined;
  // Additional fields for specific logging scenarios
  operation?: string | undefined;
  duration?: number | undefined;
  query?: string | undefined;
  event?: string | undefined;
  service?: string | undefined;
  // Organization-related fields
  organizationId?: string | undefined;
  organizationName?: string | undefined;
  // Other context fields
  pagination?: any;
  email?: string | undefined;
  error?: string | undefined;
  parameter?: string | undefined;
  value?: string | undefined;
  bodySize?: number | undefined;
  threshold?: number | undefined;
  mobile?: string | undefined;
  // Additional enterprise context fields
  creatorId?: string | undefined;
  updateFields?: any;
  inviterUserId?: string | undefined;
  period?: any;
  projectName?: string | undefined;
  name?: string | undefined;
  role?: string | undefined;
  projectId?: string | undefined;
  inviterId?: string | undefined;
  // Additional enterprise features
  features?: string | undefined;
  inviteeEmail?: string | undefined;
  environment?: string | undefined;
  customMessage?: boolean | undefined;
  // System-level fields
  signal?: string | undefined;
  port?: number | undefined;
  architecture?: string | undefined;
  timestamp?: string | undefined;
  uptime?: number | undefined;
  data?: any;
  // Additional fields for audit and logging
  action?: string | undefined;
  resource?: string | undefined;
  resourceId?: string | undefined;
  tableName?: string | undefined;
  recordId?: string | undefined;
  invitationId?: string | undefined;
  cancelledBy?: string | undefined;
  resentBy?: string | undefined;
  cleanedCount?: number | undefined;
  path?: string | undefined;
  module?: string | undefined;
  config?: any | undefined;
  subscriptionId?: string | undefined;
  changesCount?: number | undefined;
  version?: number | undefined;
  changedBy?: string | undefined;
  token?: string | undefined;
  cleanedMobile?: string | undefined;
  result?: any | undefined;
  template?: string | undefined;
  // Additional fields for specific services
  templateId?: string | undefined;
  templateName?: string | undefined;
  messageId?: string | undefined;
  batchSize?: number | undefined;
  totalEmails?: number | undefined;
  provider?: string | undefined;
  paymentId?: string | undefined;
  webhookId?: string | undefined;
  workflowId?: string | undefined;
  // Additional fields for configuration and middleware
  details?: any | undefined;
  origin?: string | undefined;
  allowOrigin?: string | undefined;
  origins?: string[] | undefined;
  mode?: string | undefined;
  bodyLimit?: string | undefined;
  providerCount?: number | undefined;
  message?: string | undefined;
  severity?: string | undefined;
  oauthEnabled?: boolean | undefined;
  missingVariables?: string[] | undefined;
  warnings?: string[] | undefined;
  host?: string | undefined;
  userIds?: string[] | undefined;
  // Additional fields for specific contexts
  ip?: string | undefined;
  requestHeaders?: any | undefined;
  allowMethods?: string[] | undefined;
  providers?: string[] | undefined;
  // Additional fields for middleware and validation
  forwardedFor?: string | undefined;
  validation?: any | undefined;
  trustProxy?: any | undefined;
  allowHeaders?: string[] | undefined;
  // Additional fields for auth and user context
  hasFullName?: boolean | undefined;
  identifier?: string | undefined;
  memberId?: string | undefined;
  totalFailed?: number | undefined;
  totalSent?: number | undefined;
  totalCost?: number | undefined;
  averageDeliveryTime?: number | undefined;
  processed?: number | undefined;
  failed?: number | undefined;
  sent?: number | undefined;
  hasEmail?: boolean | undefined;
  expiresIn?: number | undefined;
  otpSent?: boolean | undefined;
}

// Create base logger configuration
const createBaseLogger = () => {
  const isDevelopment = process.env['NODE_ENV'] !== 'production';
  const logLevel = process.env['LOG_LEVEL'] || (isDevelopment ? 'debug' : 'info');

  const baseConfig = {
    level: logLevel,
    formatters: {
      level: (label: string) => {
        return { level: label.toUpperCase() };
      },
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    base: {
      pid: process.pid,
      hostname: process.env['HOSTNAME'] || 'unknown',
      service: 'skira-backend',
      version: process.env['npm_package_version'] || '1.0.0',
    },
  };

  // Development configuration with pretty printing
  if (isDevelopment) {
    return pino({
      ...baseConfig,
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
          ignore: 'pid,hostname,service,version',
          messageFormat: '[{category}] {msg}',
          errorLikeObjectKeys: ['err', 'error'],
        },
      },
    });
  }

  // Production configuration - structured JSON logs
  return pino(baseConfig);
};

// Create the main logger instance
const baseLogger = createBaseLogger();

// Logger class with category support and context
export class Logger {
  private logger: pino.Logger;
  private readonly defaultContext: LogContext;

  constructor(category: LogCategory, defaultContext: LogContext = {}) {
    this.logger = baseLogger.child({ category });
    this.defaultContext = { category, ...defaultContext };
  }

  // Create child logger with additional context
  child(context: LogContext): Logger {
    const newLogger = new Logger(this.defaultContext.category!, {
      ...this.defaultContext,
      ...context,
    });
    newLogger.logger = this.logger.child(context);
    return newLogger;
  }

  // Trace level logging
  trace(message: string, context?: LogContext): void {
    this.log(LogLevel.TRACE, message, context);
  }

  // Debug level logging
  debug(message: string, context?: LogContext): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  // Info level logging
  info(message: string, context?: LogContext): void {
    this.log(LogLevel.INFO, message, context);
  }

  // Warning level logging
  warn(message: string, context?: LogContext): void {
    this.log(LogLevel.WARN, message, context);
  }

  // Error level logging
  error(message: string, error?: any, context?: LogContext): void {
    const logContext = { ...this.defaultContext, ...context };

    if (error instanceof Error) {
      this.logger.error(
        {
          ...logContext,
          err: {
            name: error.name,
            message: error.message,
            stack: error.stack,
          },
        },
        message,
      );
    } else if (error) {
      this.logger.error(
        {
          ...logContext,
          error: error,
        },
        message,
      );
    } else {
      this.logger.error(logContext, message);
    }
  }

  // Fatal level logging
  fatal(message: string, error?: any, context?: LogContext): void {
    const logContext = { ...this.defaultContext, ...context };

    if (error instanceof Error) {
      this.logger.fatal(
        {
          ...logContext,
          err: {
            name: error.name,
            message: error.message,
            stack: error.stack,
          },
        },
        message,
      );
    } else if (error) {
      this.logger.fatal(
        {
          ...logContext,
          error: error,
        },
        message,
      );
    } else {
      this.logger.fatal(logContext, message);
    }
  }

  // Generic log method
  private log(level: LogLevel, message: string, context?: LogContext): void {
    const logContext = { ...this.defaultContext, ...context };
    this.logger[level](logContext, message);
  }

  // Performance logging
  perf(operation: string, duration: number, context?: LogContext): void {
    this.info(`Performance: ${operation} took ${duration}ms`, {
      ...context,
      operation,
      duration,
      category: LogCategory.PERFORMANCE,
    });
  }

  // API request logging
  apiRequest(req: Request, context?: LogContext): void {
    this.info('API Request', {
      ...context,
      method: req.method,
      url: req.originalUrl,
      userAgent: req.get('User-Agent') || undefined,
      ipAddress: req.ip || req.socket.remoteAddress || undefined,
      category: LogCategory.API,
    });
  }

  // API response logging
  apiResponse(req: Request, res: Response, responseTime: number, context?: LogContext): void {
    const level = res.statusCode >= 400 ? LogLevel.WARN : LogLevel.INFO;

    this.log(level, 'API Response', {
      ...context,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      responseTime,
      category: LogCategory.API,
    });
  }

  // Database operation logging
  dbQuery(query: string, duration: number, context?: LogContext): void {
    this.debug('Database Query', {
      ...context,
      query: query.substring(0, 200) + (query.length > 200 ? '...' : ''),
      duration,
      category: LogCategory.DATABASE,
    });
  }

  // Security event logging
  security(event: string, context?: LogContext): void {
    this.warn(`Security Event: ${event}`, {
      ...context,
      event,
      category: LogCategory.SECURITY,
    });
  }

  // Authentication logging
  auth(event: string, userId?: string, context?: LogContext): void {
    this.info(`Auth: ${event}`, {
      ...context,
      userId: userId || undefined,
      event,
      category: LogCategory.AUTH,
    });
  }

  // External service logging
  external(service: string, operation: string, duration?: number, context?: LogContext): void {
    this.info(`External: ${service} - ${operation}`, {
      ...context,
      service,
      operation,
      duration: duration || undefined,
      category: LogCategory.EXTERNAL,
    });
  }
}

// Create category-specific logger instances
export const createCategoryLogger = (category: LogCategory, context?: LogContext): Logger => {
  return new Logger(category, context);
};

// Pre-configured logger instances for common categories
export const authLogger = createCategoryLogger(LogCategory.AUTH);
export const userLogger = createCategoryLogger(LogCategory.USER);
export const notificationLogger = createCategoryLogger(LogCategory.NOTIFICATION);
export const databaseLogger = createCategoryLogger(LogCategory.DATABASE);
export const securityLogger = createCategoryLogger(LogCategory.SECURITY);
export const apiLogger = createCategoryLogger(LogCategory.API);
export const systemLogger = createCategoryLogger(LogCategory.SYSTEM);
export const externalLogger = createCategoryLogger(LogCategory.EXTERNAL);
export const performanceLogger = createCategoryLogger(LogCategory.PERFORMANCE);

// Default logger for general use
export const logger = createCategoryLogger(LogCategory.SYSTEM);

// Export the base pino logger for direct access if needed
export { baseLogger };

// Helper function to create request-scoped logger
export const createRequestLogger = (
  req: Request,
  category: LogCategory = LogCategory.API,
): Logger => {
  const requestId =
    (req.headers['x-request-id'] as string) ||
    (req.headers['x-correlation-id'] as string) ||
    Math.random().toString(36).substring(2, 15);

  return createCategoryLogger(category, {
    requestId,
    method: req.method,
    url: req.originalUrl,
    ipAddress: req.ip || req.socket.remoteAddress || undefined,
    userAgent: req.get('User-Agent') || undefined,
  });
};

// Helper function for timing operations
export const withTiming = async <T>(
  logger: Logger,
  operation: string,
  fn: () => Promise<T>,
): Promise<T> => {
  const start = Date.now();
  logger.debug(`Starting: ${operation}`);

  try {
    const result = await fn();
    const duration = Date.now() - start;
    logger.perf(operation, duration);
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    logger.error(`Failed: ${operation} (${duration}ms)`, error);
    throw error;
  }
};
