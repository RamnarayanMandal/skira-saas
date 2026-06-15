/**
 * @fileoverview Middlewares Central Export
 * @description Central export point for all application middlewares with organized imports
 *
 * Folder Structure:
 * - auth/      - Authentication and authorization middlewares
 * - security/  - Security, rate limiting, and protection middlewares
 * - logging/   - Logging and monitoring middlewares
 * - validation/ - Input validation and sanitization middlewares
 * - error.middleware.ts - Global error handling (root level)
 */

// === AUTHENTICATION MIDDLEWARES ===
export * from './auth';

// === SECURITY MIDDLEWARES ===
export * from './security';

// === LOGGING MIDDLEWARES ===
export * from './logging';

// === VALIDATION MIDDLEWARES ===
export * from './validation';

// === ERROR HANDLING MIDDLEWARE (Root Level) ===
export { errorMiddleware } from './error.middleware';

// === GROUPED EXPORTS FOR CONVENIENCE ===

// Authentication group
export { authMiddleware, rbacMiddleware } from './auth';

// Security group
export {
  ipSecurityMiddleware,
  cspMiddleware,
  httpsRedirectMiddleware,
  requestFingerprintMiddleware,
  requestValidationMiddleware,
  requestSizeLimiter,
  apiKeyMiddleware,
  requestDelayMiddleware,
  authRateLimit,
  otpGenerateRateLimit,
  otpVerifyRateLimit,
  apiRateLimit,
  sensitiveOperationRateLimit,
  strictRateLimit,
} from './security';

// Logging group
export {
  loggingMiddleware,
  errorLoggingMiddleware,
  securityLoggingMiddleware,
  performanceLoggingMiddleware,
} from './logging';

// Validation group
export { validate } from './validation';

// === TYPE EXPORTS ===
export type { AuthenticatedRequest } from './auth';
