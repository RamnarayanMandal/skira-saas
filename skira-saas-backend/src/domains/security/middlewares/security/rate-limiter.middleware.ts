import { rateLimit } from 'express-rate-limit';
import { Config } from '../../../../config';
import { envConfig, isDevelopment } from '../../../../config/environment.config';
import { Request, Response, NextFunction } from 'express';

/**
 * Create a conditional rate limiter that respects environment configuration
 */
const createConditionalRateLimit = (rateLimitConfig: any) => {
  const limiter = rateLimit(rateLimitConfig);

  return (req: Request, res: Response, next: NextFunction) => {
    // Skip rate limiting in development if disabled
    if (isDevelopment() && !envConfig.security.enableRateLimiting) {
      return next();
    }

    // Apply rate limiting in production or when enabled in development
    return limiter(req, res, next);
  };
};

/**
 * Rate limiter for OTP generation with progressive delays
 * Allows 5 requests per 15 minutes per IP (disabled in development unless configured)
 */
export const otpGenerateRateLimit = createConditionalRateLimit({
  windowMs: Config.RATE_LIMIT_WINDOW_MS,
  max: Config.RATE_LIMIT_OTP_MAX,
  message: {
    success: false,
    message: 'Too many OTP requests from this IP, please try again later.',
    retryAfter: Math.ceil(Config.RATE_LIMIT_WINDOW_MS / 1000),
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  // Use default keyGenerator for proper IPv6 handling
});

/**
 * Rate limiter for OTP verification with account lockout protection
 * Allows 10 requests per 15 minutes per IP (disabled in development unless configured)
 */
export const otpVerifyRateLimit = createConditionalRateLimit({
  windowMs: Config.RATE_LIMIT_WINDOW_MS,
  max: 10,
  message: {
    success: false,
    message: 'Too many verification attempts from this IP, please try again later.',
    retryAfter: Math.ceil(Config.RATE_LIMIT_WINDOW_MS / 1000),
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  // Use default keyGenerator for proper IPv6 handling
});

/**
 * Strict rate limiter for authentication endpoints
 * Allows 20 requests per 15 minutes per IP (disabled in development unless configured)
 */
export const authRateLimit = createConditionalRateLimit({
  windowMs: Config.RATE_LIMIT_WINDOW_MS,
  max: 20,
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP, please try again later.',
    retryAfter: Math.ceil(Config.RATE_LIMIT_WINDOW_MS / 1000),
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful auth attempts
});

/**
 * General API rate limiter with higher limits
 * Allows configurable requests per window
 */
export const apiRateLimit = rateLimit({
  windowMs: Config.RATE_LIMIT_WINDOW_MS,
  max: Config.RATE_LIMIT_MAX_REQUESTS,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    retryAfter: Math.ceil(Config.RATE_LIMIT_WINDOW_MS / 1000),
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Very strict rate limiter for sensitive operations
 */
export const sensitiveOperationRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Only 5 sensitive operations per hour
  message: {
    success: false,
    message: 'Too many sensitive operations from this IP, please try again later.',
    retryAfter: 3600,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Strict rate limiter for sensitive operations
 * Allows 3 requests per 5 minutes per IP
 */
export const strictRateLimit = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 3, // limit each IP to 3 requests per windowMs
  message: {
    success: false,
    message: 'Too many attempts from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * General rate limiter middleware for API routes
 * Uses the standard API rate limit configuration
 */
export const rateLimiterMiddleware = apiRateLimit;
