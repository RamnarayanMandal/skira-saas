/**
 * @fileoverview Environment-Specific Middleware Configuration
 * @description Configures middlewares based on development vs production environments
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { envConfig, isDevelopment, isProduction } from './environment.config';
import {
  apiRateLimit,
  ipSecurityMiddleware,
  cspMiddleware,
  httpsRedirectMiddleware,
  requestFingerprintMiddleware,
  requestValidationMiddleware,
  requestSizeLimiter,
} from '../shared/middlewares/security';
import { configureLogging } from './logging.config';
import { systemLogger } from '../lib/logger';

/**
 * Configure CORS based on environment
 */
export const configureCORS = (app: express.Application): void => {
  if (!envConfig.middleware.enableCORS) {
    return;
  }

  // Add explicit OPTIONS handler first for debugging
  app.options('*', (req, res) => {
    systemLogger.debug('CORS OPTIONS request', {
      method: req.method,
      path: req.path,
      origin: req.get('Origin'),
      requestHeaders: req.get('Access-Control-Request-Headers'),
      forwardedFor: req.get('X-Forwarded-For'),
      trustProxy: app.get('trust proxy'),
      event: 'cors_options_request',
    });

    res.header('Access-Control-Allow-Origin', envConfig.middleware.corsOrigins);
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,PATCH,OPTIONS');
    res.header(
      'Access-Control-Allow-Headers',
      'Content-Type,Authorization,X-API-Key,X-Requested-With,X-Client-Version,X-Device-Fingerprint,X-Request-Id,X-Timestamp',
    );
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Max-Age', '86400'); // 24 hours

    systemLogger.debug('CORS OPTIONS response headers set', {
      allowOrigin: res.get('Access-Control-Allow-Origin') || '',
      allowMethods: res.get('Access-Control-Allow-Methods')?.split(',') || [],
      allowHeaders: res.get('Access-Control-Allow-Headers')?.split(',') || [],
      event: 'cors_options_response',
    });

    res.status(200).end();
  });

  const corsOptions: cors.CorsOptions = {
    origin: envConfig.middleware.corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-API-Key',
      'X-Requested-With',
      'X-Client-Version',
      'X-Device-Fingerprint',
      'X-Request-Id',
      'X-Timestamp',
    ],
    exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
    optionsSuccessStatus: 200,
    preflightContinue: false, // End preflight immediately
  };

  if (isDevelopment()) {
    systemLogger.info('CORS configured', {
      origins: Array.isArray(envConfig.middleware.corsOrigins)
        ? envConfig.middleware.corsOrigins
        : [envConfig.middleware.corsOrigins],
      environment: 'development',
      event: 'cors_configured',
    });
  }

  app.use(cors(corsOptions));
};

/**
 * Configure security middlewares based on environment
 */
export const configureSecurity = (app: express.Application): void => {
  // HTTPS redirect (production only)
  if (envConfig.security.enforceHTTPS) {
    app.use(httpsRedirectMiddleware);
  }

  // IP security filtering
  if (envConfig.security.enableIPFiltering) {
    app.use(ipSecurityMiddleware);
  }

  // Helmet security headers
  if (envConfig.middleware.enableHelmet) {
    const helmetConfig: any = {
      contentSecurityPolicy: envConfig.security.enableCSP
        ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // For Swagger UI in dev
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", 'data:', 'https:'],
            connectSrc: ["'self'"],
            fontSrc: ["'self'"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"],
          },
        }
        : false,
      crossOriginEmbedderPolicy: false, // Disable for API compatibility
      hsts: envConfig.security.enableHSTS
        ? {
          maxAge: 31536000, // 1 year
          includeSubDomains: true,
          preload: true,
        }
        : false,
    };

    if (isDevelopment()) {
      // Relaxed CSP for development
      helmetConfig.contentSecurityPolicy = false;
      helmetConfig.hsts = false;
    }

    app.use(helmet(helmetConfig));
  }

  // Additional security headers
  if (envConfig.security.enableCSP) {
    app.use(cspMiddleware);
  }

  // Request fingerprinting
  app.use(requestFingerprintMiddleware);

  // Request validation
  app.use(requestValidationMiddleware);

  // Request size limiting
  app.use(requestSizeLimiter(envConfig.performance.bodyLimit));

  if (isDevelopment()) {
    systemLogger.info('Security middlewares configured', {
      environment: 'development',
      event: 'security_middlewares_configured',
    });
  }
};

/**
 * Configure rate limiting based on environment
 */
