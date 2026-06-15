/**
 * @swagger
 * components:
 *   schemas:
 *     PaymentProvider:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Unique identifier for the payment provider
 *         name:
 *           type: string
 *           description: Provider name (razorpay, stripe, paypal)
 *         displayName:
 *           type: string
 *           description: Human-readable provider name
 *         isActive:
 *           type: boolean
 *           description: Whether the provider is active
 *         isPrimary:
 *           type: boolean
 *           description: Whether this is the primary provider for the organization
 *         supportedRegions:
 *           type: array
 *           items:
 *             type: string
 *           description: List of supported regions/countries
 *         supportedCurrencies:
 *           type: array
 *           items:
 *             type: string
 *           description: List of supported currencies
 *       example:
 *         id: "cmeauplm10000ntb82obvdots"
 *         name: "razorpay"
 *         displayName: "Razorpay"
 *         isActive: true
 *         isPrimary: true
 *         supportedRegions: ["IN"]
 *         supportedCurrencies: ["INR"]
 *     
 *     PaymentProviderSetup:
 *       type: object
 *       required:
 *         - provider
 *         - config
 *       properties:
 *         provider:
 *           type: string
 *           enum: [razorpay, stripe, paypal]
 *           description: Payment provider to configure
 *         config:
 *           type: object
 *           properties:
 *             keyId:
 *               type: string
 *               description: Provider API key ID
 *             keySecret:
 *               type: string
 *               description: Provider API secret key
 *             webhookSecret:
 *               type: string
 *               description: Webhook secret for signature verification
 *           required:
 *             - keyId
 *             - keySecret
 *       example:
 *         provider: "razorpay"
 *         config:
 *           keyId: "rzp_test_1234567890"
 *           keySecret: "your_secret_key"
 *           webhookSecret: "your_webhook_secret"
 *     
 *     EnterpriseSubscription:
 *       type: object
 *       required:
 *         - planId
 *       properties:
 *         planId:
 *           type: string
 *           description: ID of the plan to subscribe to
 *         customerData:
 *           type: object
 *           properties:
 *             name:
 *               type: string
 *               description: Customer full name
 *             email:
 *               type: string
 *               format: email
 *               description: Customer email address
 *             phone:
 *               type: string
 *               description: Customer phone number
 *             address:
 *               type: object
 *               properties:
 *                 line1:
 *                   type: string
 *                 line2:
 *                   type: string
 *                 city:
 *                   type: string
 *                 state:
 *                   type: string
 *                 postal_code:
 *                   type: string
 *                 country:
 *                   type: string
 *       example:
 *         planId: "plan_enterprise_pro"
 *         customerData:
 *           name: "John Doe"
 *           email: "john.doe@enterprise.com"
 *           phone: "+919876543210"
 *           address:
 *             line1: "123 Business Street"
 *             city: "Mumbai"
 *             state: "Maharashtra"
 *             postal_code: "400001"
 *             country: "IN"
 *     
 *     SubscriptionResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Subscription ID
 *         externalId:
 *           type: string
 *           description: Provider's subscription ID
 *         customerId:
 *           type: string
 *           description: Customer ID
 *         planId:
 *           type: string
 *           description: Plan ID
 *         status:
 *           type: string
 *           enum: [active, paused, cancelled, expired]
 *           description: Subscription status
 *         currentPeriodStart:
 *           type: string
 *           format: date-time
 *         currentPeriodEnd:
 *           type: string
 *           format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *       example:
 *         id: "sub_1234567890"
 *         externalId: "sub_razorpay_1234567890"
 *         customerId: "cust_1234567890"
 *         planId: "plan_enterprise_pro"
 *         status: "active"
 *         currentPeriodStart: "2025-01-14T00:00:00Z"
 *         currentPeriodEnd: "2025-02-14T00:00:00Z"
 *         createdAt: "2025-01-14T10:30:00Z"
 *     
 *     PaymentAnalytics:
 *       type: object
 *       properties:
 *         totalSubscriptions:
 *           type: integer
 *           description: Total number of subscriptions
 *         activeSubscriptions:
 *           type: integer
 *           description: Number of active subscriptions
 *         totalRevenue:
 *           type: number
 *           description: Total revenue amount
 *         monthlyRecurringRevenue:
 *           type: number
 *           description: Monthly recurring revenue
 *         averageRevenuePerCustomer:
 *           type: number
 *           description: Average revenue per customer
 *         churnRate:
 *           type: number
 *           description: Customer churn rate percentage
 *       example:
 *         totalSubscriptions: 150
 *         activeSubscriptions: 142
 *         totalRevenue: 4985000
 *         monthlyRecurringRevenue: 426500
 *         averageRevenuePerCustomer: 35103.52
 *         churnRate: 5.3
 *     
 *     ProviderHealth:
 *       type: object
 *       properties:
 *         overallHealth:
 *           type: string
 *           enum: [healthy, degraded, unhealthy]
 *           description: Overall health status
 *         providers:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               health:
 *                 type: object
 *                 properties:
 *                   status:
 *                     type: string
 *                     enum: [healthy, degraded, unhealthy]
 *                   responseTime:
 *                     type: number
 *                     description: Response time in milliseconds
 *                   lastChecked:
 *                     type: string
 *                     format: date-time
 *         timestamp:
 *           type: string
 *           format: date-time
 *       example:
 *         overallHealth: "healthy"
 *         providers:
 *           - name: "razorpay"
 *             health:
 *               status: "healthy"
 *               responseTime: 250
 *               lastChecked: "2025-01-14T10:30:00Z"
 *         timestamp: "2025-01-14T10:30:00Z"
 *   
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 * 
 * tags:
 *   - name: Enterprise Payments
 *     description: Enterprise-grade centralized payment system supporting multiple providers
 */

