import { BaseModule } from '../base';
// import { NotificationController } from '../../controllers/notification.controller';
import { notificationService } from '../../domains/notification/services/notification.service';
import { emailService } from '../../domains/notification/services/email.service';
import { smsService } from '../../domains/notification/services/sms.service';
import { pushService } from '../../domains/notification/services/push.service';
import notificationRouter from '../../domains/notification/routes/notification.routes';
import { notificationLogger } from '../../lib/logger';

export class NotificationModule extends BaseModule {
  name = 'notification';
  version = '1.0.0';
  dependencies: string[] = [];

  // private notificationController!: NotificationController;

  protected async onInitialize(): Promise<void> {
    // Initialize controller
    // this.notificationController = new NotificationController();

    notificationLogger.info('Notification module initialized with config:', {
      data: this.config.config,
      event: 'debug_log',
    });
  }

  protected setupRoutes(): void {
    // Mount notification routes
    this.router.use('/notifications', notificationRouter);
  }

  protected async onShutdown(): Promise<void> {
    // Cleanup if needed
    notificationLogger.info('Notification module shutting down', { event: 'debug_log' });
  }

  protected async onHealthCheck(): Promise<any> {
    // Check if notification services are working
    try {
      // Test database connection through notification service
      const templateCount = await this.prisma.notificationTemplate.count();
      return {
        database: 'connected',
        templateCount,
        email: this.getConfigValue('emailEnabled', false) ? 'enabled' : 'disabled',
        sms: this.getConfigValue('smsEnabled', false) ? 'enabled' : 'disabled',
        push: this.getConfigValue('pushEnabled', false) ? 'enabled' : 'disabled',
      };
    } catch (error) {
      throw new Error(`Notification module health check failed: ${error}`);
    }
  }

  // Public API for other modules - Return interfaces instead of raw services
  public getNotificationService(): Pick<
    typeof notificationService,
    | 'sendNotification'
    | 'createTemplate'
    | 'getTemplates'
    | 'getNotificationHistory'
    | 'getDeliveryStatus'
    | 'getNotificationAnalytics'
    | 'updateNotificationPreferences'
    > {
    if (!this.isInitialized) {
      throw new Error('Notification module not initialized');
    }
    return {
      sendNotification: notificationService.sendNotification.bind(notificationService),
      createTemplate: notificationService.createTemplate.bind(notificationService),
      getTemplates: notificationService.getTemplates.bind(notificationService),
      getNotificationHistory: notificationService.getNotificationHistory.bind(notificationService),
      getDeliveryStatus: notificationService.getDeliveryStatus.bind(notificationService),
      getNotificationAnalytics:
        notificationService.getNotificationAnalytics.bind(notificationService),
      updateNotificationPreferences:
        notificationService.updateNotificationPreferences.bind(notificationService),
    };
  }

  public getEmailService(): Pick<
    typeof emailService,
    'sendEmail' | 'sendHtmlEmail' | 'sendBulkEmails' | 'verifyConnection'
    > {
    if (!this.isInitialized) {
      throw new Error('Notification module not initialized');
    }
    return {
      sendEmail: emailService.sendEmail.bind(emailService),
      sendHtmlEmail: emailService.sendHtmlEmail.bind(emailService),
      sendBulkEmails: emailService.sendBulkEmails.bind(emailService),
      verifyConnection: emailService.verifyConnection.bind(emailService),
    };
  }

  public getSmsService(): Pick<
    typeof smsService,
    'sendSms' | 'sendOtp' | 'sendCustomMessage' | 'getDeliveryStatus'
    > {
    if (!this.isInitialized) {
      throw new Error('Notification module not initialized');
    }
    return {
      sendSms: smsService.sendSms.bind(smsService),
      sendOtp: smsService.sendOtp.bind(smsService),
      sendCustomMessage: smsService.sendCustomMessage.bind(smsService),
      getDeliveryStatus: smsService.getDeliveryStatus.bind(smsService),
    };
  }

  public getPushService(): Pick<
    typeof pushService,
    'sendPushNotification' | 'sendBulkPushNotifications'
    > {
    if (!this.isInitialized) {
      throw new Error('Notification module not initialized');
    }
    return {
      sendPushNotification: pushService.sendPushNotification.bind(pushService),
      sendBulkPushNotifications: pushService.sendBulkPushNotifications.bind(pushService),
    };
  }

  // Convenience methods for other modules
  public async sendNotification(type: 'email' | 'sms' | 'push', request: any) {
    if (!this.isInitialized) {
      throw new Error('Notification module not initialized');
    }

    switch (type) {
      case 'email':
        return emailService.sendEmail(request);
      case 'sms':
        return smsService.sendSms(request.mobile, request.message);
      case 'push':
        return pushService.sendPushNotification(request);
      default:
        throw new Error(`Unsupported notification type: ${type}`);
    }
  }
}
