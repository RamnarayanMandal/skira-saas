import { z } from 'zod';

// Notification types and categories
const NotificationTypeEnum = z.enum(['SMS', 'EMAIL', 'PUSH', 'IN_APP']);
const NotificationCategoryEnum = z.enum([
  'AUTH',
  'MARKETING',
  'TRANSACTIONAL',
  'SYSTEM',
  'SUPPORT',
]);
const NotificationPriorityEnum = z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']);
const NotificationStatusEnum = z.enum([
  'PENDING',
  'PROCESSING',
  'SENT',
  'DELIVERED',
  'FAILED',
  'CANCELLED',
  'EXPIRED',
]);
// const DeliveryStatusEnum = z.enum(['PENDING', 'SENT', 'DELIVERED', 'FAILED', 'BOUNCED', 'REJECTED', 'CANCELLED']);

// Template schemas
export const CreateTemplateSchema = z.object({
  body: z
    .object({
      name: z
        .string()
        .min(3, 'Template name must be at least 3 characters')
        .max(100, 'Template name too long')
        .regex(
          /^[a-z0-9_]+$/,
          'Template name must be lowercase letters, numbers, and underscores only',
        ),
      type: NotificationTypeEnum,
      category: NotificationCategoryEnum,
      subject: z
        .string()
        .min(1, 'Subject is required for email templates')
        .max(200, 'Subject too long')
        .optional(),
      content: z
        .string()
        .min(10, 'Content must be at least 10 characters')
        .max(5000, 'Content too long'),
      variables: z.array(z.string().min(1, 'Variable name cannot be empty')).optional().default([]),
      metadata: z.record(z.unknown()).optional(),
    })
    .strict()
    .refine(
      data => {
        if (data.type === 'EMAIL' && !data.subject) {
          return false;
        }
        return true;
      },
      {
        message: 'Subject is required for email templates',
        path: ['subject'],
      },
    ),
});

export const UpdateTemplateSchema = z.object({
  body: z
    .object({
      subject: z.string().min(1, 'Subject cannot be empty').max(200, 'Subject too long').optional(),
      content: z
        .string()
        .min(10, 'Content must be at least 10 characters')
        .max(5000, 'Content too long')
        .optional(),
      variables: z.array(z.string().min(1, 'Variable name cannot be empty')).optional(),
      isActive: z.boolean().optional(),
      metadata: z.record(z.unknown()).optional(),
    })
    .strict(),
});

// Send notification schemas
export const SendNotificationSchema = z.object({
  body: z
    .object({
      templateName: z.string().min(1, 'Template name is required').optional(),
      type: NotificationTypeEnum,
      recipient: z
        .string()
        .min(1, 'Recipient is required')
        .refine(_val => {
          // Validate based on type in the parent object
          return true; // Will be validated in the controller based on type
        }),
      subject: z.string().min(1, 'Subject is required').max(200, 'Subject too long').optional(),
      content: z.string().min(1, 'Content is required').max(5000, 'Content too long').optional(),
      variables: z.record(z.string()).optional().default({}),
      priority: NotificationPriorityEnum.optional().default('NORMAL'),
      scheduledAt: z
        .string()
        .datetime('Invalid datetime format')
        .transform(str => new Date(str))
        .refine(date => date > new Date(), 'Scheduled time must be in the future')
        .optional(),
      expiresAt: z
        .string()
        .datetime('Invalid datetime format')
        .transform(str => new Date(str))
        .optional(),
      metadata: z.record(z.unknown()).optional(),
    })
    .strict()
    .refine(
      data => {
        // Either templateName or content must be provided
        return data.templateName || data.content;
      },
      {
        message: 'Either templateName or content must be provided',
        path: ['content'],
      },
    )
    .refine(
      data => {
        // Email type must have subject
        if (data.type === 'EMAIL' && !data.subject && !data.templateName) {
          return false;
        }
        return true;
      },
      {
        message: 'Subject is required for email notifications',
        path: ['subject'],
      },
    ),
});

