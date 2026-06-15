import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import compression from 'compression';

import { Config } from './config';
// initTelemetry imported dynamically below
import { configureAllMiddlewares } from './config/middleware.config';
import { apiRouter } from './shared/routes';
import { errorMiddleware } from './shared/middlewares';
import { swaggerSpec } from './lib/swagger';
import { initializeOAuth, printOAuthStatus } from './domains/auth/services/oauth/oauth';
import { ModularApp } from './lib/modular-app';
import { prisma } from './lib/prisma';
import { systemLogger, securityLogger } from './lib/logger';

export interface AppConfig {
  /** Enable modular architecture */
  modular?: boolean;
  /** Enable OAuth providers */
  enableOAuth?: boolean;
  /** Enable telemetry */
  enableTelemetry?: boolean;
  /** Enable Swagger documentation */
  enableSwagger?: boolean;
  /** Trust proxy for load balancer */
  trustProxy?: boolean;
  /** CORS origins */
  corsOrigins?: string | string[];
  /** Rate limiting enabled */
  enableRateLimit?: boolean;
  /** Security middlewares enabled */
  enableSecurity?: boolean;
}

export class SkiraApp {
  private app: Application;
  private config: AppConfig;
  private modularApp?: ModularApp;

  constructor(config: AppConfig = {}) {
    this.config = {
      modular: false,
      enableOAuth: true,
      enableTelemetry: true,
      enableSwagger: true,
      trustProxy: Config.TRUST_PROXY,
      corsOrigins: Config.CORS_ORIGIN,
      enableRateLimit: true,
      enableSecurity: true,
      ...config,
    };

    this.app = express();
    this.setupApplication().catch(error => {
      console.error('Failed to setup application:', error);
    });
  }

