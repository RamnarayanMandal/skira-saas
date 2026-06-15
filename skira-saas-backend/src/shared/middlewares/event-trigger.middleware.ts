import { Request, Response, NextFunction } from 'express';
import {
  eventNotificationService,
  ProjectEventType,
} from '../../domains/notification/services/event-notification.service';
import { logger } from '../../lib/logger';

/**
 * Event Trigger Middleware
 *
 * This middleware automatically detects and triggers event notifications
 * for various project events by monitoring API calls and database operations.
 */

interface EventTriggerConfig {
  path: string;
  method: string;
  eventType: ProjectEventType;
  extractData: (
    req: Request,
    res: Response
  ) => Promise<{
    userId?: string;
    organizationId?: string;
    projectId?: string;
    teamId?: string;
    apiKeyId?: string;
    subscriptionId?: string;
    paymentId?: string;
    webhookId?: string;
    workflowId?: string;
    metadata?: Record<string, any>;
  }>;
  conditions?: {
    statusCode?: number;
    success?: boolean;
  };
}

/**
 * Event trigger configurations for different API endpoints
 */
const eventTriggers: EventTriggerConfig[] = [
  // User Events
  {
    path: '/api/v1/auth/register',
    method: 'POST',
    eventType: ProjectEventType.USER_REGISTERED,
    extractData: async (req: Request) => ({
      userId: req.body.id || req.body.userId,
      metadata: {
        authMethod: req.body.authMethod,
        email: req.body.email,
        mobile: req.body.mobile,
      },
    }),
    conditions: { statusCode: 201 },
  },
  {
    path: '/api/v1/auth/login',
    method: 'POST',
    eventType: ProjectEventType.USER_LOGIN,
    extractData: async (req: Request, _res: Response) => ({
      userId: (req as any).user?.userId,
      metadata: {
        loginMethod: req.body.authMethod,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      },
    }),
    conditions: { statusCode: 200 },
  },
  {
    path: '/api/v1/users/profile',
    method: 'PUT',
    eventType: ProjectEventType.USER_PROFILE_UPDATED,
    extractData: async (req: Request) => ({
      userId: (req as any).user?.userId,
      metadata: {
        updatedFields: Object.keys(req.body),
      },
    }),
    conditions: { statusCode: 200 },
  },

  // Organization Events
  {
    path: '/api/v1/organizations',
    method: 'POST',
    eventType: ProjectEventType.ORGANIZATION_CREATED,
    extractData: async (req: Request, res: Response) => ({
      userId: (req as any).user?.userId,
      organizationId: res.locals?.['organizationId'] || req.body.id,
      metadata: {
        organizationName: req.body.name,
        organizationSlug: req.body.slug,
      },
    }),
    conditions: { statusCode: 201 },
  },
  {
    path: '/api/v1/organizations/:id',
    method: 'PUT',
    eventType: ProjectEventType.ORGANIZATION_UPDATED,
    extractData: async (req: Request) =>
      ({
        userId: (req as any).user?.userId,
        organizationId: req.params['id'] || undefined,
        metadata: {
          updatedFields: Object.keys(req.body),
        },
      }) as any,
    conditions: { statusCode: 200 },
  },
  {
    path: '/api/v1/organizations/:id',
    method: 'DELETE',
    eventType: ProjectEventType.ORGANIZATION_DELETED,
    extractData: async (req: Request) =>
      ({
        userId: (req as any).user?.userId,
        organizationId: req.params['id'] || undefined,
      }) as any,
    conditions: { statusCode: 200 },
  },

  // Project Events
  {
    path: '/api/v1/projects',
    method: 'POST',
    eventType: ProjectEventType.PROJECT_CREATED,
    extractData: async (req: Request, res: Response) => ({
      userId: (req as any).user?.userId,
      organizationId: req.body.organizationId,
      projectId: res.locals?.['projectId'] || req.body.id || undefined,
      metadata: {
        projectName: req.body.name,
        projectDescription: req.body.description,
        environment: req.body.environment,
      },
    }),
    conditions: { statusCode: 201 },
  },
  {
    path: '/api/v1/projects/:id',
    method: 'PUT',
    eventType: ProjectEventType.PROJECT_UPDATED,
    extractData: async (req: Request) =>
      ({
        userId: (req as any).user?.userId,
        projectId: req.params['id'] || undefined,
        metadata: {
          updatedFields: Object.keys(req.body),
        },
      }) as any,
    conditions: { statusCode: 200 },
  },
  {
    path: '/api/v1/projects/:id/archive',
    method: 'PATCH',
    eventType: ProjectEventType.PROJECT_ARCHIVED,
    extractData: async (req: Request) =>
      ({
        userId: (req as any).user?.userId,
        projectId: req.params['id'] || undefined,
      }) as any,
    conditions: { statusCode: 200 },
  },

  // Team Events
  {
    path: '/api/v1/organizations/:organizationId/members',
    method: 'POST',
    eventType: ProjectEventType.MEMBER_ADDED,
    extractData: async (req: Request) =>
      ({
        userId: (req as any).user?.userId,
        organizationId: req.params['organizationId'] || undefined,
        metadata: {
          memberEmail: req.body.email,
          memberRole: req.body.role,
          invitedBy: (req as any).user?.userId,
        },
      }) as any,
    conditions: { statusCode: 201 },
  },
  {
    path: '/api/v1/organizations/:organizationId/members/:memberId',
    method: 'PUT',
    eventType: ProjectEventType.MEMBER_ROLE_CHANGED,
    extractData: async (req: Request) =>
      ({
        userId: (req as any).user?.userId,
        organizationId: req.params['organizationId'] || undefined,
        metadata: {
          memberId: req.params['memberId'] || undefined,
          newRole: req.body.role,
          previousRole: req.body.previousRole,
        },
      }) as any,
    conditions: { statusCode: 200 },
  },
  {
    path: '/api/v1/organizations/:organizationId/members/:memberId',
    method: 'DELETE',
    eventType: ProjectEventType.MEMBER_REMOVED,
    extractData: async (req: Request) =>
      ({
        userId: (req as any).user?.userId,
        organizationId: req.params['organizationId'] || undefined,
        metadata: {
          memberId: req.params['memberId'] || undefined,
          removedBy: (req as any).user?.userId,
        },
      }) as any,
    conditions: { statusCode: 200 },
  },

  // API Key Events
  {
    path: '/api/v1/api-keys',
    method: 'POST',
    eventType: ProjectEventType.API_KEY_CREATED,
    extractData: async (req: Request, res: Response) => ({
      userId: (req as any).user?.userId,
      organizationId: req.body.organizationId,
      apiKeyId: res.locals?.['apiKeyId'] || req.body.id,
      metadata: {
        apiKeyName: req.body.name,
        permissions: req.body.permissions,
      },
    }),
    conditions: { statusCode: 201 },
  },
  {
    path: '/api/v1/api-keys/:id',
    method: 'DELETE',
    eventType: ProjectEventType.API_KEY_REVOKED,
    extractData: async (req: Request) =>
      ({
        userId: (req as any).user?.userId,
        apiKeyId: req.params['id'] || undefined,
        metadata: {
          revokedBy: (req as any).user?.userId,
        },
      }) as any,
    conditions: { statusCode: 200 },
  },

  // Subscription Events
  {
    path: '/api/v1/subscriptions',
    method: 'POST',
    eventType: ProjectEventType.SUBSCRIPTION_CREATED,
    extractData: async (req: Request, res: Response) => ({
      userId: (req as any).user?.userId,
      organizationId: req.body.organizationId,
      subscriptionId: res.locals?.['subscriptionId'] || req.body.id,
      metadata: {
        planId: req.body.planId,
        planName: req.body.planName,
        amount: req.body.amount,
      },
    }),
    conditions: { statusCode: 201 },
  },
  {
    path: '/api/v1/subscriptions/:id/cancel',
    method: 'PATCH',
    eventType: ProjectEventType.SUBSCRIPTION_CANCELLED,
    extractData: async (req: Request) =>
      ({
        userId: (req as any).user?.userId,
        subscriptionId: req.params['id'] || undefined,
        metadata: {
          cancelledBy: (req as any).user?.userId,
          reason: req.body.reason,
        },
      }) as any,
    conditions: { statusCode: 200 },
  },

  // Payment Events
  {
    path: '/api/v1/payments/webhook',
    method: 'POST',
    eventType: ProjectEventType.PAYMENT_SUCCESSFUL,
    extractData: async (req: Request) => ({
      paymentId: req.body.paymentId || req.body.id,
      metadata: {
        amount: req.body.amount,
        currency: req.body.currency,
        provider: req.body.provider,
        status: req.body.status,
      },
    }),
    conditions: { statusCode: 200 },
  },

  // Security Events
  {
    path: '/api/v1/auth/login',
    method: 'POST',
    eventType: ProjectEventType.SUSPICIOUS_LOGIN,
    extractData: async (req: Request) => ({
      userId: (req as any).user?.userId,
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        location: req.body.location,
        suspiciousReason: req.body.suspiciousReason,
      },
    }),
    conditions: { statusCode: 401 },
  },

  // Workflow Events
  {
    path: '/api/v1/workflows',
    method: 'POST',
    eventType: ProjectEventType.WORKFLOW_CREATED,
    extractData: async (req: Request, res: Response) => ({
      userId: (req as any).user?.userId,
      organizationId: req.body.organizationId,
      workflowId: res.locals?.['workflowId'] || req.body.id,
      metadata: {
        workflowName: req.body.name,
        triggerType: req.body.triggerType,
      },
    }),
    conditions: { statusCode: 201 },
  },
  {
    path: '/api/v1/workflows/:id/execute',
    method: 'POST',
    eventType: ProjectEventType.WORKFLOW_FAILED,
    extractData: async (req: Request, res: Response) =>
      ({
        userId: (req as any).user?.userId,
        workflowId: req.params['id'] || undefined,
        metadata: {
          error: res.locals?.['workflowError'],
          executionId: res.locals?.['executionId'],
        },
      }) as any,
    conditions: { statusCode: 500 },
  },

  // Webhook Events
  {
    path: '/api/v1/webhooks',
    method: 'POST',
    eventType: ProjectEventType.WEBHOOK_CREATED,
    extractData: async (req: Request, res: Response) => ({
      userId: (req as any).user?.userId,
      organizationId: req.body.organizationId,
      webhookId: res.locals?.['webhookId'] || req.body.id,
      metadata: {
        webhookName: req.body.name,
        webhookUrl: req.body.url,
        events: req.body.events,
      },
    }),
    conditions: { statusCode: 201 },
  },
  {
    path: '/api/v1/webhooks/:id/deliveries',
    method: 'POST',
    eventType: ProjectEventType.WEBHOOK_FAILED,
    extractData: async (req: Request, res: Response) =>
      ({
        userId: (req as any).user?.userId,
        webhookId: req.params['id'] || undefined,
        metadata: {
          error: res.locals?.['webhookError'],
          attempt: req.body.attempt,
          responseStatus: req.body.responseStatus,
        },
      }) as any,
    conditions: { statusCode: 500 },
  },
];

