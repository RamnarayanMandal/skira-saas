import { Router } from 'express';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { validateBody } from '../../../shared/middlewares/validation';
import { z } from 'zod';

const paymentRouter = Router();

// Apply authentication middleware to all routes except webhooks
paymentRouter.use((req, res, next) => {
  if (req.path.includes('/webhook')) {
    next();
  } else {
    authMiddleware(req, res, next);
  }
});

// Validation schemas
const createSessionSchema = z.object({
  planId: z.string().min(1),
  couponCode: z.string().optional(),
  currency: z.string().default('INR'),
  billingCycle: z.enum(['monthly', 'quarterly', 'annual']),
});

const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  sessionId: z.string().min(1),
});

const calculateCostSchema = z.object({
  planId: z.string().min(1),
  billingCycle: z.enum(['monthly', 'quarterly', 'annual']),
  couponCode: z.string().optional(),
  region: z.string().default('IN'),
});

/**
 * @swagger
 * tags:
 *   name: Payment
 *   description: Payment processing with Razorpay integration for Indian market
 */

/**
 * @swagger
 * /api/v1/payment/session:
 *   post:
 *     summary: Create Payment Session
 *     description: Initialize secure payment session with Razorpay integration for subscription plans
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - planId
 *               - billingCycle
 *             properties:
 *               planId:
 *                 type: string
 *                 description: Selected subscription plan ID
 *                 example: plan_enterprise_annual
 *               couponCode:
 *                 type: string
 *                 description: Optional coupon code for discount
 *                 example: EARLY20
 *               currency:
 *                 type: string
 *                 default: INR
 *                 example: INR
 *               billingCycle:
 *                 type: string
 *                 enum: [monthly, quarterly, annual]
 *                 description: Billing frequency
 *                 example: annual
 *     responses:
 *       200:
 *         description: Payment session created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     sessionId:
 *                       type: string
 *                       example: pay_session_123456789
 *                     razorpayOrderId:
 *                       type: string
 *                       example: order_razorpay_123456
 *                     amount:
 *                       type: number
 *                       example: 59999
 *                     currency:
 *                       type: string
 *                       example: INR
 *                     plan:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: plan_enterprise_annual
 *                         name:
 *                           type: string
 *                           example: Enterprise Annual
 *                         features:
 *                           type: array
 *                           items:
 *                             type: string
 *                     taxes:
 *                       type: object
 *                       properties:
 *                         gst:
 *                           type: number
 *                           example: 10799.82
 *                         total:
 *                           type: number
 *                           example: 10799.82
 *                     discount:
 *                       type: object
 *                       properties:
 *                         couponCode:
 *                           type: string
 *                           example: EARLY20
 *                         amount:
 *                           type: number
 *                           example: 11999.8
 *                         percentage:
 *                           type: number
 *                           example: 20
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
paymentRouter.post(
  '/session',
  validateBody(createSessionSchema),
  // TODO: Implement controller method
  (_req, res) => {
    res.status(501).json({
      success: false,
      message: 'Payment session creation endpoint - Implementation in progress',
    });
  },
);

/**
 * @swagger
 * /api/v1/payment/verify:
 *   post:
 *     summary: Verify Payment
 *     description: Verify Razorpay payment signature and activate subscription
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - razorpayOrderId
 *               - razorpayPaymentId
 *               - razorpaySignature
 *               - sessionId
 *             properties:
 *               razorpayOrderId:
 *                 type: string
 *                 description: Razorpay order ID
 *                 example: order_razorpay_123456
 *               razorpayPaymentId:
 *                 type: string
 *                 description: Razorpay payment ID
 *                 example: pay_razorpay_123456
 *               razorpaySignature:
 *                 type: string
 *                 description: Razorpay signature for verification
 *                 example: signature_hash_123456
 *               sessionId:
 *                 type: string
 *                 description: Payment session ID
 *                 example: pay_session_123456
 *     responses:
 *       200:
 *         description: Payment verified and subscription activated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     paymentId:
 *                       type: string
 *                       example: payment_123456789
 *                     subscriptionId:
 *                       type: string
 *                       example: sub_123456789
 *                     status:
 *                       type: string
 *                       example: ACTIVE
 *                     validUntil:
 *                       type: string
 *                       format: date-time
 *                     plan:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: plan_enterprise_annual
 *                         name:
 *                           type: string
 *                           example: Enterprise Annual
 *                         limits:
 *                           type: object
 *       400:
 *         description: Payment verification failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
paymentRouter.post(
  '/verify',
  validateBody(verifyPaymentSchema),
  // TODO: Implement controller method
  (_req, res) => {
    res.status(501).json({
      success: false,
      message: 'Payment verification endpoint - Implementation in progress',
    });
  },
);

/**
 * @swagger
 * /api/v1/payment/calculate-cost:
 *   post:
 *     summary: Calculate Payment Cost
 *     description: Calculate total cost including taxes, discounts, and plan pricing
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - planId
 *               - billingCycle
 *             properties:
 *               planId:
 *                 type: string
 *                 description: Subscription plan ID
 *                 example: plan_enterprise_annual
 *               billingCycle:
 *                 type: string
 *                 enum: [monthly, quarterly, annual]
 *                 description: Billing frequency
 *                 example: annual
 *               couponCode:
 *                 type: string
 *                 description: Optional coupon code
 *                 example: EARLY20
 *               region:
 *                 type: string
 *                 default: IN
 *                 description: Region for tax calculation
 *                 example: IN
 *     responses:
 *       200:
 *         description: Cost calculated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     subtotal:
 *                       type: number
 *                       example: 59999
 *                     discount:
 *                       type: object
 *                       properties:
 *                         amount:
 *                           type: number
 *                           example: 11999.8
 *                         percentage:
 *                           type: number
 *                           example: 20
 *                         couponCode:
 *                           type: string
 *                           example: EARLY20
 *                     taxes:
 *                       type: object
 *                       properties:
 *                         gst:
 *                           type: number
 *                           example: 8639.85
 *                         total:
 *                           type: number
 *                           example: 8639.85
 *                     total:
 *                       type: number
 *                       example: 56639.05
 *                     currency:
 *                       type: string
 *                       example: INR
 *                     breakdown:
 *                       type: object
 *                       properties:
 *                         basePrice:
 *                           type: number
 *                           example: 59999
 *                         discountApplied:
 *                           type: number
 *                           example: 11999.8
 *                         taxableAmount:
 *                           type: number
 *                           example: 47999.2
 *                         gstRate:
 *                           type: number
 *                           example: 18
 *                         finalAmount:
 *                           type: number
 *                           example: 56639.05
 *       400:
 *         description: Invalid calculation parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
paymentRouter.post(
  '/calculate-cost',
  validateBody(calculateCostSchema),
  // TODO: Implement controller method
  (_req, res) => {
    res.status(501).json({
      success: false,
      message: 'Cost calculation endpoint - Implementation in progress',
    });
  },
);

export default paymentRouter;
