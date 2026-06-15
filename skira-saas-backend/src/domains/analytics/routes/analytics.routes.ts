import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     UsageAnalytics:
 *       type: object
 *       properties:
 *         period:
 *           type: string
 *           enum: [daily, weekly, monthly, yearly]
 *           example: "monthly"
 *         totalRequests:
 *           type: integer
 *           example: 125000
 *         totalUsers:
 *           type: integer
 *           example: 1250
 *         totalRevenue:
 *           type: number
 *           format: float
 *           example: 2500.00
 *         metrics:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-01"
 *               requests:
 *                 type: integer
 *                 example: 4200
 *               users:
 *                 type: integer
 *                 example: 42
 *               revenue:
 *                 type: number
 *                 format: float
 *                 example: 84.00
 *         topEndpoints:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               endpoint:
 *                 type: string
 *                 example: "/api/v1/users"
 *               method:
 *                 type: string
 *                 example: "GET"
 *               count:
 *                 type: integer
 *                 example: 15000
 *               percentage:
 *                 type: number
 *                 format: float
 *                 example: 12.0
 *         errorRates:
 *           type: object
 *           properties:
 *             total:
 *               type: number
 *               format: float
 *               example: 0.02
 *             byStatusCode:
 *               type: object
 *               additionalProperties:
 *                 type: number
 *                 format: float
 *               example:
 *                 "400": 0.01
 *                 "401": 0.005
 *                 "500": 0.005
 *
 *     RealtimeMetrics:
 *       type: object
 *       properties:
 *         activeConnections:
 *           type: integer
 *           example: 1250
 *         requestsPerMinute:
 *           type: integer
 *           example: 850
 *         averageResponseTime:
 *           type: integer
 *           description: Average response time in milliseconds
 *           example: 120
 *         errorRate:
 *           type: number
 *           format: float
 *           example: 0.01
 *         systemHealth:
 *           type: object
 *           properties:
 *             api:
 *               type: string
 *               enum: [HEALTHY, UNHEALTHY]
 *               example: "HEALTHY"
 *             database:
 *               type: string
 *               enum: [HEALTHY, UNHEALTHY]
 *               example: "HEALTHY"
 *             cache:
 *               type: string
 *               enum: [HEALTHY, UNHEALTHY]
 *               example: "HEALTHY"
 *         timestamp:
 *           type: string
 *           format: date-time
 *           example: "2024-01-15T10:00:00Z"
 */