export const configureRateLimiting = (app: express.Application): void => {
  if (envConfig.security.enableRateLimiting) {
    app.use(apiRateLimit);

    if (isDevelopment()) {
      systemLogger.info('Rate limiting enabled', {
        mode: 'relaxed',
        environment: 'development',
        event: 'rate_limiting_enabled',
      });
    } else {
      systemLogger.info('Rate limiting enabled', {
        mode: 'production',
        environment: 'production',
        event: 'rate_limiting_enabled',
      });
    }
  } else if (isDevelopment()) {
    systemLogger.info('Rate limiting disabled', {
      environment: 'development',
      event: 'rate_limiting_disabled',
    });
  }
};

/**
 * Configure compression based on environment
 */
export const configureCompression = (app: express.Application): void => {
  if (envConfig.performance.enableCompression) {
    app.use(
      compression({
        level: isProduction() ? 6 : 1, // Higher compression in production
        threshold: 1024, // Only compress files larger than 1KB
        filter: (req: express.Request, res: express.Response) => {
          // Don't compress images and other binary files
          if (req.headers['x-no-compression']) {
            return false;
          }
          return compression.filter(req, res);
        },
      }),
    );

    systemLogger.info('Compression enabled', {
      event: 'compression_enabled',
    });
  }
};

/**
 * Configure request parsing based on environment
 */
export const configureRequestParsing = (app: express.Application): void => {
  const jsonOptions = {
    limit: envConfig.performance.bodyLimit,
    strict: isProduction(), // Strict JSON parsing in production
  };

  const urlencodedOptions = {
    extended: true,
    limit: envConfig.performance.bodyLimit,
    parameterLimit: isProduction() ? 100 : 1000, // More restrictive in production
  };

  app.use(express.json(jsonOptions));
  app.use(express.urlencoded(urlencodedOptions));

  if (isDevelopment()) {
    systemLogger.info('Request parsing configured', {
      bodyLimit: envConfig.performance.bodyLimit,
      event: 'request_parsing_configured',
    });
  }
};

/**
 * Configure development-specific middlewares
 */
export const configureDevelopmentMiddlewares = (app: express.Application): void => {
  if (!isDevelopment()) {
    return;
  }

  // Additional development logging
  if (envConfig.middleware.enableMorgan) {
    app.use(morgan('dev'));
    systemLogger.info('Morgan HTTP logging enabled', {
      environment: 'development',
      event: 'morgan_logging_enabled',
    });
  }

  // Development headers for debugging
  app.use((_req, res, next) => {
    res.setHeader('X-Environment', 'development');
    res.setHeader('X-Debug-Mode', 'true');
    next();
  });

  systemLogger.info('Development middlewares configured', {
    event: 'development_middlewares_configured',
  });
};

/**
 * Configure production-specific middlewares
 */
export const configureProductionMiddlewares = (app: express.Application): void => {
  if (!isProduction()) {
    return;
  }

  // Production headers
  app.use((_req, res, next) => {
    res.setHeader('X-Environment', 'production');
    res.removeHeader('X-Powered-By'); // Remove Express signature
    next();
  });

  // Request timeout for production
  app.use((_req, res, next) => {
    res.setTimeout(envConfig.performance.requestTimeout, () => {
      res.status(408).json({
        success: false,
        message: 'Request timeout',
        code: 'REQUEST_TIMEOUT',
      });
    });
    next();
  });

  systemLogger.info('Production middlewares configured', {
    event: 'production_middlewares_configured',
  });
};

/**
 * Master middleware configuration function
 */
export const configureAllMiddlewares = (app: express.Application): void => {
  systemLogger.info('Configuring middlewares', {
    environment: process.env['NODE_ENV'] || 'development',
    event: 'middleware_configuration_started',
  });

  // 1. Security middlewares (highest priority)
  configureSecurity(app);

  // 2. CORS configuration
  configureCORS(app);

  // 3. Compression (before parsing)
  configureCompression(app);

  // 4. Request parsing
  configureRequestParsing(app);

  // 5. Rate limiting
  configureRateLimiting(app);

  // 6. Logging configuration
  configureLogging(app);

  // 7. Environment-specific middlewares
  configureDevelopmentMiddlewares(app);
  configureProductionMiddlewares(app);

  systemLogger.info('All middlewares configured successfully', {
    event: 'middleware_configuration_completed',
  });
};

/**
 * Export environment-specific configurations for external use
 */
export const getEnvironmentMiddlewareConfig = () => ({
  environment: process.env['NODE_ENV'],
  config: envConfig,
  helpers: {
    isDevelopment: isDevelopment(),
    isProduction: isProduction(),
    isStaging: require('./environment.config').isStaging(),
    isTest: require('./environment.config').isTest(),
  },
});
