import express from 'express';
import { authMiddleware } from '../../../shared/middlewares/auth';
import {
  getIndianPaymentMethods,
  calculateIndianTaxes,
  validateUPIId,
  getFestivalOffers,
  getRegionalPricing,
  getSupportedBanks,
  getPaymentInsights,
} from '../controllers/indian-payment.controller';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Indian Payments
 *   description: India-specific payment methods and features
 */

/**
 * @swagger
 * /api/indian-payments/methods:
 *   get:
 *     summary: Get supported payment methods for India
 *     tags: [Indian Payments]
 *     responses:
 *       200:
 *         description: Payment methods retrieved successfully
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
 *                     upi:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                         description:
 *                           type: string
 *                         enabled:
 *                           type: boolean
 *                         providers:
 *                           type: array
 *                           items:
 *                             type: string
 *                         minAmount:
 *                           type: integer
 *                         maxAmount:
 *                           type: integer
 *                         fees:
 *                           type: integer
 *                         processingTime:
 *                           type: string
 *                     netbanking:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                         supportedBanks:
 *                           type: array
 *                           items:
 *                             type: string
 *       500:
 *         description: Internal server error
 */
router.get('/methods', getIndianPaymentMethods);

/**
 * @swagger
 * /api/indian-payments/calculate-taxes:
 *   post:
 *     summary: Calculate Indian GST taxes for payment
 *     tags: [Indian Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - customerState
 *             properties:
 *               amount:
 *                 type: number
 *                 description: Payment amount in INR
 *                 example: 1000
 *               customerState:
 *                 type: string
 *                 description: Customer's state code
 *                 example: "MH"
 *               businessState:
 *                 type: string
 *                 description: Business state code (default MH)
 *                 example: "MH"
 *     responses:
 *       200:
 *         description: Tax calculation completed successfully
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
 *                     amount:
 *                       type: number
 *                     customerState:
 *                       type: string
 *                     businessState:
 *                       type: string
 *                     taxes:
 *                       type: object
 *                       properties:
 *                         type:
 *                           type: string
 *                         igst:
 *                           type: number
 *                         cgst:
 *                           type: number
 *                         sgst:
 *                           type: number
 *                         totalTax:
 *                           type: number
 *                     breakdown:
 *                       type: object
 *                       properties:
 *                         subtotal:
 *                           type: number
 *                         totalTax:
 *                           type: number
 *                         grandTotal:
 *                           type: number
 *       400:
 *         description: Invalid input parameters
 *       500:
 *         description: Internal server error
 */
router.post('/calculate-taxes', calculateIndianTaxes);

/**
 * @swagger
 * /api/indian-payments/validate-upi:
 *   post:
 *     summary: Validate UPI ID format and provider
 *     tags: [Indian Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - upiId
 *             properties:
 *               upiId:
 *                 type: string
 *                 description: UPI ID to validate
 *                 example: "user@paytm"
 *     responses:
 *       200:
 *         description: UPI validation completed successfully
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
 *                     upiId:
 *                       type: string
 *                     isValid:
 *                       type: boolean
 *                     isPhoneNumber:
 *                       type: boolean
 *                     provider:
 *                       type: string
 *                     recommendations:
 *                       type: array
 *                       items:
 *                         type: string
 *       400:
 *         description: UPI ID is required
 *       500:
 *         description: Internal server error
 */
router.post('/validate-upi', validateUPIId);

/**
 * @swagger
 * /api/indian-payments/festival-offers:
 *   get:
 *     summary: Get current and upcoming festival offers
 *     tags: [Indian Payments]
 *     responses:
 *       200:
 *         description: Festival offers retrieved successfully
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
 *                     currentDate:
 *                       type: string
 *                     activeOffers:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                           period:
 *                             type: string
 *                           offer:
 *                             type: string
 *                           active:
 *                             type: boolean
 *                           code:
 *                             type: string
 *                     upcomingOffers:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                           period:
 *                             type: string
 *                           offer:
 *                             type: string
 *                           code:
 *                             type: string
 *       500:
 *         description: Internal server error
 */
router.get('/festival-offers', getFestivalOffers);

/**
 * @swagger
 * /api/indian-payments/regional-pricing:
 *   get:
 *     summary: Get regional pricing based on Indian city tiers
 *     tags: [Indian Payments]
 *     parameters:
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *         description: City name
 *         example: "Mumbai"
 *       - in: query
 *         name: state
 *         schema:
 *           type: string
 *         description: State name
 *         example: "Maharashtra"
 *     responses:
 *       200:
 *         description: Regional pricing calculated successfully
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
 *                     city:
 *                       type: string
 *                     state:
 *                       type: string
 *                     tier:
 *                       type: string
 *                     discount:
 *                       type: number
 *                     pricing:
 *                       type: object
 *                       properties:
 *                         starter:
 *                           type: object
 *                           properties:
 *                             original:
 *                               type: integer
 *                             discounted:
 *                               type: integer
 *                             savings:
 *                               type: integer
 *       500:
 *         description: Internal server error
 */
router.get('/regional-pricing', getRegionalPricing);

/**
 * @swagger
 * /api/indian-payments/supported-banks:
 *   get:
 *     summary: Get list of supported Indian banks for Net Banking
 *     tags: [Indian Payments]
 *     responses:
 *       200:
 *         description: Supported banks retrieved successfully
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
 *                     totalBanks:
 *                       type: integer
 *                     publicBanks:
 *                       type: integer
 *                     privateBanks:
 *                       type: integer
 *                     banks:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           code:
 *                             type: string
 *                           name:
 *                             type: string
 *                           type:
 *                             type: string
 *                           minAmount:
 *                             type: integer
 *                           maxAmount:
 *                             type: integer
 *                           processingTime:
 *                             type: string
 *       500:
 *         description: Internal server error
 */
router.get('/supported-banks', getSupportedBanks);

/**
 * @swagger
 * /api/indian-payments/insights:
 *   get:
 *     summary: Get payment insights for Indian market
 *     tags: [Indian Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *           enum: [7d, 30d, 90d, 1y]
 *           default: 30d
 *         description: Time range for insights
 *     responses:
 *       200:
 *         description: Payment insights generated successfully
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
 *                     popularMethods:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           method:
 *                             type: string
 *                           percentage:
 *                             type: number
 *                           trend:
 *                             type: string
 *                     peakHours:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           hour:
 *                             type: string
 *                           percentage:
 *                             type: number
 *                     festivalImpact:
 *                       type: object
 *                       properties:
 *                         lastFestival:
 *                           type: string
 *                         trafficIncrease:
 *                           type: string
 *                         revenueIncrease:
 *                           type: string
 *                         topMethod:
 *                           type: string
 *                     recommendations:
 *                       type: array
 *                       items:
 *                         type: string
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Internal server error
 */
router.get('/insights', authMiddleware, getPaymentInsights);

export default router;
