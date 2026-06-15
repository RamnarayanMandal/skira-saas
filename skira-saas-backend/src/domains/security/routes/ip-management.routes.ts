import { Router } from 'express';
import {
  getIPManagement,
  blockIP,
  unblockIP,
  getIPAnalytics,
  bulkIPOperation,
} from '../controllers/ip-management.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     IPManagement:
 *       type: object
 *       properties:
 *         summary:
 *           type: object
 *           properties:
 *             totalIPs:
 *               type: number
 *             blockedIPs:
 *               type: number
 *             suspiciousIPs:
 *               type: number
 *         ips:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               ip:
 *                 type: string
 *               requestCount:
 *                 type: number
 *               isBlocked:
 *                 type: boolean
 *               riskScore:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 100
 *               location:
 *                 type: object
 *                 properties:
 *                   country:
 *                     type: string
 *                   city:
 *                     type: string
 */

/**
 * @swagger
 * /ip-management:
 *   get:
 *     tags: [IP Management]
 *     summary: Get IP management dashboard with blocked IPs and analytics
 *     description: |
 *       Provides comprehensive IP management including:
 *       - List of blocked and monitored IP addresses
 *       - Risk scoring for IP addresses
 *       - Geographic distribution of threats
 *       - IP activity patterns and analytics
 *       - Blocking history and audit trail
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Number of IPs per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, blocked, suspicious, active]
 *           default: all
 *         description: Filter IPs by status
 *     responses:
 *       200:
 *         description: IP management data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/IPManagement'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/', authMiddleware, getIPManagement);

/**
 * @swagger
 * /ip-management/block:
 *   post:
 *     tags: [IP Management]
 *     summary: Block IP address
 *     description: |
 *       Blocks an IP address from accessing the system:
 *       - Immediate blocking with optional duration
 *       - Reason tracking for audit purposes
 *       - Automatic unblocking for temporary blocks
 *       - Geographic location tracking
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ip
 *             properties:
 *               ip:
 *                 type: string
 *                 description: IP address to block
 *                 example: "192.168.1.100"
 *               reason:
 *                 type: string
 *                 description: Reason for blocking
 *                 example: "Suspicious activity detected"
 *               duration:
 *                 type: integer
 *                 description: Block duration in minutes (0 or omit for permanent)
 *                 example: 60
 *     responses:
 *       200:
 *         description: IP address blocked successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         blockedIP:
 *                           type: string
 *                         reason:
 *                           type: string
 *                         blockedAt:
 *                           type: string
 *                           format: date-time
 *                         duration:
 *                           type: string
 *       400:
 *         description: Invalid IP address or already blocked
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/block', authMiddleware, blockIP);

/**
 * @swagger
 * /ip-management/unblock/{ip}:
 *   delete:
 *     tags: [IP Management]
 *     summary: Unblock IP address
 *     description: |
 *       Removes an IP address from the blocked list:
 *       - Immediate unblocking
 *       - Audit trail logging
 *       - Access restoration
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ip
 *         required: true
 *         schema:
 *           type: string
 *         description: IP address to unblock
 *         example: "192.168.1.100"
 *     responses:
 *       200:
 *         description: IP address unblocked successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         unblockedIP:
 *                           type: string
 *                         unblockedAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: IP address is not currently blocked
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.delete('/unblock/:ip', authMiddleware, unblockIP);

/**
 * @swagger
 * /ip-management/analytics:
 *   get:
 *     tags: [IP Management]
 *     summary: Get IP analytics and insights
 *     description: |
 *       Provides detailed IP analytics including:
 *       - Request patterns and frequency analysis
 *       - Geographic distribution of traffic
 *       - Threat pattern identification
 *       - Behavioral analysis and anomaly detection
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *           enum: [1h, 24h, 7d, 30d]
 *           default: 24h
 *         description: Time range for analytics
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [threats, traffic, geographic]
 *           default: threats
 *         description: Type of analytics to retrieve
 *     responses:
 *       200:
 *         description: IP analytics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         type:
 *                           type: string
 *                         topThreatIPs:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               ip:
 *                                 type: string
 *                               requestCount:
 *                                 type: number
 *                               suspiciousActions:
 *                                 type: number
 *                               isBlocked:
 *                                 type: boolean
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/analytics', authMiddleware, getIPAnalytics);

/**
 * @swagger
 * /ip-management/bulk:
 *   post:
 *     tags: [IP Management]
 *     summary: Bulk IP operations (block/unblock multiple IPs)
 *     description: |
 *       Performs bulk operations on multiple IP addresses:
 *       - Block or unblock multiple IPs at once
 *       - Batch processing with error handling
 *       - Detailed operation results
 *       - Audit logging for all operations
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - operation
 *               - ips
 *             properties:
 *               operation:
 *                 type: string
 *                 enum: [block, unblock]
 *                 description: Operation to perform
 *               ips:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of IP addresses
 *                 example: ["192.168.1.100", "192.168.1.101"]
 *               reason:
 *                 type: string
 *                 description: Reason for bulk operation
 *                 example: "Bulk security operation"
 *     responses:
 *       200:
 *         description: Bulk operation completed
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         operation:
 *                           type: string
 *                         results:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               ip:
 *                                 type: string
 *                               status:
 *                                 type: string
 *                         summary:
 *                           type: object
 *                           properties:
 *                             total:
 *                               type: number
 *                             successful:
 *                               type: number
 *                             failed:
 *                               type: number
 *       400:
 *         description: Invalid operation or IPs array
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/bulk', authMiddleware, bulkIPOperation);

export default router;
