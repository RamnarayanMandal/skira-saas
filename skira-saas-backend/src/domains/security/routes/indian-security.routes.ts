import express from 'express';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { indianSecurityAnalyticsController } from '../controllers/indian-security-analytics.controller';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Indian Security Analytics
 *   description: India-specific security monitoring and analytics
 */

/**
 * @swagger
 * /api/indian-security/dashboard:
 *   get:
 *     summary: Get India-specific security analytics dashboard
 *     tags: [Indian Security Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *           enum: [1h, 6h, 24h, 7d, 30d]
 *           default: 24h
 *         description: Time range for analytics
 *     responses:
 *       200:
 *         description: Indian security dashboard retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     summary:
 *                       type: object
 *                       properties:
 *                         totalEvents:
 *                           type: integer
 *                         highRiskEvents:
 *                           type: integer
 *                         uniqueIPs:
 *                           type: integer
 *                         affectedCities:
 *                           type: integer
 *                     indianSpecific:
 *                       type: object
 *                       properties:
 *                         festivalImpact:
 *                           type: object
 *                           properties:
 *                             currentFestival:
 *                               type: string
 *                             daysToFestival:
 *                               type: integer
 *                             expectedImpact:
 *                               type: string
 *                             trafficIncrease:
 *                               type: number
 *                         workingHours:
 *                           type: object
 *                           properties:
 *                             workingHoursEvents:
 *                               type: integer
 *                             offHoursEvents:
 *                               type: integer
 *                             suspiciousOffHoursRatio:
 *                               type: number
 *                         cityTiers:
 *                           type: object
 *                           properties:
 *                             tier1:
 *                               type: object
 *                               properties:
 *                                 events:
 *                                   type: integer
 *                                 riskLevel:
 *                                   type: string
 *                         ispDistribution:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               isp:
 *                                 type: string
 *                               count:
 *                                 type: integer
 *                               percentage:
 *                                 type: number
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin access required
 *       500:
 *         description: Internal server error
 */
router.get(
  '/dashboard',
  authMiddleware,
  indianSecurityAnalyticsController.getSecurityOverview.bind(indianSecurityAnalyticsController),
);

/**
 * @swagger
 * /api/indian-security/payment-security:
 *   get:
 *     summary: Get Indian payment security analytics
 *     tags: [Indian Security Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Payment security analytics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     summary:
 *                       type: object
 *                       properties:
 *                         totalPaymentEvents:
 *                           type: integer
 *                         suspiciousTransactions:
 *                           type: integer
 *                         failedPayments:
 *                           type: integer
 *                     paymentMethods:
 *                       type: object
 *                       properties:
 *                         upi:
 *                           type: object
 *                           properties:
 *                             events:
 *                               type: integer
 *                             riskLevel:
 *                               type: string
 *                         netbanking:
 *                           type: object
 *                           properties:
 *                             events:
 *                               type: integer
 *                             riskLevel:
 *                               type: string
 *                     fraudPatterns:
 *                       type: array
 *                       items:
 *                         type: string
 *                     recommendations:
 *                       type: array
 *                       items:
 *                         type: string
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin access required
 *       500:
 *         description: Internal server error
 */
router.get(
  '/payment-security',
  authMiddleware,
  indianSecurityAnalyticsController.getFestivalSecurity.bind(indianSecurityAnalyticsController),
);

/**
 * @swagger
 * /api/indian-security/regional-threats:
 *   get:
 *     summary: Get regional threat intelligence for India
 *     tags: [Indian Security Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Regional threat intelligence retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     regionalThreats:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           state:
 *                             type: string
 *                           count:
 *                             type: integer
 *                           riskLevel:
 *                             type: string
 *                     emergingPatterns:
 *                       type: array
 *                       items:
 *                         type: string
 *                     cityWiseRisk:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           city:
 *                             type: string
 *                           count:
 *                             type: integer
 *                           riskLevel:
 *                             type: string
 *                           tier:
 *                             type: string
 *                     ispWiseThreats:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           isp:
 *                             type: string
 *                           count:
 *                             type: integer
 *                           riskLevel:
 *                             type: string
 *                     recommendations:
 *                       type: array
 *                       items:
 *                         type: string
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin access required
 *       500:
 *         description: Internal server error
 */
router.get(
  '/regional-threats',
  authMiddleware,
  indianSecurityAnalyticsController.getISPThreats.bind(indianSecurityAnalyticsController),
);

export default router;
