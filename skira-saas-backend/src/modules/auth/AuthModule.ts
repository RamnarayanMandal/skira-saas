import { BaseModule } from '../base';
// import { AuthController } from '../../controllers/auth.controller';
import { authService } from '../../domains/auth/services/auth.service';
import { otpService } from '../../domains/user/services/otp.service';
import { authRouter } from '../../domains/auth/routes/auth.routes';
import { authMiddleware } from '../../shared/middlewares/auth';
import { validate } from '../../shared/middlewares/validation';
import { authLogger } from '../../lib/logger';

export class AuthModule extends BaseModule {
  name = 'auth';
  version = '1.0.0';
  dependencies: string[] = [];

  // private authController!: AuthController;

  protected async onInitialize(): Promise<void> {
    // Initialize controller
    // this.authController = new AuthController();

    authLogger.info('Auth module initialized with config:', {
      data: this.config.config,
      event: 'debug_log',
    });
  }

  protected setupRoutes(): void {
    // Mount auth routes
    this.router.use('/auth', authRouter);

    // Export middleware endpoints for other modules to use
    this.router.use('/middleware/auth', authMiddleware);
    this.router.use('/middleware/validate', validate);
  }

  protected async onShutdown(): Promise<void> {
    // Cleanup if needed
    authLogger.info('Auth module shutting down', { event: 'debug_log' });
  }

  protected async onHealthCheck(): Promise<any> {
    // Check if auth services are working
    try {
      // Test database connection through auth service
      const healthCheck = await this.prisma.user.count();
      return {
        database: 'connected',
        userCount: healthCheck,
        jwt: this.getConfigValue('jwtSecret') ? 'configured' : 'missing',
      };
    } catch (error) {
      throw new Error(`Auth module health check failed: ${error}`);
    }
  }

  // Public API for other modules
  public getAuthService() {
    if (!this.isInitialized) {
      throw new Error('Auth module not initialized');
    }
    return authService;
  }

  public getOtpService() {
    if (!this.isInitialized) {
      throw new Error('Auth module not initialized');
    }
    return otpService;
  }

  public getAuthMiddleware() {
    return authMiddleware;
  }

  public getValidateMiddleware() {
    return validate;
  }
}