// Query schemas
export const NotificationQuerySchema = z.object({
  query: z.object({
    type: NotificationTypeEnum.optional(),
    status: NotificationStatusEnum.optional(),
    priority: NotificationPriorityEnum.optional(),
    startDate: z
      .string()
      .datetime('Invalid start date format')
      .transform(str => new Date(str))
      .optional(),
    endDate: z
      .string()
      .datetime('Invalid end date format')
      .transform(str => new Date(str))
      .optional(),
    page: z
      .string()
      .regex(/^\d+$/, 'Page must be a number')
      .transform(Number)
      .refine(val => val > 0, 'Page must be greater than 0')
      .optional()
      .default('1'),
    limit: z
      .string()
      .regex(/^\d+$/, 'Limit must be a number')
      .transform(Number) // yahan string -> number
      .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
      .optional()
      .default('10'),
    sortBy: z
      .enum(['createdAt', 'updatedAt', 'scheduledAt', 'priority'])
      .optional()
      .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  }),
});

export const TemplateQuerySchema = z.object({
  query: z.object({
    type: NotificationTypeEnum.optional(),
    category: NotificationCategoryEnum.optional(),
    isActive: z
      .string()
      .regex(/^(true|false)$/, 'isActive must be true or false')
      .transform(str => str === 'true')
      .optional(),
    search: z
      .string()
      .min(1, 'Search term must not be empty')
      .max(100, 'Search term too long')
      .optional(),
    page: z
      .string()
      .regex(/^\d+$/, 'Page must be a number')
      .transform(Number)
      .refine(val => val > 0, 'Page must be greater than 0')
      .optional()
      .default('1'),
    limit: z
      .string()
      .regex(/^\d+$/, 'Limit must be a number')
      .transform(Number) // yahan string -> number
      .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
      .optional()
      .default('10'),
  }),
});

// Analytics schema
export const AnalyticsQuerySchema = z.object({
  query: z.object({
    startDate: z
      .string()
      .datetime('Invalid start date format')
      .transform(str => new Date(str)),
    endDate: z
      .string()
      .datetime('Invalid end date format')
      .transform(str => new Date(str)),
    type: NotificationTypeEnum.optional(),
    category: NotificationCategoryEnum.optional(),
    groupBy: z
      .enum(['day', 'week', 'month', 'type', 'category', 'status'])
      .optional()
      .default('day'),
  }),
});

// Preferences schema
export const NotificationPreferencesSchema = z.object({
  body: z
    .object({
      smsEnabled: z.boolean().optional(),
      emailEnabled: z.boolean().optional(),
      pushEnabled: z.boolean().optional(),
      authNotifications: z.boolean().optional(),
      marketingNotifications: z.boolean().optional(),
      transactionalNotifications: z.boolean().optional(),
      systemNotifications: z.boolean().optional(),
      quietHoursStart: z
        .string()
        .regex(/^([0-1]?\d|2[0-3]):[0-5]\d$/, 'Invalid time format (HH:MM)')
        .optional(),
      quietHoursEnd: z
        .string()
        .regex(/^([0-1]?\d|2[0-3]):[0-5]\d$/, 'Invalid time format (HH:MM)')
        .optional(),
      timezone: z.string().min(1, 'Timezone is required').optional(),
      preferredPhone: z
        .string()
        .regex(/^(\+91|91)?[6-9]\d{9}$/, 'Invalid phone number format')
        .optional(),
      preferredEmail: z.string().email('Invalid email format').optional(),
    })
    .strict(),
});

// Param schemas
export const NotificationIdParamSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid notification ID format'),
  }),
});

export const TemplateIdParamSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid template ID format'),
  }),
});

export const TemplateNameParamSchema = z.object({
  params: z.object({
    name: z.string().min(1, 'Template name is required').max(100, 'Template name too long'),
  }),
});

