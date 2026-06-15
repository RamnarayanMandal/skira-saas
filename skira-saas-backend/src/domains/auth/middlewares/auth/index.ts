/**
 * @fileoverview Authentication Middlewares Export
 * @description Central export point for all authentication-related middlewares
 */

// Auth middleware exports
export { authMiddleware } from './auth.middleware';
export { rbac } from './rbac.middleware';

// Re-export types
export type { AuthenticatedRequest } from './auth.middleware';
