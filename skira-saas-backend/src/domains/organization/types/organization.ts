/**
 * Organization Type Definitions
 *
 * Enterprise-level type definitions for organization management
 */

// Base types (will be replaced with Prisma types after migration)
interface BaseOrganization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  website?: string;
  size: string;
  industry?: string;
  country?: string;
  timezone?: string;
  logoUrl?: string;
  status: string;
  subscriptionPlan: string;
  subscriptionStatus: string;
  billingEmail?: string;
  settings: any;
  metadata: any;
  createdAt: Date;
  updatedAt: Date;
}

interface BaseOrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: string;
  permissions: any;
  status: string;
  invitedAt?: Date;
  joinedAt?: Date;
  invitedBy?: string;
  metadata: any;
  createdAt: Date;
  updatedAt: Date;
}

interface BaseProject {
  id: string;
  name: string;
  description?: string;
  organizationId: string;
  environment: string;
  status: string;
  settings: any;
  metadata: any;
  createdAt: Date;
  updatedAt: Date;
}

interface BaseApiKey {
  id: string;
  name: string;
  description?: string;
  keyPrefix: string;
  keyHash: string;
  organizationId: string;
  projectId?: string;
  userId: string;
  environment: string;
  scopes: string[];
  permissions: any;
  rateLimit: number;
  quotaLimit?: number;
  currentUsage: number;
  lastUsedAt?: Date;
  lastUsedIp?: string;
  usageResetDate: Date;
  status: string;
  ipWhitelist: string[];
  referrerPolicy?: string;
  expiresAt?: Date;
  revokedAt?: Date;
  revokedBy?: string;
  revokedReason?: string;
  metadata: any;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// interface BaseBillingRecord {
//   id: string;
//   organizationId: string;
//   amount: number;
//   currency: string;
//   description: string;
//   status: string;
//   billingPeriodStart: Date;
//   billingPeriodEnd: Date;
//   dueDate: Date;
//   paidAt?: Date;
//   metadata: any;
//   createdAt: Date;
//   updatedAt: Date;
// }

// Organization with related data
export interface OrganizationWithMembers extends BaseOrganization {
  members: OrganizationMemberWithUser[];
  projects: BaseProject[];
  apiKeys: BaseApiKey[];
  _count: {
    members: number;
    projects: number;
    apiKeys: number;
    notifications: number;
  };
}

export interface OrganizationMemberWithUser extends BaseOrganizationMember {
  user: {
    id: string;
    email: string | null;
    fullName: string | null;
    mobile: string | null;
    isActive: boolean;
  };
}

// Organization creation and update types
export interface CreateOrganizationRequest {
  name: string;
  slug?: string;
  description?: string;
  industry?: string;
  size?: 'INDIVIDUAL' | 'STARTUP' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'ENTERPRISE';
  website?: string;
  contactEmail?: string;
  billingEmail?: string;
}

export interface UpdateOrganizationRequest {
  name?: string;
  description?: string;
  industry?: string;
  size?: 'INDIVIDUAL' | 'STARTUP' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'ENTERPRISE';
  website?: string;
  contactEmail?: string;
  billingEmail?: string;
  settings?: Record<string, any>;
}

// Member invitation and management
export interface InviteMemberRequest {
  email: string;
  role: 'OWNER' | 'ADMIN' | 'DEVELOPER' | 'MEMBER' | 'BILLING' | 'VIEWER';
  permissions?: string[];
  message?: string;
}

export interface UpdateMemberRequest {
  role?: 'OWNER' | 'ADMIN' | 'DEVELOPER' | 'MEMBER' | 'BILLING' | 'VIEWER';
  permissions?: string[];
}

// Organization settings
export interface OrganizationSettings {
  branding?: {
    primaryColor?: string;
    secondaryColor?: string;
    logo?: string;
  };
  security?: {
    ssoEnabled?: boolean;
    ssoProvider?: string;
    ipWhitelist?: string[];
    requireMfa?: boolean;
  };
  notifications?: {
    webhookUrl?: string;
    emailNotifications?: boolean;
    slackWebhook?: string;
  };
  billing?: {
    autoTopup?: boolean;
    topupAmount?: number;
    billingEmails?: string[];
  };
}

// Analytics and usage types
export interface OrganizationUsage {
  period: string;
  apiCalls: number;
  smsCount: number;
  emailCount: number;
  pushCount: number;
  totalCost: number;
  currency: string;
  breakdown: {
    date: string;
    apiCalls: number;
    cost: number;
  }[];
}

export interface OrganizationAnalytics {
  totalMembers: number;
  totalProjects: number;
  totalApiKeys: number;
  monthlyUsage: OrganizationUsage;
  topEndpoints: {
    endpoint: string;
    calls: number;
    avgResponseTime: number;
  }[];
  errorRate: number;
  uptime: number;
}

// Project management within organization
export interface CreateProjectRequest {
  name: string;
  description?: string;
  environment: 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION' | 'TESTING';
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  status?: 'ACTIVE' | 'ARCHIVED' | 'DISABLED';
  settings?: Record<string, any>;
}

// Response wrapper types
export interface OrganizationResponse {
  success: boolean;
  message: string;
  data: OrganizationWithMembers;
}

export interface OrganizationListResponse {
  success: boolean;
  message: string;
  data: {
    organizations: BaseOrganization[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

export interface MemberListResponse {
  success: boolean;
  message: string;
  data: {
    members: OrganizationMemberWithUser[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

// Permission system
export type OrganizationPermission =
  | 'org:read'
  | 'org:write'
  | 'org:delete'
  | 'members:read'
  | 'members:write'
  | 'members:invite'
  | 'members:remove'
  | 'projects:read'
  | 'projects:write'
  | 'projects:delete'
  | 'apikeys:read'
  | 'apikeys:write'
  | 'apikeys:delete'
  | 'billing:read'
  | 'billing:write'
  | 'analytics:read'
  | 'settings:read'
  | 'settings:write';

export interface OrganizationPermissions {
  [key: string]: OrganizationPermission[];
}

// Role definitions with default permissions
export const DEFAULT_ROLE_PERMISSIONS: OrganizationPermissions = {
  OWNER: [
    'org:read',
    'org:write',
    'org:delete',
    'members:read',
    'members:write',
    'members:invite',
    'members:remove',
    'projects:read',
    'projects:write',
    'projects:delete',
    'apikeys:read',
    'apikeys:write',
    'apikeys:delete',
    'billing:read',
    'billing:write',
    'analytics:read',
    'settings:read',
    'settings:write',
  ],
  ADMIN: [
    'org:read',
    'org:write',
    'members:read',
    'members:write',
    'members:invite',
    'projects:read',
    'projects:write',
    'projects:delete',
    'apikeys:read',
    'apikeys:write',
    'apikeys:delete',
    'analytics:read',
    'settings:read',
    'settings:write',
  ],
  DEVELOPER: [
    'org:read',
    'members:read',
    'projects:read',
    'apikeys:read',
    'apikeys:write',
    'analytics:read',
  ],
  MEMBER: ['org:read', 'members:read', 'projects:read', 'apikeys:read'],
  BILLING: ['org:read', 'billing:read', 'billing:write', 'analytics:read'],
  VIEWER: ['org:read', 'members:read', 'projects:read', 'analytics:read'],
};