/**
 * @swagger
 * /api/enterprise/payments/config:
 *   get:
 *     tags: [Enterprise Payments]
 *     summary: Get organization payment configuration
 *     description: Retrieves the payment provider configuration for the authenticated organization
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Payment configuration retrieved successfully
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
 *                     providers:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/PaymentProvider'
 *                     primaryProvider:
 *                       $ref: '#/components/schemas/PaymentProvider'
 *       400:
 *         description: Organization ID required
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/enterprise/payments/setup:
 *   post:
 *     tags: [Enterprise Payments]
 *     summary: Setup payment provider for organization
 *     description: Configure a payment provider (currently supports Razorpay) for the organization
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentProviderSetup'
 *     responses:
 *       200:
 *         description: Payment provider configured successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "razorpay configured successfully for organization"
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Configuration failed
 */

/**
 * @swagger
 * /api/enterprise/payments/subscriptions:
 *   post:
 *     tags: [Enterprise Payments]
 *     summary: Create enterprise subscription
 *     description: Create a new subscription using the centralized payment system
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EnterpriseSubscription'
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Subscription created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     subscription:
 *                       $ref: '#/components/schemas/SubscriptionResponse'
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Subscription creation failed
 */

/**
 * @swagger
 * /api/enterprise/payments/subscriptions/{id}:
 *   put:
 *     tags: [Enterprise Payments]
 *     summary: Update subscription
 *     description: Update an existing subscription's plan or metadata
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Subscription ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               planId:
 *                 type: string
 *                 description: New plan ID
 *               metadata:
 *                 type: object
 *                 description: Additional metadata
 *               notes:
 *                 type: object
 *                 description: Internal notes
 *             example:
 *               planId: "plan_enterprise_premium"
 *               metadata:
 *                 upgradeReason: "Customer requested more features"
 *     responses:
 *       200:
 *         description: Subscription updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Subscription updated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     subscription:
 *                       $ref: '#/components/schemas/SubscriptionResponse'
 *       400:
 *         description: Invalid subscription ID or request data
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Update failed
 */

/**
 * @swagger
 * /api/enterprise/payments/subscriptions/{id}/cancel:
 *   post:
 *     tags: [Enterprise Payments]
 *     summary: Cancel subscription
 *     description: Cancel a subscription immediately or at the end of the current period
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Subscription ID
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cancelAtPeriodEnd:
 *                 type: boolean
 *                 default: true
 *                 description: Whether to cancel at the end of current period
 *               reason:
 *                 type: string
 *                 description: Cancellation reason
 *             example:
 *               cancelAtPeriodEnd: true
 *               reason: "Customer downgrading to free plan"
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Subscription will be canceled at period end"
 *                 data:
 *                   type: object
 *                   properties:
 *                     subscription:
 *                       $ref: '#/components/schemas/SubscriptionResponse'
 *       400:
 *         description: Invalid subscription ID
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Cancellation failed
 */

