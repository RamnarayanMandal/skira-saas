import { z } from 'zod';

// User profile validation schemas
export const UpdateUserProfileSchema = z.object({
  body: z
    .object({
      fullName: z
        .string()
        .min(2, 'Full name must be at least 2 characters')
        .max(100, 'Full name must not exceed 100 characters')
        .regex(/^[a-zA-Z\s]+$/, 'Full name must contain only letters and spaces')
        .optional(),
      email: z.string().email('Invalid email format').optional(),
    })
    .strict(), // Reject unknown properties
});

// User ID validation for params
export const UserIdParamSchema = z.object({
  params: z.object({
    id: z.string().cuid('Invalid user ID format'),
  }),
});

// Query schemas for user endpoints
export const UserQuerySchema = z.object({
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
    search: z
      .string()
      .min(1, 'Search term must not be empty')
      .max(100, 'Search term too long')
      .optional(),
    sortBy: z.enum(['createdAt', 'updatedAt', 'fullName', 'email']).optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  }),
});

// User preferences schema
export const UserPreferencesSchema = z.object({
  body: z
    .object({
      emailNotifications: z.boolean().optional(),
      smsNotifications: z.boolean().optional(),
      pushNotifications: z.boolean().optional(),
      marketingEmails: z.boolean().optional(),
      language: z.enum(['en', 'hi', 'te', 'ta', 'bn', 'mr', 'gu']).optional().default('en'),
      timezone: z
        .string()
        .regex(/^[A-Za-z_/]+$/, 'Invalid timezone format')
        .optional()
        .default('Asia/Kolkata'),
      theme: z.enum(['light', 'dark', 'auto']).optional().default('auto'),
    })
    .strict(),
});

// Change password schema (for future password-based auth)
export const ChangePasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .max(128, 'Password too long'),
      newPassword: z
        .string()
        .min(8, 'New password must be at least 8 characters')
        .max(128, 'Password too long')
        .regex(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
          'Password must contain uppercase, lowercase, number and special character',
        ),
    })
    .strict(),
});

// Bulk user operations schema
export const BulkUserOperationSchema = z.object({
  body: z
    .object({
      userIds: z
        .array(z.string().cuid('Invalid user ID format'))
        .min(1, 'At least one user ID required')
        .max(100, 'Too many user IDs (max 100)'),
      operation: z.enum(['activate', 'deactivate', 'delete']),
    })
    .strict(),
});

// Export types for TypeScript
export type UpdateUserProfileRequest = z.infer<typeof UpdateUserProfileSchema>['body'];
export type UserPreferencesRequest = z.infer<typeof UserPreferencesSchema>['body'];
export type UserQueryParams = z.infer<typeof UserQuerySchema>['query'];
export type BulkUserOperationRequest = z.infer<typeof BulkUserOperationSchema>['body'];
