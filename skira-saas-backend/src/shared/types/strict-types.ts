/**
 * Strict Type Definitions
 *
 * This file contains type definitions that work with exactOptionalPropertyTypes: true
 * to ensure proper handling of undefined vs null values in TypeScript.
 */

// Utility type to make optional properties explicitly handle undefined
export type StrictOptional<T> = {
  [K in keyof T]-?: T[K] extends undefined ? never : T[K];
};

// Email Template Data with strict optional handling
export interface StrictEmailTemplateData {
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  variables: string[];
  category: 'AUTH' | 'MARKETING' | 'TRANSACTIONAL' | 'SYSTEM' | 'SUPPORT';
  isActive?: boolean;
  description?: string;
  organizationId?: string;
  createdBy: string;
}

// Email Template Query with strict optional handling
export interface StrictEmailTemplateQuery {
  organizationId?: string;
  category?: 'AUTH' | 'MARKETING' | 'TRANSACTIONAL' | 'SYSTEM' | 'SUPPORT';
  isActive?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}

// Email Template Update Data with strict optional handling
export interface StrictEmailTemplateUpdateData {
  name?: string;
  category?: 'AUTH' | 'MARKETING' | 'TRANSACTIONAL' | 'SYSTEM' | 'SUPPORT';
  isActive?: boolean;
  description?: string;
  subject?: string;
  variables?: string[];
  htmlContent?: string;
  textContent?: string;
}

// Invitation Request with strict optional handling
export interface StrictInvitationRequest {
  email: string;
  organizationId: string;
  inviterId: string;
  role?: string;
  permissions?: string[];
  expiresInHours?: number;
  message?: string;
}

// Invitation Query with strict optional handling
export interface StrictInvitationQuery {
  status?: 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'FAILED';
  limit?: number;
  offset?: number;
}

// User Profile Update with strict optional handling
export interface StrictUserProfileUpdate {
  fullName?: string;
  email?: string;
}

// Helper function to convert undefined to null for database operations
export function undefinedToNull<T extends Record<string, any>>(obj: T): T {
  const result = {} as T;
  for (const [key, value] of Object.entries(obj)) {
    result[key as keyof T] = value === undefined ? null : value;
  }
  return result;
}

// Helper function to convert null to undefined for API responses
export function nullToUndefined<T extends Record<string, any>>(obj: T): T {
  const result = {} as T;
  for (const [key, value] of Object.entries(obj)) {
    result[key as keyof T] = value === null ? undefined : value;
  }
  return result;
}

// Helper function to ensure string values are not null/undefined
export function ensureString(value: string | null | undefined): string {
  return value || '';
}

// Helper function to ensure optional string values
export function ensureOptionalString(value: string | null | undefined): string | undefined {
  return value || undefined;
}

