import { Response } from 'express';
import { z } from 'zod';
import { notificationService } from '../services/notification.service';
import { AuthenticatedRequest } from '../../../domains/auth/middlewares/auth/auth.middleware';
import { notificationLogger } from '../../../lib/logger';
// Define enums locally since they might not be exported from Prisma client yet
enum NotificationType {
  SMS = 'SMS',
  EMAIL = 'EMAIL',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
}

enum NotificationPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

enum TemplateCategory {
  AUTH = 'AUTH',
  MARKETING = 'MARKETING',
  TRANSACTIONAL = 'TRANSACTIONAL',
  SYSTEM = 'SYSTEM',
  SUPPORT = 'SUPPORT',
}

// Validation schemas
const createTemplateSchema = z.object({
  name: z.string().min(1, 'Template name is required'),
  type: z.nativeEnum(NotificationType),
  category: z.nativeEnum(TemplateCategory),
  subject: z.string().optional(),
  content: z.string().min(1, 'Template content is required'),
  variables: z.array(z.string()),
  teamId: z.string().optional(),
});

const sendNotificationSchema = z.object({
  templateName: z.string().optional(),
  type: z.nativeEnum(NotificationType),
  recipient: z.string().min(1, 'Recipient is required'),
  userId: z.string().optional(),
  teamId: z.string().optional(),
  variables: z.record(z.any()).optional(),
  priority: z.nativeEnum(NotificationPriority).optional(),
  scheduledAt: z.string().datetime().optional(),
  expiresAt: z.string().datetime().optional(),
  subject: z.string().optional(),
  content: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

const notificationHistorySchema = z.object({
  userId: z.string().optional(),
  teamId: z.string().optional(),
  type: z.nativeEnum(NotificationType).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),

  // query se aane wali string ko number me transform karo
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a number')
    .transform(Number)
    .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
    .optional(),

  offset: z
    .string()
    .regex(/^\d+$/, 'Offset must be a number')
    .transform(Number)
    .refine(val => val >= 0, 'Offset must be greater than or equal to 0')
    .optional(),
});

const updatePreferencesSchema = z.object({
  smsEnabled: z.boolean().optional(),
  emailEnabled: z.boolean().optional(),
  pushEnabled: z.boolean().optional(),
  authNotifications: z.boolean().optional(),
  marketingNotifications: z.boolean().optional(),
  transactionalNotifications: z.boolean().optional(),
  systemNotifications: z.boolean().optional(),
  quietHoursStart: z
    .string()
    .regex(/^([01]?\d|2[0-3]):[0-5]\d$/)
    .optional(),
  quietHoursEnd: z
    .string()
    .regex(/^([01]?\d|2[0-3]):[0-5]\d$/)
    .optional(),
  timezone: z.string().optional(),
  preferredPhone: z.string().optional(),
  preferredEmail: z.string().email().optional(),
});

export class NotificationController {
  /**
   * Create a new notification template
   * POST /api/v1/notifications/templates
   */
  async createTemplate(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const validatedData = createTemplateSchema.parse(req.body);
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const result = await notificationService.createTemplate({
        ...validatedData,
        subject: validatedData.subject || '',
        teamId: validatedData.teamId || '',
        createdBy: userId,
      });

      if (!result.success) {
        res.status(400).json({
          success: false,
          message: result.error,
        });
        return;
      }

      res.status(201).json({
        success: true,
        message: 'Template created successfully',
        data: result.data,
      });
    } catch (error) {
      notificationLogger.error('Create template error:', { event: 'debug_error' });

      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create template',
      });
    }
  }

  /**
   * Get all notification templates
   * GET /api/v1/notifications/templates
   */
  async getTemplates(req: AuthenticatedRequest, res: Response) {
    try {
      const { type, category, teamId, isActive } = req.query;

      const filters: any = {};
      if (type) {
        filters.type = type as NotificationType;
      }
      if (category) {
        filters.category = category as TemplateCategory;
      }
      if (teamId) {
        filters.teamId = teamId as string;
      }
      if (isActive !== undefined) {
        filters.isActive = isActive === 'true';
      }

      const result = await notificationService.getTemplates(filters);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: result.error,
        });
      }

      return res.json({
        success: true,
        message: 'Templates retrieved successfully',
        data: result.data,
      });
    } catch (error) {
      notificationLogger.error('Get templates error:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve templates',
      });
    }
  }

  /**
   * Send notification
   * POST /api/v1/notifications/send
   */
  async sendNotification(req: AuthenticatedRequest, res: Response) {
    try {
      const validatedData = sendNotificationSchema.parse(req.body);

      // Convert date strings to Date objects and filter undefined values
      const notificationRequest: any = {
        type: validatedData.type,
        recipient: validatedData.recipient,
      };

      if (validatedData.templateName !== undefined) {
        notificationRequest.templateName = validatedData.templateName;
      }
      if (validatedData.userId !== undefined) {
        notificationRequest.userId = validatedData.userId;
      }
      if (validatedData.teamId !== undefined) {
        notificationRequest.teamId = validatedData.teamId;
      }
      if (validatedData.variables !== undefined) {
        notificationRequest.variables = validatedData.variables;
      }
      if (validatedData.priority !== undefined) {
        notificationRequest.priority = validatedData.priority;
      }
      if (validatedData.subject !== undefined) {
        notificationRequest.subject = validatedData.subject;
      }
      if (validatedData.content !== undefined) {
        notificationRequest.content = validatedData.content;
      }
      if (validatedData.metadata !== undefined) {
        notificationRequest.metadata = validatedData.metadata;
      }
      if (validatedData.scheduledAt) {
        notificationRequest.scheduledAt = new Date(validatedData.scheduledAt);
      }
      if (validatedData.expiresAt) {
        notificationRequest.expiresAt = new Date(validatedData.expiresAt);
      }

      const result = await notificationService.sendNotification(notificationRequest);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.error,
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Notification sent successfully',
        data: result.data,
      });
    } catch (error) {
      notificationLogger.error('Send notification error:', { event: 'debug_error' });

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to send notification',
      });
    }
  }

  /**
   * Get notification history
   * GET /api/v1/notifications/history
   */
  async getNotificationHistory(req: AuthenticatedRequest, res: Response) {
    notificationLogger.info('Debug log', { event: 'debug_log' });
    try {
      const queryData = notificationHistorySchema.parse(req.query);

      const filters: any = {};
      if (queryData.userId !== undefined) {
        filters.userId = queryData.userId;
      }
      if (queryData.teamId !== undefined) {
        filters.teamId = queryData.teamId;
      }
      if (queryData.type !== undefined) {
        filters.type = queryData.type;
      }
      if (queryData.limit !== undefined) {
        filters.limit = queryData.limit;
      }
      if (queryData.offset !== undefined) {
        filters.offset = queryData.offset;
      }
      if (queryData.startDate) {
        filters.startDate = new Date(queryData.startDate);
      }
      if (queryData.endDate) {
        filters.endDate = new Date(queryData.endDate);
      }

      const result = await notificationService.getNotificationHistory(filters);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: result.error,
        });
      }

      return res.json({
        success: true,
        message: 'Notification history retrieved successfully',
        data: result.data,
      });
    } catch (error) {
      notificationLogger.error('Get notification history error:', { event: 'debug_error' });

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve notification history',
      });
    }
  }

  /**
   * Get delivery status
   * GET /api/v1/notifications/:id/status
   */
  async getDeliveryStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Notification ID is required',
        });
      }

      const result = await notificationService.getDeliveryStatus(id);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: result.error,
        });
      }

      return res.json({
        success: true,
        message: 'Delivery status retrieved successfully',
        data: result.data,
      });
    } catch (error) {
      notificationLogger.error('Get delivery status error:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve delivery status',
      });
    }
  }

  /**
   * Get notification analytics
   * GET /api/v1/notifications/analytics
   */
  async getAnalytics(req: AuthenticatedRequest, res: Response) {
    try {
      const { startDate, endDate, type, templateId } = req.query;

      const filters: any = {};
      if (startDate) {
        filters.startDate = new Date(startDate as string);
      }
      if (endDate) {
        filters.endDate = new Date(endDate as string);
      }
      if (type) {
        filters.type = type as NotificationType;
      }
      if (templateId) {
        filters.templateId = templateId as string;
      }

      const result = await notificationService.getNotificationAnalytics(filters);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: result.error,
        });
      }

      return res.json({
        success: true,
        message: 'Analytics retrieved successfully',
        data: result.data,
      });
    } catch (error) {
      notificationLogger.error('Get analytics error:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve analytics',
      });
    }
  }

  /**
   * Update user notification preferences
   * PUT /api/v1/notifications/preferences
   */
  async updatePreferences(req: AuthenticatedRequest, res: Response) {
    try {
      const validatedData = updatePreferencesSchema.parse(req.body);
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Filter out undefined values for Prisma exactOptionalPropertyTypes compatibility
      const preferencesData: any = {};
      if (validatedData.smsEnabled !== undefined) {
        preferencesData.smsEnabled = validatedData.smsEnabled;
      }
      if (validatedData.emailEnabled !== undefined) {
        preferencesData.emailEnabled = validatedData.emailEnabled;
      }
      if (validatedData.pushEnabled !== undefined) {
        preferencesData.pushEnabled = validatedData.pushEnabled;
      }
      if (validatedData.authNotifications !== undefined) {
        preferencesData.authNotifications = validatedData.authNotifications;
      }
      if (validatedData.marketingNotifications !== undefined) {
        preferencesData.marketingNotifications = validatedData.marketingNotifications;
      }
      if (validatedData.transactionalNotifications !== undefined) {
        preferencesData.transactionalNotifications = validatedData.transactionalNotifications;
      }
      if (validatedData.systemNotifications !== undefined) {
        preferencesData.systemNotifications = validatedData.systemNotifications;
      }
      if (validatedData.quietHoursStart !== undefined) {
        preferencesData.quietHoursStart = validatedData.quietHoursStart;
      }
      if (validatedData.quietHoursEnd !== undefined) {
        preferencesData.quietHoursEnd = validatedData.quietHoursEnd;
      }
      if (validatedData.timezone !== undefined) {
        preferencesData.timezone = validatedData.timezone;
      }
      if (validatedData.preferredPhone !== undefined) {
        preferencesData.preferredPhone = validatedData.preferredPhone;
      }
      if (validatedData.preferredEmail !== undefined) {
        preferencesData.preferredEmail = validatedData.preferredEmail;
      }

      const result = await notificationService.updateNotificationPreferences(
        userId,
        preferencesData,
      );

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: result.error,
        });
      }

      return res.json({
        success: true,
        message: 'Preferences updated successfully',
        data: result.data,
      });
    } catch (error) {
      notificationLogger.error('Update preferences error:', { event: 'debug_error' });

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to update preferences',
      });
    }
  }

  /**
   * Get user notification preferences
   * GET /api/v1/notifications/preferences
   */
  async getPreferences(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      // Note: You might want to add a getNotificationPreferences method to the service
      // For now, we'll return a placeholder response
      res.json({
        success: true,
        message: 'Preferences retrieved successfully',
        data: {
          // Placeholder - implement in service
          message: 'Get preferences method needs to be implemented in notification service',
        },
      });
    } catch (error) {
      notificationLogger.error('Get preferences error:', { event: 'debug_error' });
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve preferences',
      });
    }
  }

  /**
   * Process scheduled notifications (admin endpoint)
   * POST /api/v1/notifications/process-scheduled
   */
  async processScheduledNotifications(_req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // This would typically be restricted to admin users or called by a cron job
      const result = await notificationService.processScheduledNotifications();

      res.json({
        success: true,
        message: 'Scheduled notifications processed',
        data: result.data,
      });
    } catch (error) {
      notificationLogger.error('Process scheduled notifications error:', { event: 'debug_error' });
      res.status(500).json({
        success: false,
        message: 'Failed to process scheduled notifications',
      });
    }
  }

  /**
   * Health check for notification service
   * GET /api/v1/notifications/health
   */
  async healthCheck(_req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      res.json({
        success: true,
        message: 'Notification service is healthy',
        data: {
          timestamp: new Date().toISOString(),
          service: 'notification-service',
          version: '1.0.0',
        },
      });
    } catch (error) {
      notificationLogger.error('Health check error:', { event: 'debug_error' });
      res.status(500).json({
        success: false,
        message: 'Notification service health check failed',
      });
    }
  }
}

export const notificationController = new NotificationController();
