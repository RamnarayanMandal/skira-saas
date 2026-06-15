import { prisma } from '../../../lib/prisma';
import { smsService } from './sms.service';
import { emailService } from './email.service';
import { pushService } from './push.service';
import {
  Prisma,
  NotificationType,
  NotificationPriority,
  NotificationStatus,
  DeliveryStatus,
  NotificationProvider,
  TemplateCategory,
} from '@prisma/client';

export interface NotificationRequest {
  templateName?: string;
  type: NotificationType;
  recipient: string;
  userId?: string;
  teamId?: string;
  variables?: Record<string, any>;
  priority?: NotificationPriority;
  scheduledAt?: Date;
  expiresAt?: Date;
  subject?: string;
  content?: string;
  metadata?: Record<string, any>;
}

export interface TemplateRequest {
  name: string;
  type: NotificationType;
  category: TemplateCategory;
  subject?: string;
  content: string;
  variables: string[];
  teamId?: string;
  createdBy: string;
}

class NotificationService {
  /**
   * Create a new notification template
   */
  async createTemplate(request: TemplateRequest) {
    try {
      // Check if template with same name and type exists
      const existingTemplate = await prisma.notificationTemplate.findFirst({
        where: {
          name: request.name,
          type: request.type,
          isActive: true,
        },
      });

      if (existingTemplate) {
        throw new Error(`Template '${request.name}' for ${request.type} already exists`);
      }

      const template = await prisma.notificationTemplate.create({
        data: {
          name: request.name,
          type: request.type,
          category: request.category,
          subject: request.subject || null,
          content: request.content,
          variables: request.variables,
          createdBy: request.createdBy,
          teamId: request.teamId || null,
        },
        include: {
          creator: {
            select: { id: true, fullName: true, email: true },
          },
          team: {
            select: { id: true, name: true },
          },
        },
      });

      return {
        success: true,
        data: template,
      };
    } catch (error) {
      console.error('Error creating template:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create template',
      };
    }
  }