/**
 * @swagger
 * /analytics/usage:
 *   get:
 *     summary: Get API usage analytics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: period
 *         in: query
 *         description: Time period for analytics
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly, yearly]
 *           default: monthly
 *       - name: startDate
 *         in: query
 *         description: Start date for custom period (ISO 8601 format)
 *         schema:
 *           type: string
 *           format: date
 *           example: "2024-01-01"
 *       - name: endDate
 *         in: query
 *         description: End date for custom period (ISO 8601 format)
 *         schema:
 *           type: string
 *           format: date
 *           example: "2024-01-31"
 *       - name: apiKeyId
 *         in: query
 *         description: Filter by specific API key
 *         schema:
 *           type: string
 *           example: "key_123"
 *     responses:
 *       200:
 *         description: Usage analytics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/UsageAnalytics'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.get('/usage', authMiddleware, analyticsController.getUsageAnalytics);

/**
 * @swagger
 * /analytics/realtime:
 *   get:
 *     summary: Get real-time system metrics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Real-time metrics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/RealtimeMetrics'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.get('/realtime', authMiddleware, analyticsController.getRealtimeMetrics);

/**
 * @swagger
 * /analytics/organization:
 *   get:
 *     summary: Get organization usage summary
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Organization usage retrieved successfully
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
 *                         organization:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                             name:
 *                               type: string
 *                             plan:
 *                               type: string
 *                             currentMonthUsage:
 *                               type: integer
 *                             monthlyQuota:
 *                               type: integer
 *                             usagePercentage:
 *                               type: number
 *                               format: float
 *                         resources:
 *                           type: object
 *                           properties:
 *                             apiKeys:
 *                               type: object
 *                               properties:
 *                                 total:
 *                                   type: integer
 *                                 active:
 *                                   type: integer
 *                             webhooks:
 *                               type: integer
 *                             members:
 *                               type: integer
 *                         limits:
 *                           type: object
 *                           properties:
 *                             apiRequests:
 *                               type: integer
 *                             remaining:
 *                               type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.get('/organization', authMiddleware, analyticsController.getOrganizationUsage);

/**
 * @swagger
 * /analytics/overview:
 *   get:
 *     summary: Get analytics overview metrics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: timeRange
 *         in: query
 *         description: Time range for analytics
 *         schema:
 *           type: string
 *           enum: [1h, 24h, 7d, 30d, 90d]
 *           default: 7d
 *       - name: organizationId
 *         in: query
 *         description: Filter by organization ID
 *         schema:
 *           type: string
 *       - name: apiKeyId
 *         in: query
 *         description: Filter by API key ID
 *         schema:
 *           type: string
 *       - name: endpoint
 *         in: query
 *         description: Filter by endpoint
 *         schema:
 *           type: string
 *       - name: country
 *         in: query
 *         description: Filter by country
 *         schema:
 *           type: string
 *       - name: userId
 *         in: query
 *         description: Filter by user ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Analytics overview retrieved successfully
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
 *                         totalRequests:
 *                           type: integer
 *                           example: 15420
 *                         successRate:
 *                           type: number
 *                           format: float
 *                           example: 98.5
 *                         avgResponseTime:
 *                           type: integer
 *                           example: 245
 *                         activeKeys:
 *                           type: integer
 *                           example: 23
 *                         totalRevenue:
 *                           type: number
 *                           format: float
 *                           example: 1250.5
 *                         growth:
 *                           type: number
 *                           format: float
 *                           example: 12.5
 *                         errorRate:
 *                           type: number
 *                           format: float
 *                           example: 1.5
 *                         uniqueUsers:
 *                           type: integer
 *                           example: 156
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.get('/overview', authMiddleware, analyticsController.getAnalyticsOverview);

/**
 * @swagger
 * /analytics/requests:
 *   get:
 *     summary: Get request metrics over time
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: timeRange
 *         in: query
 *         description: Time range for analytics
 *         schema:
 *           type: string
 *           enum: [1h, 24h, 7d, 30d, 90d]
 *           default: 7d
 *       - name: organizationId
 *         in: query
 *         description: Filter by organization ID
 *         schema:
 *           type: string
 *       - name: apiKeyId
 *         in: query
 *         description: Filter by API key ID
 *         schema:
 *           type: string
 *       - name: endpoint
 *         in: query
 *         description: Filter by endpoint
 *         schema:
 *           type: string
 *       - name: country
 *         in: query
 *         description: Filter by country
 *         schema:
 *           type: string
 *       - name: userId
 *         in: query
 *         description: Filter by user ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Request metrics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                             example: "2024-01-15"
 *                           requests:
 *                             type: integer
 *                             example: 1250
 *                           errors:
 *                             type: integer
 *                             example: 25
 *                           responseTime:
 *                             type: integer
 *                             example: 245
 *                           successRate:
 *                             type: number
 *                             format: float
 *                             example: 98.0
 *                           uniqueUsers:
 *                             type: integer
 *                             example: 45
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.get('/requests', authMiddleware, analyticsController.getRequestMetrics);

/**
 * @swagger
 * /analytics/endpoints:
 *   get:
 *     summary: Get top endpoints analytics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: timeRange
 *         in: query
 *         description: Time range for analytics
 *         schema:
 *           type: string
 *           enum: [1h, 24h, 7d, 30d, 90d]
 *           default: 7d
 *       - name: limit
 *         in: query
 *         description: Number of endpoints to return
 *         schema:
 *           type: integer
 *           default: 10
 *       - name: organizationId
 *         in: query
 *         description: Filter by organization ID
 *         schema:
 *           type: string
 *       - name: apiKeyId
 *         in: query
 *         description: Filter by API key ID
 *         schema:
 *           type: string
 *       - name: endpoint
 *         in: query
 *         description: Filter by endpoint
 *         schema:
 *           type: string
 *       - name: country
 *         in: query
 *         description: Filter by country
 *         schema:
 *           type: string
 *       - name: userId
 *         in: query
 *         description: Filter by user ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Top endpoints retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           endpoint:
 *                             type: string
 *                             example: "/api/sms/send"
 *                           requests:
 *                             type: integer
 *                             example: 5420
 *                           percentage:
 *                             type: number
 *                             format: float
 *                             example: 35.2
 *                           avgResponseTime:
 *                             type: integer
 *                             example: 180
 *                           errorRate:
 *                             type: number
 *                             format: float
 *                             example: 0.8
 *                           lastAccessed:
 *                             type: string
 *                             format: date-time
 *                             example: "2024-01-15T10:00:00Z"
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.get('/endpoints', authMiddleware, analyticsController.getTopEndpoints);

/**
 * @swagger
 * /analytics/errors:
 *   get:
 *     summary: Get error analytics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: timeRange
 *         in: query
 *         description: Time range for analytics
 *         schema:
 *           type: string
 *           enum: [1h, 24h, 7d, 30d, 90d]
 *           default: 7d
 *       - name: organizationId
 *         in: query
 *         description: Filter by organization ID
 *         schema:
 *           type: string
 *       - name: apiKeyId
 *         in: query
 *         description: Filter by API key ID
 *         schema:
 *           type: string
 *       - name: endpoint
 *         in: query
 *         description: Filter by endpoint
 *         schema:
 *           type: string
 *       - name: country
 *         in: query
 *         description: Filter by country
 *         schema:
 *           type: string
 *       - name: userId
 *         in: query
 *         description: Filter by user ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Error analytics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           type:
 *                             type: string
 *                             example: "Rate Limit Exceeded"
 *                           count:
 *                             type: integer
 *                             example: 45
 *                           percentage:
 *                             type: number
 *                             format: float
 *                             example: 35.2
 *                           trend:
 *                             type: number
 *                             format: float
 *                             example: -5.2
 *                           description:
 *                             type: string
 *                             example: "API rate limit exceeded"
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.get('/errors', authMiddleware, analyticsController.getErrorAnalytics);

export { router as analyticsRouter };