/**
 * @swagger
 * /api/enterprise/payments/migrate/{subscriptionId}:
 *   post:
 *     tags: [Enterprise Payments]
 *     summary: Migrate existing subscription
 *     description: Migrate a legacy subscription to the centralized payment system
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: subscriptionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Legacy subscription ID to migrate
 *     responses:
 *       200:
 *         description: Subscription migrated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Subscription migrated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     subscription:
 *                       $ref: '#/components/schemas/SubscriptionResponse'
 *       400:
 *         description: Invalid subscription ID or organization ID
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Subscription not found
 *       500:
 *         description: Migration failed
 */

/**
 * @swagger
 * /api/enterprise/payments/analytics:
 *   get:
 *     tags: [Enterprise Payments]
 *     summary: Get payment analytics
 *     description: Retrieve comprehensive payment analytics for the organization
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start date for analytics period
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End date for analytics period
 *       - in: query
 *         name: provider
 *         schema:
 *           type: string
 *           enum: [razorpay, stripe, paypal]
 *         description: Filter by specific payment provider
 *     responses:
 *       200:
 *         description: Analytics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/PaymentAnalytics'
 *       400:
 *         description: Invalid parameters or organization ID required
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Analytics retrieval failed
 */

/**
 * @swagger
 * /api/enterprise/payments/health:
 *   get:
 *     tags: [Enterprise Payments]
 *     summary: Get payment provider health status
 *     description: Check the health status of all configured payment providers
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Health status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ProviderHealth'
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Health check failed
 */

/**
 * @swagger
 * /api/enterprise/payments/providers:
 *   get:
 *     tags: [Enterprise Payments]
 *     summary: Get supported payment providers
 *     description: Retrieve a list of all supported payment providers and their capabilities
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Providers retrieved successfully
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
 *                     providers:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           name:
 *                             type: string
 *                           status:
 *                             type: string
 *                             enum: [active, coming_soon]
 *                           supportedRegions:
 *                             type: array
 *                             items:
 *                               type: string
 *                           supportedCurrencies:
 *                             type: array
 *                             items:
 *                               type: string
 *                           features:
 *                             type: array
 *                             items:
 *                               type: string
 *                       example:
 *                         - id: "razorpay"
 *                           name: "Razorpay"
 *                           status: "active"
 *                           supportedRegions: ["IN"]
 *                           supportedCurrencies: ["INR"]
 *                           features: ["subscriptions", "oneTimePayments", "refunds", "webhooks"]
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Failed to get providers
 */

/**
 * @swagger
 * /api/enterprise/payments/webhook/{provider}:
 *   post:
 *     tags: [Enterprise Payments]
 *     summary: Process payment provider webhook
 *     description: |
 *       Unified webhook endpoint for processing events from all payment providers.
 *       This endpoint is public (no authentication required) and should be configured
 *       in your payment provider's webhook settings.
 *       
 *       **Webhook URLs:**
 *       - Razorpay: `/api/enterprise/payments/webhook/razorpay`
 *       - Stripe: `/api/enterprise/payments/webhook/stripe`
 *       - PayPal: `/api/enterprise/payments/webhook/paypal`
 *     parameters:
 *       - in: path
 *         name: provider
 *         required: true
 *         schema:
 *           type: string
 *           enum: [razorpay, stripe, paypal]
 *         description: Payment provider name
 *       - in: header
 *         name: x-razorpay-signature
 *         schema:
 *           type: string
 *         description: Razorpay webhook signature (for Razorpay webhooks)
 *       - in: header
 *         name: stripe-signature
 *         schema:
 *           type: string
 *         description: Stripe webhook signature (for Stripe webhooks)
 *       - in: header
 *         name: x-webhook-signature
 *         schema:
 *           type: string
 *         description: Generic webhook signature
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Webhook payload from the payment provider
 *             example:
 *               event: "subscription.charged"
 *               account_id: "acc_test123"
 *               payload:
 *                 subscription:
 *                   entity:
 *                     id: "sub_1234567890"
 *                     status: "active"
 *                     customer_id: "cust_1234567890"
 *                     plan_id: "plan_1234567890"
 *               created_at: 1705234200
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
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Webhook processed successfully"
 *       400:
 *         description: Invalid provider or missing signature
 *       500:
 *         description: Webhook processing failed
 */