  private async setupApplication(): Promise<void> {
    try {
      // Initialize telemetry if enabled
      if (this.config.enableTelemetry) {
        import('./lib/telemetry')
          .then(({ initTelemetry }) => {
            initTelemetry();
          })
          .catch(error => {
            console.error('Failed to load telemetry:', error);
          });
      }

      // Trust proxy configuration
      if (this.config.trustProxy) {
        this.app.set('trust proxy', 1);
      }

      // Security middlewares
      if (this.config.enableSecurity) {
        this.setupSecurityMiddlewares();
      }

      // CORS configuration
      this.setupCORS();

      // Request parsing
      this.setupRequestParsing();

      // Rate limiting
      if (this.config.enableRateLimit) {
        this.setupRateLimiting();
      }

      // Health check endpoint
      this.setupHealthCheck();

      // Swagger documentation
      if (this.config.enableSwagger) {
        this.setupSwagger();
      }

      // Frontend API compatibility routes
      this.setupFrontendCompatibility();

      // Initialize OAuth if enabled
      if (this.config.enableOAuth) {
        this.initializeOAuth();
      }

      // Setup routes based on architecture
      if (this.config.modular) {
        await this.setupModularRoutes();
      } else {
        this.setupTraditionalRoutes();
      }

      // Error handling middleware (must be last)
      this.app.use(errorMiddleware);
    } catch (error) {
      systemLogger.error('Failed to setup application', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });
      throw error;
    }
  }

  private setupSecurityMiddlewares(): void {
    // Helmet for security headers
    this.app.use(
      helmet({
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // For Swagger UI
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", 'data:', 'https:'],
            connectSrc: ["'self'"],
            fontSrc: ["'self'"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"],
          },
        },
        crossOriginEmbedderPolicy: false, // Disable for API compatibility
      }),
    );

    // Compression
    this.app.use(compression());
  }

  private setupCORS(): void {
    this.app.use(
      cors({
        origin: this.config.corsOrigins,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Requested-With'],
        exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
      }),
    );
  }

  private setupRequestParsing(): void {
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  }

  private setupRateLimiting(): void {
    // Use the existing rate limiting configuration
    configureAllMiddlewares(this.app);
  }

  private setupHealthCheck(): void {
    this.app.get('/health', (_req: Request, res: Response) => {
      res.status(200).json({
        status: 'ok',
        service: 'skira-backend',
        timestamp: new Date().toISOString(),
        version: process.env['npm_package_version'] || '1.0.0',
        environment: Config.NODE_ENV,
      });
    });
  }

  private setupSwagger(): void {
    // Only load Swagger UI in development to reduce bundle size
    if (Config.NODE_ENV === 'development') {
      const swaggerOptions = {
        customCss: `
          .swagger-ui .topbar { display: none }
          .swagger-ui .info .title { color: #2c3e50; }
          .swagger-ui .info .description { font-size: 14px; line-height: 1.6; }
          .swagger-ui .scheme-container { background: #f8f9fa; border-radius: 4px; padding: 10px; }
        `,
        customSiteTitle: 'Skira Enterprise API Documentation',
        customfavIcon: '/favicon.ico',
        swaggerOptions: {
          docExpansion: 'none',
          filter: true,
          showRequestHeaders: true,
          tryItOutEnabled: true,
          persistAuthorization: true,
          displayOperationId: false,
          displayRequestDuration: true,
        },
      };

      this.app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));

      systemLogger.info('Swagger UI loaded in development mode', {
        event: 'swagger_ui_loaded',
        environment: 'development',
      });
    } else {
      // Provide basic API info endpoint without Swagger UI
      this.app.get('/api-docs', (req, res) => {
        res.json({
          message: 'API documentation is only available in development mode',
          environment: Config.NODE_ENV,
          swaggerSpec: `${req.protocol}://${req.get('host')}/api-docs.json`,
        });
      });

      // Serve raw swagger spec for production
      this.app.get('/api-docs.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.send(swaggerSpec);
      });

      systemLogger.info('Swagger UI disabled in production', {
        event: 'swagger_ui_disabled',
        environment: Config.NODE_ENV,
      });
    }
  }

  private setupFrontendCompatibility(): void {
    // Frontend error reporting endpoint
    this.app.post('/api/security/error-report', (req: Request, res: Response) => {
      const { error, stack, componentStack, timestamp, url, userAgent } = req.body;

      systemLogger.error('Frontend error report received', {
        error,
        stack,
        componentStack,
        timestamp,
        url,
        userAgent,
        ipAddress: req.ip,
        event: 'frontend_error_report',
      });

      return res.status(200).json({ success: true, message: 'Error report received' });
    });

    // Frontend audit logging endpoint
    this.app.post('/api/audit/log', (req: Request, res: Response) => {
      const { timestamp, action, details, userAgent, url, ip } = req.body;

      securityLogger.info('Frontend audit log entry received', {
        timestamp,
        action,
        userAgent,
        url,
        ip,
        metadata: {
          details,
        },
        ipAddress: req.ip,
        event: 'frontend_audit_log',
      });

      return res.status(200).json({ success: true, message: 'Audit log entry recorded' });
    });
  }

  private initializeOAuth(): void {
    try {
      initializeOAuth();
      if (Config.NODE_ENV === 'development') {
        printOAuthStatus();
      }
    } catch (error) {
      systemLogger.error('Failed to initialize OAuth providers', error, {
        event: 'oauth_initialization_failure',
      });
      // Don't crash the server if OAuth initialization fails
    }
  }

  private setupTraditionalRoutes(): void {
    // Use traditional MVC routes
    this.app.use('/api/v1', apiRouter);
  }

  private async setupModularRoutes(): Promise<void> {
    try {
      // Initialize modular application
      this.modularApp = new ModularApp(this.app as any, prisma, {} as any);

      // Initialize modular app (includes registering modules and setting up routes)
      await this.modularApp.initialize();
    } catch (error) {
      systemLogger.error('Failed to setup modular routes', { error });
      throw error;
    }
  }

  /**
   * Get the Express application instance
   */
  public getApp(): Application {
    return this.app;
  }

  /**
   * Start the application server
   */
  public async start(port: number = Config.PORT): Promise<void> {
    return new Promise((resolve, reject) => {
      const server = this.app.listen(port, () => {
        systemLogger.info('Skira Backend Server started successfully', {
          port,
          environment: Config.NODE_ENV,
          architecture: this.config.modular ? 'Modular' : 'Traditional MVC',
          event: 'server_started',
        });
        resolve();
      });

      server.on('error', error => {
        systemLogger.fatal('Failed to start server', error, {
          port,
          event: 'server_startup_failure',
        });
        reject(error);
      });
    });
  }

  /**
   * Gracefully shutdown the application
   */
  public async shutdown(): Promise<void> {
    try {
      // Shutdown modular app if exists
      if (this.modularApp) {
        await this.modularApp.shutdown();
      }

      // Close database connection
      await prisma.$disconnect();

      systemLogger.info('Application shutdown completed successfully', {
        event: 'shutdown_complete',
      });
    } catch (error) {
      systemLogger.error('Error during application shutdown', error, {
        event: 'shutdown_error',
      });
      throw error;
    }
  }

  /**
   * Get application health status
   */
  public async getHealthStatus(): Promise<{
    status: 'healthy' | 'unhealthy';
    details: any;
    timestamp: string;
  }> {
    try {
      // Check database connection
      await prisma.$queryRaw`SELECT 1`;

      // Check modular app health if exists
      let modularHealth = null;
      if (this.modularApp) {
        modularHealth = await this.modularApp['moduleRegistry'].healthCheck();
      }

      return {
        status: 'healthy',
        details: {
          database: 'connected',
          modular: modularHealth,
          environment: Config.NODE_ENV,
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          environment: Config.NODE_ENV,
        },
        timestamp: new Date().toISOString(),
      };
    }
  }
}

/**
 * Create a new Skira application instance
 */
export function createApp(config?: AppConfig): SkiraApp {
  return new SkiraApp(config);
}

/**
 * Create a traditional MVC application
 */
export function createTraditionalApp(): SkiraApp {
  return new SkiraApp({ modular: false });
}

/**
 * Create a modular application
 */
export function createModularApp(): SkiraApp {
  return new SkiraApp({ modular: true });
}
