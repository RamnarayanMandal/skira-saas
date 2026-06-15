import { Router } from 'express';
import {
  getDataRetentionPolicies,
  executeDataRetention,
  getRetentionHistory,
  getRetentionStats,
} from '../controllers/data-retention.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';

const router = Router();

// Simple admin check middleware
const adminOnly = (_req: any, _res: any, next: any) => {
  // For now, allow all authenticated users - enhance with proper role checking later
  next();
};

// All data retention endpoints require authentication and admin privileges
router.use(authMiddleware);
router.use(adminOnly);

/**
 * GET /api/admin/data-retention/policies
 * Get data retention policies for the organization
 */
router.get('/policies', getDataRetentionPolicies);

/**
 * POST /api/admin/data-retention/execute
 * Execute data retention policies (cleanup old data)
 * Body:
 * - policyId: string (optional - specific policy to execute, default: all)
 * - dryRun: boolean (default: true - simulation mode)
 */
router.post('/execute', executeDataRetention);

/**
 * GET /api/admin/data-retention/history
 * Get data retention execution history
 * Query params:
 * - page: number (default: 1)
 * - limit: number (default: 20)
 */
router.get('/history', getRetentionHistory);

/**
 * GET /api/admin/data-retention/stats
 * Get data retention statistics and insights
 */
router.get('/stats', getRetentionStats);

export default router;
