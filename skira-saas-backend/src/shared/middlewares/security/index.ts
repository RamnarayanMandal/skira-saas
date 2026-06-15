/**
 * Security Middlewares - Re-export from domain locations
 */

// Re-export security middleware from security domain
export * from '../../../domains/security/middlewares/security/rate-limiter.middleware';
export * from '../../../domains/security/middlewares/security/security.middleware';

// Additional re-exports for backwards compatibility
export {
  apiRateLimit,
  authRateLimit,
  otpGenerateRateLimit,
  otpVerifyRateLimit,
  sensitiveOperationRateLimit,
  strictRateLimit,
  rateLimiterMiddleware,
} from '../../../domains/security/middlewares/security/rate-limiter.middleware';
