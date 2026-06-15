import { BaseModule } from '../base';
import { securityAuditService } from '../../domains/security/services/security-audit.service';
import { securityRouter } from '../../domains/security/routes/security.routes';
import { rbacMiddleware } from '../../shared/middlewares/auth';
import {
  ipSecurityMiddleware,
  authRateLimit,
  otpGenerateRateLimit,
  otpVerifyRateLimit,
} from '../../shared/middlewares/security';
import { securityLogger } from '../../lib/logger';

export class SecurityModule extends BaseModule {
  name = 'security';
  version = '1.0.0';
  dependencies: string[] = [];

  protected async onInitialize(): Promise<void> {
    securityLogger.info('Security module initialized with config:', {
      data: this.config.config,
      event: 'debug_log',
    });
  }

  protected setupRoutes(): void {
    // Mount security routes
    this.router.use('/security', securityRouter);

    // Export security middleware endpoints for other modules
    this.router.use('/middleware/ip-security', ipSecurityMiddleware);
    this.router.use('/middleware/rbac', rbacMiddleware(['ADMIN'])); // Example with admin role
    this.router.use('/middleware/rate-limit/auth', authRateLimit);
    this.router.use('/middleware/rate-limit/otp-generate', otpGenerateRateLimit);
    this.router.use('/middleware/rate-limit/otp-verify', otpVerifyRateLimit);
  }

  protected async onShutdown(): Promise<void> {
    securityLogger.info('Security module shutting down', { event: 'debug_log' });
  }

  protected async onHealthCheck(): Promise<any> {
    try {
      // Check if we can access the database
      const userCount = await this.prisma.user.count();

      return {
        database: 'connected',
        userCount,
        rateLimiting: 'active',
        securityMiddleware: 'active',
      };
    } catch (error) {
      throw new Error(`Security module health check failed: ${error}`);
    }
  }

  // Public API for other modules
  public getSecurityAuditService() {
    if (!this.isInitialized) {
      throw new Error('Security module not initialized');
    }
    return securityAuditService;
  }

  public getIpSecurityMiddleware() {
    return ipSecurityMiddleware;
  }

  public getRbacMiddleware() {
    return rbacMiddleware;
  }

  public getRateLimitMiddleware() {
    return {
      auth: authRateLimit,
      otpGenerate: otpGenerateRateLimit,
      otpVerify: otpVerifyRateLimit,
    };
  }

  // Security audit methods for other modules
  public async logSecurityEvent(event: any) {
    if (!this.isInitialized) {
      throw new Error('Security module not initialized');
    }

    return securityAuditService.logSecurityEvent(event);
  }
}
