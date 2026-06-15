import { Router } from 'express';
import {
  getSecurityDashboard,
  getSecurityAlerts,
  getThreatIntelligence,
} from '../controllers/security-dashboard.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     SecurityDashboard:
 *       type: object
 *       properties:
 *         overview:
 *           type: object
 *           properties:
 *             totalSecurityEvents:
 *               type: number
 *             criticalEvents:
 *               type: number
 *             riskScore:
 *               type: number
 *               minimum: 0
 *               maximum: 100
 *             activeSessions:
 *               type: number
 *         threats:
 *           type: object
 *           properties:
 *             topThreatIPs:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   ip:
 *                     type: string
 *                   attemptCount:
 *                     type: number
 *         analytics:
 *           type: object
 *           properties:
 *             eventTimeline:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   timestamp:
 *                     type: string
 *                     format: date-time
 *                   eventCount:
 *                     type: number
 */

/**
 * @swagger
 * /security/dashboard:
 *   get:
 *     tags: [Security Dashboard]
 *     summary: Get enhanced security dashboard with real-time metrics
 *     description: |
 *       Provides comprehensive security analytics including:
 *       - Real-time threat detection summaries
 *       - Risk scoring and security metrics
 *       - Failed login attempt analysis
 *       - IP-based security analytics
 *       - User activity anomalies
 *       - Security event timeline and trends
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *           enum: [1h, 24h, 7d, 30d]
 *           default: 24h
 *         description: Time range for security analytics
 *       - in: query
 *         name: organizationId
 *         schema:
 *           type: string
 *         description: Filter by specific organization (admin only)
 *     responses:
 *       200:
 *         description: Security dashboard data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/SecurityDashboard'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/dashboard', authMiddleware, getSecurityDashboard);

/**
 * @swagger
 * /security/alerts:
 *   get:
 *     tags: [Security Dashboard]
 *     summary: Get real-time security alerts
 *     description: |
 *       Retrieves recent security alerts with severity filtering:
 *       - Critical: Unauthorized access, account locks
 *       - High: Suspicious activity patterns
 *       - Medium: Rate limits, IP blocks
 *       - Low: General security events
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: severity
 *         schema:
 *           type: string
 *           enum: [all, critical, high, medium, low]
 *           default: all
 *         description: Filter alerts by severity level
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Maximum number of alerts to return
 *     responses:
 *       200:
 *         description: Security alerts retrieved successfully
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
 *                         alerts:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               severity:
 *                                 type: string
 *                               title:
 *                                 type: string
 *                               description:
 *                                 type: string
 *                               timestamp:
 *                                 type: string
 *                                 format: date-time
 *                         totalCount:
 *                           type: number
 *                         unreadCount:
 *                           type: number
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/alerts', authMiddleware, getSecurityAlerts);

/**
 * @swagger
 * /security/threat-intelligence:
 *   get:
 *     tags: [Security Dashboard]
 *     summary: Get threat intelligence summary
 *     description: |
 *       Provides advanced threat analysis including:
 *       - IP pattern analysis and geolocation
 *       - User agent pattern detection
 *       - Threat trend analysis
 *       - Automated traffic detection
 *       - Security recommendations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *           enum: [1h, 24h, 7d, 30d]
 *           default: 24h
 *         description: Time range for threat analysis
 *     responses:
 *       200:
 *         description: Threat intelligence retrieved successfully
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
 *                         summary:
 *                           type: object
 *                           properties:
 *                             totalThreats:
 *                               type: number
 *                             uniqueIPs:
 *                               type: number
 *                             uniqueUserAgents:
 *                               type: number
 *                         ipIntelligence:
 *                           type: object
 *                           properties:
 *                             suspiciousIPs:
 *                               type: array
 *                               items:
 *                                 type: object
 *                                 properties:
 *                                   ip:
 *                                     type: string
 *                                   eventCount:
 *                                     type: number
 *                                   riskLevel:
 *                                     type: string
 *                         recommendations:
 *                           type: array
 *                           items:
 *                             type: string
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/threat-intelligence', authMiddleware, getThreatIntelligence);

export default router;
