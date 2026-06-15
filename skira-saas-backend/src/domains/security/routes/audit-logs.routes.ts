import { Router } from 'express';
import {
  getAuditLogs,
  getAuditStats,
  exportAuditLogs,
  getTableHistory,
  getAuditConfig,
  updateAuditConfig,
  cleanupAuditData,
  getAuditLogsByResource,
  getAuditLogsByUser,
  getAuditLogsByOrganization,
  logAuditEntry,
} from '../controllers/audit-logs.controller.js';
import { authMiddleware } from '../../../shared/middlewares/auth';
import {
  auditMiddleware,
  auditCleanupMiddleware,
} from '../../../shared/middlewares/audit.middleware';

const router = Router();

// Simple admin check middleware
const adminOnly = (_req: any, _res: any, next: any) => {
  // For now, allow all authenticated users - can be enhanced later
  // TODO: Implement proper admin role checking
  next();
};

// All audit endpoints require authentication and audit context
router.use(authMiddleware);
router.use(auditMiddleware);
router.use(auditCleanupMiddleware);

// Basic audit log endpoints
router.get('/', adminOnly, getAuditLogs);
router.get('/stats', adminOnly, getAuditStats);
router.get('/export', adminOnly, exportAuditLogs);

// Table history endpoints
router.get('/history/:tableName/:recordId', adminOnly, getTableHistory);

// Audit configuration endpoints
router.get('/config', adminOnly, getAuditConfig);
router.put('/config/:tableName', adminOnly, updateAuditConfig);

// Data management endpoints
router.post('/cleanup', adminOnly, cleanupAuditData);

// Filtered audit log endpoints
router.get('/resource/:resource/:resourceId', adminOnly, getAuditLogsByResource);
router.get('/user/:userId', adminOnly, getAuditLogsByUser);
router.get('/organization/:organizationId', adminOnly, getAuditLogsByOrganization);

/**
 * @swagger
 * /audit-logs/log:
 *   post:
 *     tags: [Audit Logs]
 *     summary: Log frontend audit entry
 *     description: |
 *       Endpoint for frontend to log user actions and events.
 *       This helps with user activity tracking and compliance.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - timestamp
 *               - action
 *             properties:
 *               timestamp:
 *                 type: string
 *                 format: date-time
 *                 description: Event timestamp
 *               action:
 *                 type: string
 *                 description: User action performed
 *                 example: "tab_switch"
 *               details:
 *                 type: object
 *                 description: Additional action details
 *               userAgent:
 *                 type: string
 *                 description: User agent string
 *               url:
 *                 type: string
 *                 description: URL where action occurred
 *               ip:
 *                 type: string
 *                 description: IP address
 *     responses:
 *       200:
 *         description: Audit log entry recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Invalid request data
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/log', authMiddleware, auditMiddleware, logAuditEntry);

export default router;
