import { PermissionManager } from '@/lib/security';

// Role-based constants
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MANAGER: 'manager',
  DEVELOPER: 'developer',
  MEMBER: 'member',
  BILLING: 'billing',
  VIEWER: 'viewer',
} as const;

export const PERMISSIONS = {
  // User management
  USER_READ: 'user:read',
  USER_WRITE: 'user:write',
  USER_DELETE: 'user:delete',

  // Organization management
  ORG_READ: 'organization:read',
  ORG_WRITE: 'organization:write',
  ORG_DELETE: 'organization:delete',
  ORG_MANAGE_MEMBERS: 'organization:manage_members',

  // API Key management
  API_KEY_READ: 'api_key:read',
  API_KEY_WRITE: 'api_key:write',
  API_KEY_DELETE: 'api_key:delete',

  // Notification management
  NOTIFICATION_READ: 'notification:read',
  NOTIFICATION_WRITE: 'notification:write',
  NOTIFICATION_SEND: 'notification:send',

  // Security management
  SECURITY_READ: 'security:read',
  SECURITY_WRITE: 'security:write',
  SECURITY_ADMIN: 'security:admin',

  // Billing
  BILLING_READ: 'billing:read',
  BILLING_WRITE: 'billing:write',

  // Analytics
  ANALYTICS_READ: 'analytics:read',
  ANALYTICS_WRITE: 'analytics:write',

  // Audit logs
  AUDIT_READ: 'audit:read',

  // System administration
  SYSTEM_ADMIN: 'system:admin',
} as const;

// Role permission mappings
export const ROLE_PERMISSIONS = {
  [USER_ROLES.SUPER_ADMIN]: ['*'], // All permissions

  [USER_ROLES.ADMIN]: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_WRITE,
    PERMISSIONS.ORG_READ,
    PERMISSIONS.ORG_WRITE,
    PERMISSIONS.ORG_MANAGE_MEMBERS,
    PERMISSIONS.API_KEY_READ,
    PERMISSIONS.API_KEY_WRITE,
    PERMISSIONS.API_KEY_DELETE,
    PERMISSIONS.NOTIFICATION_READ,
    PERMISSIONS.NOTIFICATION_WRITE,
    PERMISSIONS.NOTIFICATION_SEND,
    PERMISSIONS.SECURITY_READ,
    PERMISSIONS.SECURITY_WRITE,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.AUDIT_READ,
  ],

  [USER_ROLES.MANAGER]: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.ORG_READ,
    PERMISSIONS.ORG_MANAGE_MEMBERS,
    PERMISSIONS.API_KEY_READ,
    PERMISSIONS.API_KEY_WRITE,
    PERMISSIONS.NOTIFICATION_READ,
    PERMISSIONS.NOTIFICATION_WRITE,
    PERMISSIONS.ANALYTICS_READ,
  ],

  [USER_ROLES.DEVELOPER]: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.ORG_READ,
    PERMISSIONS.API_KEY_READ,
    PERMISSIONS.API_KEY_WRITE,
    PERMISSIONS.NOTIFICATION_READ,
    PERMISSIONS.ANALYTICS_READ,
  ],

  [USER_ROLES.MEMBER]: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.ORG_READ,
    PERMISSIONS.API_KEY_READ,
    PERMISSIONS.NOTIFICATION_READ,
  ],

  [USER_ROLES.BILLING]: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.ORG_READ,
    PERMISSIONS.BILLING_READ,
    PERMISSIONS.BILLING_WRITE,
    PERMISSIONS.ANALYTICS_READ,
  ],

  [USER_ROLES.VIEWER]: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.ORG_READ,
    PERMISSIONS.API_KEY_READ,
    PERMISSIONS.NOTIFICATION_READ,
    PERMISSIONS.ANALYTICS_READ,
  ],
} as const;

// Utility functions
export const usePermissions = () => {
  return {
    hasPermission: PermissionManager.hasPermission,
    hasRole: PermissionManager.hasRole,
    checkMultiple: PermissionManager.checkMultiplePermissions,
  };
};

// Permission checking utilities
export const PermissionUtils = {
  hasAccessToButton(requiredPermissions: string[] = [], requiredRole?: string): boolean {
    if (requiredRole && !PermissionManager.hasRole(requiredRole)) {
      return false;
    }

    if (requiredPermissions.length > 0) {
      return PermissionManager.checkMultiplePermissions(requiredPermissions);
    }

    return true;
  },

  hasAccessToLink(requiredPermissions: string[] = [], requiredRole?: string): boolean {
    if (requiredRole && !PermissionManager.hasRole(requiredRole)) {
      return false;
    }

    if (requiredPermissions.length > 0) {
      return PermissionManager.checkMultiplePermissions(requiredPermissions);
    }

    return true;
  },

  checkComponentAccess(
    requiredPermissions: string[] = [],
    requiredRole?: string,
    requireAll = false
  ): boolean {
    if (requiredRole && !PermissionManager.hasRole(requiredRole)) {
      return false;
    }

    if (requiredPermissions.length > 0) {
      return PermissionManager.checkMultiplePermissions(requiredPermissions, requireAll);
    }

    return true;
  },
};