// Export types for TypeScript
export type CreateTemplateRequest = z.infer<typeof CreateTemplateSchema>['body'];
export type UpdateTemplateRequest = z.infer<typeof UpdateTemplateSchema>['body'];
export type SendNotificationRequest = z.infer<typeof SendNotificationSchema>['body'];
export type NotificationQueryParams = z.infer<typeof NotificationQuerySchema>['query'];
export type TemplateQueryParams = z.infer<typeof TemplateQuerySchema>['query'];
export type AnalyticsQueryParams = z.infer<typeof AnalyticsQuerySchema>['query'];
export type NotificationPreferencesRequest = z.infer<typeof NotificationPreferencesSchema>['body'];

// Event notification schemas
export const EventConfigUpdateSchema = z.object({
  body: z
    .object({
      templateName: z.string().min(1, 'Template name is required').optional(),
      templateType: NotificationTypeEnum.optional(),
      category: NotificationCategoryEnum.optional(),
      priority: NotificationPriorityEnum.optional(),
      enabled: z.boolean().optional(),
      recipients: z.enum(['user', 'admin', 'all']).optional(),
    })
    .strict(),
});

export const EventConfigQuerySchema = z.object({
  query: z.object({
    eventType: z.string().min(1, 'Event type is required').optional(),
    enabled: z
      .string()
      .regex(/^(true|false)$/, 'enabled must be true or false')
      .transform(str => str === 'true')
      .optional(),
  }),
});

export const EventTestSchema = z.object({
  body: z
    .object({
      eventType: z.string().min(1, 'Event type is required'),
      userId: z.string().min(1, 'User ID is required').optional(),
      organizationId: z.string().min(1, 'Organization ID is required').optional(),
      metadata: z.record(z.unknown()).optional(),
    })
    .strict(),
});

export const BulkEventConfigUpdateSchema = z.object({
  body: z
    .object({
      configs: z
        .array(
          z.object({
            eventType: z.string().min(1, 'Event type is required'),
            templateName: z.string().min(1, 'Template name is required').optional(),
            templateType: NotificationTypeEnum.optional(),
            category: NotificationCategoryEnum.optional(),
            priority: NotificationPriorityEnum.optional(),
            enabled: z.boolean().optional(),
            recipients: z.enum(['user', 'admin', 'all']).optional(),
          }),
        )
        .min(1, 'At least one config is required'),
    })
    .strict(),
});

export const EventToggleSchema = z.object({
  body: z
    .object({
      enabled: z.boolean(),
    })
    .strict(),
});

export const EventStatsQuerySchema = z.object({
  query: z.object({
    startDate: z
      .string()
      .datetime('Invalid start date format')
      .transform(str => new Date(str))
      .optional(),
    endDate: z
      .string()
      .datetime('Invalid end date format')
      .transform(str => new Date(str))
      .optional(),
    organizationId: z.string().min(1, 'Organization ID is required').optional(),
  }),
});

export const EventHistoryQuerySchema = z.object({
  query: z.object({
    page: z
      .string()
      .regex(/^\d+$/, 'Page must be a number')
      .transform(Number)
      .refine(val => val > 0, 'Page must be greater than 0')
      .optional()
      .default('1'),
    limit: z
      .string()
      .regex(/^\d+$/, 'Limit must be a number')
      .transform(Number)
      .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
      .optional()
      .default('10'),
    eventType: z.string().min(1, 'Event type is required').optional(),
    status: z.string().min(1, 'Status is required').optional(),
    organizationId: z.string().min(1, 'Organization ID is required').optional(),
    startDate: z
      .string()
      .datetime('Invalid start date format')
      .transform(str => new Date(str))
      .optional(),
    endDate: z
      .string()
      .datetime('Invalid end date format')
      .transform(str => new Date(str))
      .optional(),
  }),
});
