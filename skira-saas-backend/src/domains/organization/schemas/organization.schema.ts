/**
 * Organization Validation Schemas
 *
 * Zod schemas for validating organization-related requests
 */

import { z } from 'zod';

// Base schemas for common patterns
const slugSchema = z
  .string()
  .min(2, 'Slug must be at least 2 characters')
  .max(50, 'Slug must be less than 50 characters')
  .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
  .refine(
    val => !val.startsWith('-') && !val.endsWith('-'),
    'Slug cannot start or end with a hyphen',
  );

const emailSchema = z.string().email('Invalid email format');

const urlSchema = z.string().url('Invalid URL format').optional();

// Organization schemas
export const createOrganizationSchema = z.object({
  name: z
    .string()
    .min(1, 'Organization name is required')
    .max(100, 'Organization name must be less than 100 characters')
    .trim(),
  slug: slugSchema.optional(),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  industry: z.string().max(100, 'Industry must be less than 100 characters').optional(),
  size: z
    .enum(['INDIVIDUAL', 'STARTUP', 'SMALL', 'MEDIUM', 'LARGE', 'ENTERPRISE'])
    .default('STARTUP'),
  website: urlSchema,
  contactEmail: emailSchema.optional(),
  billingEmail: emailSchema.optional(),
});

export const updateOrganizationSchema = createOrganizationSchema.partial().omit({ slug: true });

// Member management schemas
export const inviteMemberSchema = z.object({
  email: emailSchema,
  role: z.enum(['OWNER', 'ADMIN', 'DEVELOPER', 'MEMBER', 'BILLING', 'VIEWER']),
  permissions: z.array(z.string()).optional(),
  message: z.string().max(500, 'Message must be less than 500 characters').optional(),
});

export const updateMemberSchema = z.object({
  role: z.enum(['OWNER', 'ADMIN', 'DEVELOPER', 'MEMBER', 'BILLING', 'VIEWER']).optional(),
  permissions: z.array(z.string()).optional(),
});

// Project management schemas
export const createProjectSchema = z.object({
  name: z
    .string()
    .min(1, 'Project name is required')
    .max(100, 'Project name must be less than 100 characters')
    .trim(),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  environment: z.enum(['DEVELOPMENT', 'STAGING', 'PRODUCTION', 'TESTING']),
});

export const updateProjectSchema = z.object({
  name: z
    .string()
    .min(1, 'Project name is required')
    .max(100, 'Project name must be less than 100 characters')
    .trim()
    .optional(),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  status: z.enum(['ACTIVE', 'ARCHIVED', 'DISABLED']).optional(),
  settings: z.record(z.any()).optional(),
});

// Organization settings schemas
export const updateOrganizationSettingsSchema = z.object({
  branding: z
    .object({
      primaryColor: z
        .string()
        .regex(/^#[0-9A-F]{6}$/i, 'Invalid color format')
        .optional(),
      secondaryColor: z
        .string()
        .regex(/^#[0-9A-F]{6}$/i, 'Invalid color format')
        .optional(),
      logo: urlSchema,
    })
    .optional(),
  security: z
    .object({
      ssoEnabled: z.boolean().optional(),
      ssoProvider: z.string().optional(),
      ipWhitelist: z.array(z.string().ip()).optional(),
      requireMfa: z.boolean().optional(),
    })
    .optional(),
  notifications: z
    .object({
      webhookUrl: urlSchema,
      emailNotifications: z.boolean().optional(),
      slackWebhook: urlSchema,
    })
    .optional(),
  billing: z
    .object({
      autoTopup: z.boolean().optional(),
      topupAmount: z.number().positive().optional(),
      billingEmails: z.array(emailSchema).optional(),
    })
    .optional(),
});

// Query parameter schemas
export const organizationListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'DISABLED', 'PENDING']).optional(),
  size: z.enum(['INDIVIDUAL', 'STARTUP', 'SMALL', 'MEDIUM', 'LARGE', 'ENTERPRISE']).optional(),
  sortBy: z.enum(['name', 'createdAt', 'updatedAt', 'memberCount']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const memberListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  role: z.enum(['OWNER', 'ADMIN', 'DEVELOPER', 'MEMBER', 'BILLING', 'VIEWER']).optional(),
  status: z.enum(['PENDING', 'ACTIVE', 'SUSPENDED', 'DISABLED']).optional(),
  search: z.string().optional(),
});

export const projectListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.enum(['ACTIVE', 'ARCHIVED', 'DISABLED']).optional(),
  environment: z.enum(['DEVELOPMENT', 'STAGING', 'PRODUCTION', 'TESTING']).optional(),
  search: z.string().optional(),
});

// Analytics and usage query schemas
export const analyticsQuerySchema = z.object({
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  granularity: z.enum(['day', 'week', 'month']).default('day'),
  metrics: z.array(z.enum(['apiCalls', 'cost', 'errors', 'responseTime'])).optional(),
});

// Webhook schemas
export const createWebhookSchema = z.object({
  name: z
    .string()
    .min(1, 'Webhook name is required')
    .max(100, 'Webhook name must be less than 100 characters'),
  url: z.string().url('Invalid webhook URL'),
  events: z.array(z.string()).min(1, 'At least one event must be selected'),
  retryPolicy: z
    .object({
      maxRetries: z.number().int().min(0).max(10).default(3),
      retryDelay: z.number().int().min(1000).max(300000).default(5000), // 1s to 5min
    })
    .optional(),
});

export const updateWebhookSchema = createWebhookSchema.partial();

// Parameter validation schemas
export const organizationParamsSchema = z.object({
  organizationId: z.string().min(1, 'Organization ID is required'),
});

export const memberParamsSchema = z.object({
  organizationId: z.string().min(1, 'Organization ID is required'),
  memberId: z.string().cuid('Invalid member ID'),
});

export const projectParamsSchema = z.object({
  organizationId: z.string().cuid('Invalid organization ID'),
  projectId: z.string().cuid('Invalid project ID'),
});

export const webhookParamsSchema = z.object({
  organizationId: z.string().cuid('Invalid organization ID'),
  webhookId: z.string().cuid('Invalid webhook ID'),
});

// Bulk operations schemas
export const bulkInviteMembersSchema = z.object({
  invitations: z.array(inviteMemberSchema).min(1).max(50),
});

export const bulkUpdateMembersSchema = z.object({
  updates: z
    .array(
      z.object({
        memberId: z.string().cuid(),
        ...updateMemberSchema.shape,
      }),
    )
    .min(1)
    .max(50),
});

// Export types
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type UpdateOrganizationSettingsInput = z.infer<typeof updateOrganizationSettingsSchema>;
export type OrganizationListQuery = z.infer<typeof organizationListQuerySchema>;
export type MemberListQuery = z.infer<typeof memberListQuerySchema>;
export type ProjectListQuery = z.infer<typeof projectListQuerySchema>;
export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>;
export type CreateWebhookInput = z.infer<typeof createWebhookSchema>;
export type UpdateWebhookInput = z.infer<typeof updateWebhookSchema>;
