import { Router } from 'express';
import { subscriptionController } from '../controllers/subscription.controller';
import { razorpayWebhookController } from '../../payment/controllers/razorpay-webhook.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { subscriptionCheckMiddleware } from '../middlewares/subscription-gating.middleware';

const subscriptionRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Subscriptions
 *   description: Subscription management endpoints
 */

/**
 * @swagger
 * /api/subscriptions/plans:
 *   get:
 *     summary: Get all available subscription plans
 *     tags: [Subscriptions]
 *     responses:
 *       200:
 *         description: List of available plans
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       price:
 *                         type: number
 *                       currency:
 *                         type: string
 *                       apiLimit:
 *                         type: integer
 *                       features:
 *                         type: array
 *                         items:
 *                           type: string
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.get('/plans', subscriptionController.getPlans);

/**
 * @swagger
 * /api/subscriptions/calculate-cost:
 *   post:
 *     summary: Calculate subscription cost with taxes and discounts
 *     tags: [Subscriptions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - planId
 *             properties:
 *               planId:
 *                 type: string
 *                 description: ID of the plan to calculate cost for
 *               couponCode:
 *                 type: string
 *                 description: Optional coupon code for discount
 *               billingCycle:
 *                 type: string
 *                 enum: [monthly, yearly]
 *                 default: monthly
 *                 description: Billing cycle preference
 *               currency:
 *                 type: string
 *                 default: INR
 *                 description: Currency for pricing
 *     responses:
 *       200:
 *         description: Cost calculation successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     planPrice:
 *                       type: number
 *                       description: Base plan price
 *                     discount:
 *                       type: number
 *                       description: Discount amount
 *                     tax:
 *                       type: number
 *                       description: Tax amount
 *                     total:
 *                       type: number
 *                       description: Final total amount
 *                     currency:
 *                       type: string
 *                     breakdown:
 *                       type: object
 *                       properties:
 *                         subtotal:
 *                           type: number
 *                         discountPercent:
 *                           type: number
 *                         taxPercent:
 *                           type: number
 *       400:
 *         description: Invalid plan ID or coupon code
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.post('/calculate-cost', subscriptionController.calculateCost);

/**
 * @swagger
 * /api/subscriptions/validate-coupon:
 *   post:
 *     summary: Validate coupon code
 *     tags: [Subscriptions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - couponCode
 *               - planId
 *             properties:
 *               couponCode:
 *                 type: string
 *                 description: Coupon code to validate
 *               planId:
 *                 type: string
 *                 description: Plan ID for coupon applicability
 *     responses:
 *       200:
 *         description: Coupon validation result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     valid:
 *                       type: boolean
 *                     coupon:
 *                       type: object
 *                       properties:
 *                         code:
 *                           type: string
 *                         discountType:
 *                           type: string
 *                           enum: [percentage, fixed]
 *                         discountValue:
 *                           type: number
 *                         expiresAt:
 *                           type: string
 *                           format: date-time
 *                         usageLimit:
 *                           type: integer
 *                         usedCount:
 *                           type: integer
 *                     message:
 *                       type: string
 *       400:
 *         description: Invalid coupon code
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.post('/validate-coupon', subscriptionController.validateCoupon);

/**
 * @swagger
 * /api/subscriptions/create:
 *   post:
 *     summary: Create a new subscription
 *     tags: [Subscriptions]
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
 *             properties:
 *               planId:
 *                 type: string
 *                 description: ID of the plan to subscribe to
 *               customerDetails:
 *                 type: object
 *                 properties:
 *                   email:
 *                     type: string
 *                   name:
 *                     type: string
 *                   phone:
 *                     type: string
 *     responses:
 *       201:
 *         description: Subscription created successfully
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
 *                     subscriptionId:
 *                       type: string
 *                     razorpaySubscriptionId:
 *                       type: string
 *                     status:
 *                       type: string
 *                     shortUrl:
 *                       type: string
 *       400:
 *         description: Bad request - Invalid plan ID or user already has active subscription
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.post('/create', authMiddleware, subscriptionController.createSubscription);

/**
 * @swagger
 * /api/subscriptions/status:
 *   get:
 *     summary: Get user's subscription status
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     hasSubscription:
 *                       type: boolean
 *                     subscription:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         status:
 *                           type: string
 *                         plan:
 *                           type: object
 *                         usage:
 *                           type: object
 *                         currentPeriodEnd:
 *                           type: string
 *                           format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.get(
  '/status',
  authMiddleware,
  subscriptionCheckMiddleware,
  subscriptionController.getSubscriptionStatus,
);

/**
 * @swagger
 * /subscriptions/cancel:
 *   post:
 *     summary: Cancel user's subscription
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cancelAtPeriodEnd:
 *                 type: boolean
 *                 default: true
 *                 description: Whether to cancel at the end of current period or immediately
 *               reason:
 *                 type: string
 *                 description: Optional reason for cancellation
 *     responses:
 *       200:
 *         description: Subscription cancelled successfully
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
 *                     subscriptionId:
 *                       type: string
 *                     cancelledAt:
 *                       type: string
 *                       format: date-time
 *                     effectiveDate:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Bad request - No active subscription found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.post('/cancel', authMiddleware, subscriptionController.cancelSubscription);

/**
 * @swagger
 * /subscriptions/usage:
 *   get:
 *     summary: Get user's API usage statistics
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Usage statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     currentUsage:
 *                       type: integer
 *                     apiLimit:
 *                       type: integer
 *                     usagePercentage:
 *                       type: number
 *                     resetDate:
 *                       type: string
 *                       format: date-time
 *                     plan:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                         price:
 *                           type: number
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: No active subscription
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.get(
  '/usage',
  authMiddleware,
  subscriptionCheckMiddleware,
  subscriptionController.getApiUsage,
);

/**
 * @swagger
 * /subscriptions/current:
 *   get:
 *     summary: Get Current Subscription
 *     description: Get current user subscription details and usage
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current subscription retrieved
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
 *                     id:
 *                       type: string
 *                       example: sub_123456789
 *                     status:
 *                       type: string
 *                       enum: [ACTIVE, EXPIRED, CANCELLED]
 *                       example: ACTIVE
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
 *                     billingCycle:
 *                       type: string
 *                       example: annual
 *                     validFrom:
 *                       type: string
 *                       format: date-time
 *                     validUntil:
 *                       type: string
 *                       format: date-time
 *                     usage:
 *                       type: object
 *                       properties:
 *                         currentPeriod:
 *                           type: object
 *                           properties:
 *                             requests:
 *                               type: number
 *                               example: 25000
 *                             apiKeys:
 *                               type: number
 *                               example: 12
 *                             organizations:
 *                               type: number
 *                               example: 3
 *                         limits:
 *                           type: object
 *                           properties:
 *                             requests:
 *                               type: number
 *                               example: 100000
 *                             apiKeys:
 *                               type: number
 *                               example: 50
 *                             organizations:
 *                               type: number
 *                               example: 10
 *                     autoRenew:
 *                       type: boolean
 *                       example: true
 *                     nextBilling:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: No active subscription found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: No active subscription found
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.get('/current', authMiddleware, subscriptionController.getSubscriptionStatus);

/**
 * @swagger
 * /subscriptions/upgrade:
 *   post:
 *     summary: Upgrade Subscription
 *     description: Upgrade current subscription to a higher plan
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - newPlanId
 *               - billingCycle
 *             properties:
 *               newPlanId:
 *                 type: string
 *                 description: Target plan ID for upgrade
 *                 example: plan_enterprise_annual
 *               billingCycle:
 *                 type: string
 *                 enum: [monthly, quarterly, annual]
 *                 description: New billing cycle
 *                 example: annual
 *               couponCode:
 *                 type: string
 *                 description: Optional coupon for upgrade
 *                 example: UPGRADE15
 *     responses:
 *       200:
 *         description: Upgrade initiated successfully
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
 *                     upgradeSessionId:
 *                       type: string
 *                       example: upgrade_session_123456
 *                     prorationAmount:
 *                       type: number
 *                       example: 25999
 *                     newPlan:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: plan_enterprise_annual
 *                         name:
 *                           type: string
 *                           example: Enterprise Annual
 *                     effectiveDate:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Invalid upgrade request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Cannot downgrade to a lower plan
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.post(
  '/upgrade',
  authMiddleware,
  // TODO: Implement upgrade functionality
  (_req, res) => {
    res.status(501).json({
      success: false,
      message: 'Subscription upgrade endpoint - Implementation in progress',
    });
  },
);

/**
 * @swagger
 * /subscriptions/webhooks/razorpay:
 *   post:
 *     summary: Razorpay webhook endpoint for subscription events
 *     tags: [Subscriptions]
 *     description: Internal endpoint for Razorpay to send subscription status updates
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Razorpay webhook payload (varies by event type)
 *     responses:
 *       200:
 *         description: Webhook processed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid webhook signature or payload
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.post(
  '/webhooks/razorpay',
  // No auth middleware for webhooks - they come from Razorpay
  razorpayWebhookController.handleWebhook,
);

/**
 * @swagger
 * /subscriptions/billing/history:
 *   get:
 *     summary: Get billing history for an organization
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         schema:
 *           type: string
 *         description: Organization ID to get billing history for
 *     responses:
 *       200:
 *         description: Billing history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     billingRecords:
 *                       type: array
 *                       items:
 *                         type: object
 *                     total:
 *                       type: number
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
subscriptionRouter.get(
  '/billing/history',
  authMiddleware,
  subscriptionController.getBillingHistory,
);

export { subscriptionRouter };
