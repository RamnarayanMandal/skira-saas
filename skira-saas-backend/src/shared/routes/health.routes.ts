import { Router } from 'express';
import {
  healthCheckController,
  detailedHealthCheckController,
  readyCheckController,
  liveCheckController,
} from '../controllers/health.controller';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     HealthStatus:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           description: Whether the health check passed
 *         status:
 *           type: string
 *           enum: [healthy, degraded, unhealthy]
 *           description: Overall system health status
 *         timestamp:
 *           type: string
 *           format: date-time
 *           description: Health check timestamp
 *         uptime:
 *           type: number
 *           description: System uptime in seconds
 *         services:
 *           type: object
 *           properties:
 *             database:
 *               $ref: '#/components/schemas/ServiceHealth'
 *             memory:
 *               $ref: '#/components/schemas/ServiceHealth'
 *         metrics:
 *           type: object
 *           properties:
 *             responseTime:
 *               type: number
 *               description: Health check response time in milliseconds
 *             memoryUsage:
 *               type: object
 *               description: Node.js memory usage statistics
 *
 *     ServiceHealth:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           enum: [healthy, degraded, unhealthy]
 *         responseTime:
 *           type: number
 *           description: Service response time in milliseconds
 *         details:
 *           type: string
 *           description: Additional health information
 *         lastChecked:
 *           type: string
 *           format: date-time
 *           description: Last health check timestamp
 */

/**
 * @swagger
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Comprehensive system health check
 *     description: |
 *       Returns detailed health information about all system components including:
 *       - Database connectivity and performance
 *       - Memory usage and system resources
 *       - External service availability
 *       - Overall system metrics
 *
 *       **Use Cases**:
 *       - Load balancer health checks
 *       - Monitoring system integration
 *       - Debugging system issues
 *       - Performance monitoring
 *     responses:
 *       200:
 *         description: System is healthy or has minor issues
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthStatus'
 *             examples:
 *               healthy:
 *                 summary: Healthy system
 *                 value:
 *                   success: true
 *                   status: "healthy"
 *                   timestamp: "2025-08-14T08:00:00Z"
 *                   uptime: 3600
 *                   services:
 *                     database:
 *                       status: "healthy"
 *                       responseTime: 45
 *                       details: "Connected, 150 users"
 *                   metrics:
 *                     responseTime: 12
 *               degraded:
 *                 summary: Degraded system
 *                 value:
 *                   success: true
 *                   status: "degraded"
 *                   timestamp: "2025-08-14T08:00:00Z"
 *                   services:
 *                     database:
 *                       status: "degraded"
 *                       responseTime: 850
 *       503:
 *         description: System is unhealthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 status:
 *                   type: string
 *                   example: "unhealthy"
 *                 message:
 *                   type: string
 *                   example: "Database connection failed"
 */
router.get('/', healthCheckController);

/**
 * @swagger
 * /health/quick:
 *   get:
 *     tags: [Health]
 *     summary: Quick health check
 *     description: |
 *       Lightweight health check that returns basic system information.
 *       Optimized for high-frequency polling by load balancers.
 *
 *       **Use Cases**:
 *       - Load balancer health checks (high frequency)
 *       - Container orchestration health probes
 *       - Quick system status verification
 *     responses:
 *       200:
 *         description: System is responding
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 status:
 *                   type: string
 *                   example: "healthy"
 *                 uptime:
 *                   type: number
 *                   example: 3600
 *                 memory:
 *                   type: object
 *                   properties:
 *                     used:
 *                       type: number
 *                       example: 128
 *                     total:
 *                       type: number
 *                       example: 256
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       503:
 *         description: System is not responding
 */
router.get('/quick', healthCheckController);

/**
 * @swagger
 * /health/database:
 *   get:
 *     tags: [Health]
 *     summary: Database health check
 *     description: |
 *       Detailed database connectivity and performance check.
 *       Tests both basic connectivity and query performance.
 *
 *       **Use Cases**:
 *       - Database monitoring
 *       - Performance troubleshooting
 *       - Connection pool health verification
 *     responses:
 *       200:
 *         description: Database is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ServiceHealth'
 *       503:
 *         description: Database is unhealthy
 */
router.get('/database', detailedHealthCheckController);

/**
 * @swagger
 * /health/ready:
 *   get:
 *     tags: [Health]
 *     summary: Readiness probe
 *     description: |
 *       Kubernetes/container readiness probe endpoint.
 *       Indicates if the application is ready to serve traffic.
 *
 *       **Use Cases**:
 *       - Kubernetes readiness probes
 *       - Container orchestration
 *       - Traffic routing decisions
 *     responses:
 *       200:
 *         description: Application is ready to serve traffic
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 status:
 *                   type: string
 *                   example: "ready"
 *       503:
 *         description: Application is not ready
 */
router.get('/ready', readyCheckController);

/**
 * @swagger
 * /health/live:
 *   get:
 *     tags: [Health]
 *     summary: Liveness probe
 *     description: |
 *       Kubernetes/container liveness probe endpoint.
 *       Indicates if the application is alive and should not be restarted.
 *
 *       **Use Cases**:
 *       - Kubernetes liveness probes
 *       - Container restart decisions
 *       - Process monitoring
 *     responses:
 *       200:
 *         description: Application is alive
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 status:
 *                   type: string
 *                   example: "alive"
 *                 uptime:
 *                   type: number
 *                   example: 3600
 *       503:
 *         description: Application is dead (should be restarted)
 */
router.get('/live', liveCheckController);

export default router;
