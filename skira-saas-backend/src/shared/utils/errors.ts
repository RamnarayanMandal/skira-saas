/**
 * Custom Error Classes
 *
 * Enterprise-level error handling with proper error codes and context
 */

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;
  public readonly isOperational: boolean;
  public readonly context?: Record<string, any>;

  constructor(
    message: string,
    statusCode: number = 500,
    errorCode: string = 'INTERNAL_ERROR',
    context?: Record<string, any>,
  ) {
    super(message);

    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;
    this.context = context || {};

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class ApiError extends AppError {
  constructor(message: string, statusCode: number = 500, context?: Record<string, any>) {
    super(message, statusCode, 'API_ERROR', context);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, context?: Record<string, any>) {
    super(message, 400, 'VALIDATION_ERROR', context);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required', context?: Record<string, any>) {
    super(message, 401, 'AUTHENTICATION_ERROR', context);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Insufficient permissions', context?: Record<string, any>) {
    super(message, 403, 'AUTHORIZATION_ERROR', context);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource', context?: Record<string, any>) {
    super(`${resource} not found`, 404, 'NOT_FOUND', context);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, context?: Record<string, any>) {
    super(message, 409, 'CONFLICT_ERROR', context);
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded', context?: Record<string, any>) {
    super(message, 429, 'RATE_LIMIT_ERROR', context);
  }
}

export class ExternalServiceError extends AppError {
  constructor(service: string, message: string, context?: Record<string, any>) {
    super(`${service}: ${message}`, 502, 'EXTERNAL_SERVICE_ERROR', context);
  }
}

// Error factory functions for common scenarios
export const Errors = {
  invalidCredentials: () => new AuthenticationError('Invalid credentials'),
  sessionExpired: () => new AuthenticationError('Session expired'),
  insufficientPermissions: (permission?: string) =>
    new AuthorizationError(permission ? `Permission required: ${permission}` : undefined),
  userNotFound: () => new NotFoundError('User'),
  organizationNotFound: () => new NotFoundError('Organization'),
  apiKeyNotFound: () => new NotFoundError('API Key'),
  projectNotFound: () => new NotFoundError('Project'),
  memberNotFound: () => new NotFoundError('Member'),
  duplicateResource: (resource: string) => new ConflictError(`${resource} already exists`),
  quotaExceeded: (quota: string) => new RateLimitError(`${quota} quota exceeded`),
  invalidInput: (field: string) => new ValidationError(`Invalid ${field}`),
  requiredField: (field: string) => new ValidationError(`${field} is required`),
  operationFailed: (operation: string, reason?: string) =>
    new AppError(`${operation} failed${reason ? `: ${reason}` : ''}`),
};