/**
 * Event trigger middleware
 * Automatically detects and triggers event notifications
 */
export const eventTriggerMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const originalSend = res.send;
  const originalJson = res.json;
  const originalStatus = res.status;

  // let _responseBody: any = null;
  let statusCode: number = 200;

  // Override res.send to capture response
  res.send = function (body: any) {
    // _responseBody = body;
    return originalSend.call(this, body);
  };

  // Override res.json to capture response
  res.json = function (body: any) {
    // _responseBody = body;
    return originalJson.call(this, body);
  };

  // Override res.status to capture status code
  res.status = function (code: number) {
    statusCode = code;
    return originalStatus.call(this, code);
  };

  // Process response after it's sent
  res.on('finish', async () => {
    try {
      // Find matching event trigger
      const trigger = eventTriggers.find(t => req.path === t.path && req.method === t.method);

      if (!trigger) {
        return;
      }

      // Check conditions
      if (trigger.conditions?.statusCode && statusCode !== trigger.conditions.statusCode) {
        return;
      }

      if (trigger.conditions?.success !== undefined) {
        const isSuccess = statusCode >= 200 && statusCode < 300;
        if (trigger.conditions.success !== isSuccess) {
          return;
        }
      }

      // Extract event data
      const eventData = await trigger.extractData(req, res);

      if (!eventData) {
        return;
      }

      // Add timestamp
      const eventPayload = {
        ...eventData,
        timestamp: new Date(),
      };

      // Trigger event notification asynchronously
      setImmediate(async () => {
        try {
          await eventNotificationService.processEvent({
            eventType: trigger.eventType,
            ...eventPayload,
          });
        } catch (error) {
          logger.error('Error processing event notification:', {
            eventType: trigger.eventType,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      });
    } catch (error) {
      logger.error('Error in event trigger middleware:', error);
    }
  });

  next();
};

/**
 * Manual event trigger function
 * Can be used to manually trigger events from anywhere in the code
 */
export const triggerEvent = async (
  eventType: ProjectEventType,
  data: {
    userId?: string;
    organizationId?: string;
    projectId?: string;
    teamId?: string;
    apiKeyId?: string;
    subscriptionId?: string;
    paymentId?: string;
    webhookId?: string;
    workflowId?: string;
    metadata?: Record<string, any>;
  },
) => {
  try {
    await eventNotificationService.processEvent({
      eventType,
      ...data,
      timestamp: new Date(),
    });
  } catch (error) {
    logger.error('Error manually triggering event:', {
      eventType,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

/**
 * Batch event trigger function
 * Can be used to trigger multiple events at once
 */
export const triggerBatchEvents = async (
  events: Array<{
    eventType: ProjectEventType;
    data: {
      userId?: string;
      organizationId?: string;
      projectId?: string;
      teamId?: string;
      apiKeyId?: string;
      subscriptionId?: string;
      paymentId?: string;
      webhookId?: string;
      workflowId?: string;
      metadata?: Record<string, any>;
    };
  }>,
) => {
  const promises = events.map(event =>
    eventNotificationService.processEvent({
      eventType: event.eventType,
      ...event.data,
      timestamp: new Date(),
    }),
  );

  try {
    await Promise.allSettled(promises);
  } catch (error) {
    logger.error('Error triggering batch events:', error);
  }
};
