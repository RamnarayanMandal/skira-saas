import { Request, Response, NextFunction } from 'express';
import { Config } from '../../../../config';
import { systemLogger } from '../../../../lib/logger';

/**
 * IP Whitelist/Blacklist Security Middleware
 */
export const ipSecurityMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const clientIp = req.ip || req.socket.remoteAddress;

  // In production, implement IP whitelist/blacklist from database
  const blacklistedIPs = process.env['BLACKLISTED_IPS']?.split(',') || [];

  if (blacklistedIPs.includes(clientIp || '')) {
    res.status(403).json({
      success: false,
      message: 'Access denied',
      code: 'IP_BLACKLISTED',
    });
    return;
  }

  // Log suspicious activity
  if (Config.NODE_ENV === 'production') {
    systemLogger.info('API Access detected', {
      ip: clientIp,
      method: req.method,
      path: req.path,
    });
  }

  next();
};

/**
 * Request Size Limiter Middleware
 */
export const requestSizeLimiter = (maxSize: string = '10mb') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const contentLength = parseInt(req.get('content-length') || '0');
    const maxBytes = parseSize(maxSize);

    if (contentLength > maxBytes) {
      res.status(413).json({
        success: false,
        message: 'Request entity too large',
        maxSize: maxSize,
      });
      return;
    }

    next();
  };
};

/**
 * API Key Validation Middleware for Internal APIs
 */
export const apiKeyMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const apiKey = req.get(Config.API_KEY_HEADER);

  if (!apiKey || apiKey !== Config.INTERNAL_API_KEY) {
    res.status(401).json({
      success: false,
      message: 'Invalid or missing API key',
      code: 'INVALID_API_KEY',
    });
    return;
  }

  next();
};

/**
 * Request Fingerprinting for Advanced Security
 */
export const requestFingerprintMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  // Create a fingerprint based on various request characteristics
  const fingerprint = {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    acceptLanguage: req.get('Accept-Language'),
    acceptEncoding: req.get('Accept-Encoding'),
    timestamp: Date.now(),
  };

  // Attach fingerprint to request for logging/analysis
  (req as any).fingerprint = fingerprint;

  // Log unusual patterns (implement your own logic)
  if (Config.NODE_ENV === 'production') {
    logSecurityEvent('request_fingerprint', fingerprint);
  }

  next();
};

/**
 * Content Security Policy Headers
 */
export const cspMiddleware = (_req: Request, res: Response, next: NextFunction): void => {
  res.setHeader('Content-Security-Policy', Config.CONTENT_SECURITY_POLICY);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

  next();
};

/**
 * Request Delay Middleware for Repeated Attempts
 */
export const requestDelayMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  // Simple delay implementation - in production use Redis for distributed rate limiting
  const delayTime = calculateDelayTime(req.ip || '');

  if (delayTime > 0) {
    // Create a timeout that can be cleared if request is aborted
    const timeout = setTimeout(() => {
      // Remove the timeout reference to prevent memory leaks
      if (res.locals['requestDelayTimeout']) {
        delete res.locals['requestDelayTimeout'];
      }
      next();
    }, delayTime);

    // Store timeout reference on response for cleanup
    res.locals['requestDelayTimeout'] = timeout;

    // Clear timeout if request is aborted
    req.on('aborted', () => {
      if (res.locals['requestDelayTimeout']) {
        clearTimeout(res.locals['requestDelayTimeout']);
        delete res.locals['requestDelayTimeout'];
      }
    });
  } else {
    next();
  }
};

// Simple in-memory delay tracking (use Redis in production)
const delayTracker = new Map<string, { attempts: number; lastAttempt: number }>();

function calculateDelayTime(ip: string): number {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const tracker = delayTracker.get(ip) || { attempts: 0, lastAttempt: 0 };

  // Reset if window has passed
  if (now - tracker.lastAttempt > windowMs) {
    tracker.attempts = 0;
  }

  tracker.attempts++;
  tracker.lastAttempt = now;
  delayTracker.set(ip, tracker);

  // Progressive delay: 500ms * attempts after 2 requests
  return tracker.attempts > 2 ? Math.min((tracker.attempts - 2) * 500, 10000) : 0;
}

/**
 * Request Validation Security Middleware
 */
export const requestValidationMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  // Check for common attack patterns
  const suspiciousPatterns = [
    /(<script|javascript:|vbscript:|onload|onerror)/i,
    /(union\s+select|drop\s+table|insert\s+into)/i,
    /(\.\.\/|\.\.\\|\/etc\/passwd|\/proc\/version)/i,
    /(<\?php|\${|<%)/i,
  ];

  const requestData = JSON.stringify({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(requestData)) {
      logSecurityEvent('suspicious_request', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        pattern: pattern.toString(),
        data: requestData.slice(0, 500), // Limit log size
      });

      res.status(400).json({
        success: false,
        message: 'Invalid request format',
        code: 'INVALID_REQUEST',
      });
      return;
    }
  }

  next();
};

/**
 * HTTPS Redirect Middleware
 */
export const httpsRedirectMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  if (Config.ENABLE_HTTPS_ONLY && Config.NODE_ENV === 'production') {
    if (!req.secure && req.get('X-Forwarded-Proto') !== 'https') {
      return res.redirect(301, `https://${req.get('Host')}${req.url}`);
    }
  }
  next();
};

// Helper functions
function parseSize(size: string): number {
  const units: { [key: string]: number } = {
    b: 1,
    kb: 1024,
    mb: 1024 * 1024,
    gb: 1024 * 1024 * 1024,
  };

  const regex = /^(\d+(?:\.\d+)?)\s*([a-z]+)?$/;
  const match = regex.exec(size.toLowerCase());
  if (!match) {
    return 0;
  }

  const value = parseFloat(match[1] || '0');
  const unit = match[2] || 'b';

  return value * (units[unit] || 1);
}

function logSecurityEvent(type: string, data: any): void {
  // In production, send to your security monitoring system
  console.warn(`[SECURITY EVENT] ${type}:`, data);

  // Example: Send to external security service
  // await sendToSecurityMonitoring(type, data);
}

export default {
  ipSecurityMiddleware,
  requestSizeLimiter,
  apiKeyMiddleware,
  requestFingerprintMiddleware,
  cspMiddleware,
  requestDelayMiddleware,
  requestValidationMiddleware,
  httpsRedirectMiddleware,
};
