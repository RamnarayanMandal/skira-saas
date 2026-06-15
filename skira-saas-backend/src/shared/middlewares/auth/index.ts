/**
 * Auth Middlewares - Re-export from domain locations
 */

// Re-export auth middleware from auth domain
export { authMiddleware } from '../../../domains/auth/middlewares/auth/auth.middleware';
export { rbac as rbacMiddleware } from '../../../domains/auth/middlewares/auth/rbac.middleware';

// Re-export for backwards compatibility
export { authMiddleware as default } from '../../../domains/auth/middlewares/auth/auth.middleware';

// Type exports
export type { AuthenticatedRequest } from '../../../domains/auth/middlewares/auth/auth.middleware';
