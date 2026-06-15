import { Request, Response } from 'express';
import { eventNotificationService, ProjectEventType } from '../services/event-notification.service';
import { logger } from '../../../lib/logger';
import { prisma } from '../../../lib/prisma';
import { z } from 'zod';

// Validation schemas
const EventDataSchema = z.object({
  eventType: z.nativeEnum(ProjectEventType),
  userId: z.string().optional(),
  organizationId: z.string().optional(),
  projectId: z.string().optional(),
  teamId: z.string().optional(),
  apiKeyId: z.string().optional(),
  subscriptionId: z.string().optional(),
  paymentId: z.string().optional(),
  webhookId: z.string().optional(),
  workflowId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
  timestamp: z.date().optional(),
});

const UpdateEventConfigSchema = z.object({
  templateName: z.string().optional(),
  templateType: z.enum(['SMS', 'EMAIL', 'PUSH', 'IN_APP']).optional(),
  category: z.enum(['AUTH', 'MARKETING', 'TRANSACTIONAL', 'SYSTEM', 'SUPPORT']).optional(),
  recipients: z
    .enum(['user', 'organization_admins', 'organization_members', 'system_admins', 'all'])
    .optional(),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
  enabled: z.boolean().optional(),
});

/**
 * Event Notification Controller
 * Manages event-driven email notifications
 */
