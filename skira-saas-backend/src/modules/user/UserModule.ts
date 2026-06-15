import { BaseModule } from '../base';
// import { UserController } from '../../controllers/user.controller';
import { userService } from '../../domains/user/services/user.service';
import { userRouter } from '../../domains/user/routes/user.routes';
import { userLogger } from '../../lib/logger';

export class UserModule extends BaseModule {
  name = 'user';
  version = '1.0.0';
  dependencies: string[] = [];

  // private userController!: UserController;

  protected async onInitialize(): Promise<void> {
    // Initialize controller
    // this.userController = new UserController();

    userLogger.info('User module initialized with config:', {
      data: this.config.config,
      event: 'debug_log',
    });
  }

  protected setupRoutes(): void {
    // Mount user routes
    this.router.use('/users', userRouter);
  }

  protected async onShutdown(): Promise<void> {
    userLogger.info('User module shutting down', { event: 'debug_log' });
  }

  protected async onHealthCheck(): Promise<any> {
    try {
      // Check user service
      const userCount = await this.prisma.user.count();
      const activeUsers = await this.prisma.user.count({
        where: {
          isActive: true,
        },
      });

      return {
        database: 'connected',
        totalUsers: userCount,
        activeUsers,
        activationRate: userCount > 0 ? ((activeUsers / userCount) * 100).toFixed(1) + '%' : '0%',
      };
    } catch (error) {
      throw new Error(`User module health check failed: ${error}`);
    }
  }

  // Public API for other modules
  public getUserService() {
    if (!this.isInitialized) {
      throw new Error('User module not initialized');
    }
    return userService;
  }

  // Convenience methods for other modules
  public async createUser(mobileNumber: string, fullName?: string) {
    if (!this.isInitialized) {
      throw new Error('User module not initialized');
    }

    return userService.createUser(mobileNumber, {
      ...(fullName && { fullName }),
    });
  }

  public async findUserByMobile(mobileNumber: string) {
    if (!this.isInitialized) {
      throw new Error('User module not initialized');
    }

    return userService.findByMobileNumber(mobileNumber);
  }

  public async getUserProfile(userId: string) {
    if (!this.isInitialized) {
      throw new Error('User module not initialized');
    }

    return userService.getUserProfile(userId);
  }

  public async updateUserProfile(userId: string, data: any) {
    if (!this.isInitialized) {
      throw new Error('User module not initialized');
    }

    return userService.updateUserProfile(userId, data);
  }
}
