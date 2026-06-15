import { Router } from 'express';
import {
  exportUserData,
  getExportStatus,
  requestDataDeletion,
  cancelDataDeletion,
} from '../controllers/gdpr.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';

const router = Router();

// All GDPR endpoints require authentication
router.use(authMiddleware);

/**
 * GET /api/users/export-data
 * Export user data for GDPR compliance (Article 15 - Right to data portability)
 * Query params:
 * - format: 'json' | 'csv' (default: 'json')
 */
router.get('/export-data', exportUserData);

/**
 * GET /api/users/export-status/:exportId
 * Get status of data export request
 */
router.get('/export-status/:exportId', getExportStatus);

/**
 * POST /api/users/deletion-request
 * Request data deletion for GDPR compliance (Article 17 - Right to erasure)
 * Body:
 * - reason: string (optional)
 * - confirmEmail: string (required - must match user's email)
 */
router.post('/deletion-request', requestDataDeletion);

/**
 * POST /api/users/deletion-requests/:requestId/cancel
 * Cancel a pending data deletion request
 */
router.post('/deletion-requests/:requestId/cancel', cancelDataDeletion);

export default router;