export class EventNotificationController {
  /**
   * Get all event configurations
   * GET /api/v1/event-notifications/configs
   */
  async getEventConfigurations(_req: Request, res: Response) {
    try {
      const configs = eventNotificationService.getAllEventConfigs();
      const configArray = Array.from(configs.entries()).map(([eventType, config]) => ({
        ...config,
        eventType,
      }));

      res.json({
        success: true,
        data: {
          configs: configArray,
          total: configArray.length,
        },
      });
    } catch (error) {
      logger.error('Error getting event configurations:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get event configurations',
      });
    }
  }

  /**
   * Get specific event configuration
   * GET /api/v1/event-notifications/configs/:eventType
   */
  async getEventConfiguration(req: Request, res: Response) {
    try {
      const { eventType } = req.params;

      if (!Object.values(ProjectEventType).includes(eventType as ProjectEventType)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid event type',
        });
      }

      const config = eventNotificationService.getEventConfig(eventType as ProjectEventType);

      if (!config) {
        return res.status(404).json({
          success: false,
          error: 'Event configuration not found',
        });
      }

      return res.json({
        success: true,
        data: {
          ...config,
          eventType,
        },
      });
    } catch (error) {
      logger.error('Error getting event configuration:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get event configuration',
      });
    }
  }

  /**
   * Update event configuration
   * PUT /api/v1/event-notifications/configs/:eventType
   */
  async updateEventConfiguration(req: Request, res: Response) {
    try {
      const { eventType } = req.params;

      if (!Object.values(ProjectEventType).includes(eventType as ProjectEventType)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid event type',
        });
      }

      const validation = UpdateEventConfigSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request data',
          details: validation.error.errors,
        });
      }

      eventNotificationService.updateEventConfig(
        eventType as ProjectEventType,
        validation.data as any,
      );

      const updatedConfig = eventNotificationService.getEventConfig(eventType as ProjectEventType);

      return res.json({
        success: true,
        data: {
          eventType,
          ...updatedConfig,
        },
        message: 'Event configuration updated successfully',
      });
    } catch (error) {
      logger.error('Error updating event configuration:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to update event configuration',
      });
    }
  }

  /**
   * Enable/disable event notification
   * PATCH /api/v1/event-notifications/configs/:eventType/toggle
   */
  async toggleEventNotification(req: Request, res: Response) {
    try {
      const { eventType } = req.params;
      const { enabled } = req.body;

      if (!Object.values(ProjectEventType).includes(eventType as ProjectEventType)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid event type',
        });
      }

      if (typeof enabled !== 'boolean') {
        return res.status(400).json({
          success: false,
          error: 'Enabled must be a boolean value',
        });
      }

      eventNotificationService.setEventEnabled(eventType as ProjectEventType, enabled);

      const updatedConfig = eventNotificationService.getEventConfig(eventType as ProjectEventType);

      return res.json({
        success: true,
        data: {
          eventType,
          enabled: updatedConfig?.enabled,
        },
        message: `Event notification ${enabled ? 'enabled' : 'disabled'} successfully`,
      });
    } catch (error) {
      logger.error('Error toggling event notification:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to toggle event notification',
      });
    }
  }

  /**
   * Trigger a test event notification
   * POST /api/v1/event-notifications/test
   */
  async testEventNotification(req: Request, res: Response) {
    try {
      const validation = EventDataSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          error: 'Invalid event data',
          details: validation.error.errors,
        });
      }

      const eventData = validation.data;

      // Process the event
      await eventNotificationService.processEvent(eventData as any);

      return res.json({
        success: true,
        message: 'Test event notification processed successfully',
        data: {
          eventType: eventData.eventType,
          timestamp: eventData.timestamp || new Date(),
        },
      });
    } catch (error) {
      logger.error('Error testing event notification:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to test event notification',
      });
    }
  }

  /**
   * Get event notification statistics
   * GET /api/v1/event-notifications/stats
   */
  async getEventNotificationStats(req: Request, res: Response) {
    try {
      const { startDate, endDate, organizationId } = req.query;

      const where: any = {};

      if (startDate && endDate) {
        where.createdAt = {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string),
        };
      }

      if (organizationId) {
        where.organizationId = organizationId as string;
      }

      // Get notification statistics
      const [totalNotifications, sentNotifications, failedNotifications, recentNotifications] =
        await Promise.all([
          prisma.notification.count({ where }),
          prisma.notification.count({
            where: { ...where, status: 'SENT' },
          }),
          prisma.notification.count({
            where: { ...where, status: 'FAILED' },
          }),
          prisma.notification.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: 10,
            include: {
              user: {
                select: { fullName: true, email: true },
              },
              organization: {
                select: { name: true },
              },
            },
          }),
        ]);

      // Get event type distribution
      const eventTypeStats = await prisma.notification.groupBy({
        by: ['type'],
        where,
        _count: {
          type: true,
        },
      });

      const successRate =
        totalNotifications > 0 ? (sentNotifications / totalNotifications) * 100 : 0;

      res.json({
        success: true,
        data: {
          totalNotifications,
          sentNotifications,
          failedNotifications,
          successRate: Math.round(successRate * 100) / 100,
          eventTypeDistribution: eventTypeStats,
          recentNotifications: recentNotifications.map(notification => ({
            id: notification.id,
            type: notification.type,
            status: notification.status,
            createdAt: notification.createdAt,
            user: notification.user,
            organization: notification.organization,
          })),
        },
      });
    } catch (error) {
      logger.error('Error getting event notification stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get event notification statistics',
      });
    }
  }

  /**
   * Get available event types
   * GET /api/v1/event-notifications/event-types
   */
  async getEventTypes(_req: Request, res: Response) {
    try {
      const eventTypes = Object.values(ProjectEventType).map(eventType => ({
        value: eventType,
        label: eventType.replace(/\./g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        category: this.getEventCategory(eventType),
      }));

      return res.json({
        success: true,
        data: {
          eventTypes,
          total: eventTypes.length,
        },
      });
    } catch (error) {
      logger.error('Error getting event types:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to get event types',
      });
    }
  }

  /**
   * Bulk update event configurations
   * PUT /api/v1/event-notifications/configs/bulk
   */
  async bulkUpdateEventConfigurations(req: Request, res: Response) {
    try {
      const { configs } = req.body;

      if (!Array.isArray(configs)) {
        return res.status(400).json({
          success: false,
          error: 'Configs must be an array',
        });
      }

      const results = [];
      const errors = [];

      for (const config of configs) {
        try {
          const { eventType, ...configData } = config;

          if (!Object.values(ProjectEventType).includes(eventType)) {
            errors.push({ eventType, error: 'Invalid event type' });
            continue;
          }

          const validation = UpdateEventConfigSchema.safeParse(configData);
          if (!validation.success) {
            errors.push({ eventType, error: 'Invalid configuration data' });
            continue;
          }

          eventNotificationService.updateEventConfig(eventType, validation.data as any);
          results.push({ eventType, success: true });
        } catch (error) {
          errors.push({ eventType: config.eventType, error: 'Update failed' });
        }
      }

      return res.json({
        success: true,
        data: {
          updated: results.length,
          errors: errors.length,
          results,
        },
        message: `Updated ${results.length} configurations${errors.length > 0 ? `, ${errors.length} failed` : ''}`,
      });
    } catch (error) {
      logger.error('Error bulk updating event configurations:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to bulk update event configurations',
      });
    }
  }

  /**
   * Get event notification history
   * GET /api/v1/event-notifications/history
   */
  async getEventNotificationHistory(req: Request, res: Response) {
    try {
      const {
        page = 1,
        limit = 20,
        eventType,
        status,
        organizationId,
        startDate,
        endDate,
      } = req.query;

      const where: any = {};

      if (eventType) {
        where.metadata = {
          path: ['eventType'],
          equals: eventType,
        };
      }

      if (status) {
        where.status = status;
      }

      if (organizationId) {
        where.organizationId = organizationId;
      }

      if (startDate && endDate) {
        where.createdAt = {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string),
        };
      }

      const skip = (Number(page) - 1) * Number(limit);

      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: Number(limit),
          include: {
            user: {
              select: { fullName: true, email: true },
            },
            organization: {
              select: { name: true },
            },
            deliveries: {
              select: { status: true, provider: true, deliveredAt: true },
            },
          },
        }),
        prisma.notification.count({ where }),
      ]);

      res.json({
        success: true,
        data: {
          notifications: notifications.map(notification => ({
            id: notification.id,
            type: notification.type,
            status: notification.status,
            recipient: notification.recipient,
            createdAt: notification.createdAt,
            user: notification.user,
            organization: notification.organization,
            deliveries: notification.deliveries,
            metadata: notification.metadata,
          })),
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit)),
          },
        },
      });
    } catch (error) {
      logger.error('Error getting event notification history:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get event notification history',
      });
    }
  }

  /**
   * Helper method to categorize events
   */
  private getEventCategory(eventType: ProjectEventType): string {
    if (eventType.startsWith('user.')) {
      return 'User';
    }
    if (eventType.startsWith('organization.')) {
      return 'Organization';
    }
    if (eventType.startsWith('project.')) {
      return 'Project';
    }
    if (eventType.startsWith('team.') || eventType.startsWith('member.')) {
      return 'Team';
    }
    if (eventType.startsWith('api_key.')) {
      return 'API Key';
    }
    if (eventType.startsWith('subscription.')) {
      return 'Subscription';
    }
    if (eventType.startsWith('payment.') || eventType.startsWith('invoice.')) {
      return 'Payment';
    }
    if (
      eventType.startsWith('security.') ||
      eventType.startsWith('suspicious.') ||
      eventType.startsWith('ip.') ||
      eventType.startsWith('rate_limit.') ||
      eventType.startsWith('api.abuse.')
    ) {
      return 'Security';
    }
    if (eventType.startsWith('system.') || eventType.startsWith('backup.')) {
      return 'System';
    }
    if (eventType.startsWith('workflow.')) {
      return 'Workflow';
    }
    if (eventType.startsWith('webhook.')) {
      return 'Webhook';
    }
    if (
      eventType.startsWith('usage.') ||
      eventType.startsWith('performance.') ||
      eventType.startsWith('error_rate.')
    ) {
      return 'Analytics';
    }
    return 'Other';
  }
}

export const eventNotificationController = new EventNotificationController();