  /**
   * Get all templates with optional filtering
   */
  async getTemplates(filters?: {
    type?: NotificationType;
    category?: TemplateCategory;
    teamId?: string;
    isActive?: boolean;
  }) {
    try {
      const templates = await prisma.notificationTemplate.findMany({
        where: {
          ...(filters?.type && { type: filters.type }),
          ...(filters?.category && { category: filters.category }),
          ...(filters?.teamId && { teamId: filters.teamId }),
          ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
        },
        include: {
          creator: {
            select: { id: true, fullName: true },
          },
          team: {
            select: { id: true, name: true },
          },
          _count: {
            select: {
              notifications: true,
              deliveries: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return {
        success: true,
        data: templates,
      };
    } catch (error) {
      console.error('Error fetching templates:', error);
      return {
        success: false,
        error: 'Failed to fetch templates',
      };
    }
  }

  /**
   * Send notification using template or direct content
   */
  async sendNotification(request: NotificationRequest) {
    try {
      let template = null;
      let finalContent = request.content || '';
      let finalSubject = request.subject;

      // If template name provided, fetch and process template
      if (request.templateName) {
        template = await prisma.notificationTemplate.findFirst({
          where: {
            name: request.templateName,
            type: request.type,
            isActive: true,
          },
        });

        if (!template) {
          throw new Error(`Template '${request.templateName}' not found for ${request.type}`);
        }

        // Process template variables
        finalContent = this.processTemplate(template.content, request.variables || {});
        if (template.subject) {
          finalSubject = this.processTemplate(template.subject, request.variables || {});
        }
      }

      // Create notification record
      const notification = await prisma.notification.create({
        data: {
          templateId: template?.id || null,
          userId: request.userId || null,
          teamId: request.teamId || null,
          type: request.type,
          channel: this.getChannelFromType(request.type),
          recipient: request.recipient,
          subject: finalSubject || null,
          content: finalContent,
          variables: request.variables || {},
          priority: request.priority || NotificationPriority.NORMAL,
          scheduledAt: request.scheduledAt || null,
          expiresAt: request.expiresAt || null,
          metadata: request.metadata || {},
          status: NotificationStatus.PENDING,
        },
      });

      // If not scheduled for later, send immediately
      if (!request.scheduledAt || request.scheduledAt <= new Date()) {
        await this.processNotification(notification.id);
      }

      return {
        success: true,
        data: { notificationId: notification.id },
      };
    } catch (error) {
      console.error('Error sending notification:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send notification',
      };
    }
  }

  /**
   * Process a pending notification
   */
  async processNotification(notificationId: string) {
    try {
      const notification = await prisma.notification.findUnique({
        where: { id: notificationId },
        include: { template: true },
      });

      if (!notification) {
        throw new Error('Notification not found');
      }

      // Check if notification has expired
      if (notification.expiresAt && notification.expiresAt < new Date()) {
        await prisma.notification.update({
          where: { id: notificationId },
          data: { status: NotificationStatus.EXPIRED },
        });
        return { success: false, error: 'Notification expired' };
      }

      // Update status to processing
      await prisma.notification.update({
        where: { id: notificationId },
        data: { status: NotificationStatus.PROCESSING },
      });

      let deliveryResult;
      let provider: NotificationProvider;

      // Route to appropriate service based on notification type
      switch (notification.type) {
        case NotificationType.SMS:
          provider = NotificationProvider.MSG91;
          // Check if this is a template-based notification
          if (notification.template) {
            // Use the new template-based SMS sending
            const smsResult = await smsService.sendSmsWithTemplate({
              templateName: notification.template.name,
              mobileNumber: notification.recipient,
              variables: (notification.variables as Record<string, any>) || {},
            });

            // Convert to unified response format
            deliveryResult = {
              success: smsResult.success,
              messageId: smsResult.data?.request_id || `sms_${Date.now()}`,
              response: smsResult.data,
              error: smsResult.success ? undefined : smsResult.message,
              errorCode: smsResult.success ? undefined : 'SMS_TEMPLATE_SEND_FAILED',
              cost: 0.1, // Approximate cost per SMS in INR
            };
          } else {
            // Fallback to direct SMS sending
            deliveryResult = await smsService.sendSms(notification.recipient, notification.content);
          }
          break;

        case NotificationType.EMAIL:
          provider = NotificationProvider.NODEMAILER;
          deliveryResult = await emailService.sendEmail({
            to: notification.recipient,
            subject: notification.subject || 'Notification',
            content: notification.content,
          });
          break;

        case NotificationType.PUSH:
          provider = NotificationProvider.FCM;
          deliveryResult = await pushService.sendPushNotification({
            token: notification.recipient,
            title: notification.subject || 'Notification',
            body: notification.content,
            data: notification.metadata ? (notification.metadata as Record<string, any>) : {},
          });
          break;

        default:
          throw new Error(`Unsupported notification type: ${notification.type}`);
      }

      // Create delivery record
      const delivery = await prisma.notificationDelivery.create({
        data: {
          notificationId: notification.id,
          templateId: notification.templateId,
          provider,
          providerMessageId: deliveryResult.messageId,
          providerResponse: deliveryResult.response,
          status: deliveryResult.success ? DeliveryStatus.SENT : DeliveryStatus.FAILED,
          errorCode: deliveryResult.errorCode || null,
          errorMessage: deliveryResult.error || null,
          cost: deliveryResult.cost || null,
          currency: 'INR',
        },
      });

      // Update notification status
      const finalStatus = deliveryResult.success
        ? NotificationStatus.SENT
        : NotificationStatus.FAILED;

      await prisma.notification.update({
        where: { id: notificationId },
        data: {
          status: finalStatus,
          errorMessage: deliveryResult.error || null,
        },
      });

      return {
        success: deliveryResult.success,
        data: { deliveryId: delivery.id },
      };
    } catch (error) {
      console.error('Error processing notification:', error);

      // Update notification with error
      await prisma.notification.update({
        where: { id: notificationId },
        data: {
          status: NotificationStatus.FAILED,
          errorMessage: error instanceof Error ? error.message : 'Processing failed',
        },
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to process notification',
      };
    }
  }

  /**
   * Get notification history with filtering
   */
  async getNotificationHistory(filters?: {
    userId?: string;
    teamId?: string;
    type?: NotificationType;
    status?: NotificationStatus;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }) {
    try {
      const where: Prisma.NotificationWhereInput = {
        ...(filters?.userId && { userId: filters.userId }),
        ...(filters?.teamId && { teamId: filters.teamId }),
        ...(filters?.type && { type: filters.type }),
        ...(filters?.status && { status: filters.status }),
        ...(filters?.startDate &&
          filters?.endDate && {
          createdAt: {
            gte: filters.startDate,
            lte: filters.endDate,
          },
        }),
      };

      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where,
          include: {
            template: {
              select: { name: true, category: true },
            },
            deliveries: {
              select: {
                provider: true,
                status: true,
                deliveredAt: true,
                cost: true,
                currency: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: filters?.limit || 50,
          skip: filters?.offset || 0,
        }),
        prisma.notification.count({ where }),
      ]);

      return {
        success: true,
        data: {
          notifications,
          pagination: {
            total,
            limit: filters?.limit || 50,
            offset: filters?.offset || 0,
          },
        },
      };
    } catch (error) {
      console.error('Error fetching notification history:', error);
      return {
        success: false,
        error: 'Failed to fetch notification history',
      };
    }
  }

  /**
   * Get delivery status for a notification
   */
  async getDeliveryStatus(notificationId: string) {
    try {
      const deliveries = await prisma.notificationDelivery.findMany({
        where: { notificationId },
        include: {
          notification: {
            select: {
              recipient: true,
              type: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return {
        success: true,
        data: deliveries,
      };
    } catch (error) {
      console.error('Error fetching delivery status:', error);
      return {
        success: false,
        error: 'Failed to fetch delivery status',
      };
    }
  }

  /**
   * Get notification analytics
   */
  async getNotificationAnalytics(filters?: {
    startDate?: Date;
    endDate?: Date;
    type?: NotificationType;
    templateId?: string;
  }) {
    try {
      const where: Prisma.NotificationWhereInput = {
        ...(filters?.type && { type: filters.type }),
        ...(filters?.templateId && { templateId: filters.templateId }),
        ...(filters?.startDate &&
          filters?.endDate && {
          createdAt: {
            gte: filters.startDate,
            lte: filters.endDate,
          },
        }),
      };

      const [totalSent, statusBreakdown, typeBreakdown, costAnalysis] = await Promise.all([
        // Total notifications sent
        prisma.notification.count({ where }),

        // Status breakdown
        prisma.notification.groupBy({
          by: ['status'],
          where,
          _count: { _all: true },
        }),

        // Type breakdown
        prisma.notification.groupBy({
          by: ['type'],
          where,
          _count: { _all: true },
        }),

        // Cost analysis
        prisma.notificationDelivery.aggregate({
          where: {
            notification: where,
          },
          _sum: { cost: true },
          _avg: { cost: true },
        }),
      ]);

      return {
        success: true,
        data: {
          totalSent,
          statusBreakdown,
          typeBreakdown,
          costAnalysis: {
            totalCost: costAnalysis._sum.cost || 0,
            averageCost: costAnalysis._avg.cost || 0,
          },
        },
      };
    } catch (error) {
      console.error('Error fetching analytics:', error);
      return {
        success: false,
        error: 'Failed to fetch analytics',
      };
    }
  }

  /**
   * Process template variables
   */
  private processTemplate(template: string, variables: Record<string, any>): string {
    let processed = template;

    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      // Secure RegExp construction by escaping special characters
      const escapedPlaceholder = placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\\\$&');
      processed = processed.replace(new RegExp(escapedPlaceholder, 'g'), String(value));
    });

    return processed;
  }

  /**
   * Get channel identifier from notification type
   */
  private getChannelFromType(type: NotificationType): string {
    switch (type) {
      case NotificationType.SMS:
        return 'phone';
      case NotificationType.EMAIL:
        return 'email';
      case NotificationType.PUSH:
        return 'device_token';
      case NotificationType.IN_APP:
        return 'user_id';
      default:
        return 'unknown';
    }
  }

  /**
   * Process scheduled notifications (to be called by cron job)
   */
  async processScheduledNotifications() {
    try {
      const now = new Date();

      const scheduledNotifications = await prisma.notification.findMany({
        where: {
          status: NotificationStatus.PENDING,
          scheduledAt: {
            lte: now,
          },
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        take: 100, // Process in batches
      });

      const results = [];

      for (const notification of scheduledNotifications) {
        const result = await this.processNotification(notification.id);
        results.push({
          notificationId: notification.id,
          success: result.success,
          error: result.error,
        });
      }

      return {
        success: true,
        data: {
          processed: results.length,
          successful: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length,
          results,
        },
      };
    } catch (error) {
      console.error('Error processing scheduled notifications:', error);
      return {
        success: false,
        error: 'Failed to process scheduled notifications',
      };
    }
  }

  /**
   * Update user notification preferences
   */
  async updateNotificationPreferences(
    userId: string,
    preferences: Partial<{
      smsEnabled: boolean;
      emailEnabled: boolean;
      pushEnabled: boolean;
      authNotifications: boolean;
      marketingNotifications: boolean;
      transactionalNotifications: boolean;
      systemNotifications: boolean;
      quietHoursStart: string;
      quietHoursEnd: string;
      timezone: string;
      preferredPhone: string;
      preferredEmail: string;
    }>,
  ) {
    try {
      const updated = await prisma.notificationPreference.upsert({
        where: { userId },
        update: preferences,
        create: {
          userId,
          ...preferences,
        },
      });

      return {
        success: true,
        data: updated,
      };
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      return {
        success: false,
        error: 'Failed to update notification preferences',
      };
    }
  }
}

export const notificationService = new NotificationService();
