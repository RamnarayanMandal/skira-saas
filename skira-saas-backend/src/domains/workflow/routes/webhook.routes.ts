import { Router } from 'express';
import { webhookController } from '../controllers/webhook.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validation';
import { z } from 'zod';

const router = Router();

// Validation schemas
const createWebhookSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    url: z.string().url('Valid URL is required'),
    events: z.array(z.string()).min(1, 'At least one event is required'),
    secret: z.string().optional(),
  }),
});

const updateWebhookSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    url: z.string().url().optional(),
    events: z.array(z.string()).optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  }),
});

/**
 * @swagger
 * components:
 *   schemas:
 *     WebhookFromDatabase:
 *       type: object
 *       required:
 *         - id
 *         - name
 *         - url
 *         - events
 *         - status
 *         - secret
 *         - deliveryAttempts
 *         - createdAt
 *       properties:
 *         id:
 *           type: string
 *           description: "Unique webhook identifier from database"
 *           example: "clrw8x9y10001l5r8z2p3q4t5"
 *         name:
 *           type: string
 *           description: "Human-readable webhook name"
 *           example: "Payment Processing Webhook"
 *         url:
 *           type: string
 *           format: uri
 *           description: "Target URL for webhook delivery"
 *           example: "https://api.example.com/webhooks/payment"
 *         events:
 *           type: array
 *           items:
 *             type: string
 *           description: "Array of events this webhook subscribes to (stored in database)"
 *           example: ["payment.created", "payment.completed", "payment.failed"]
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
 *           description: "Current webhook status from database (isActive field)"
 *           example: "ACTIVE"
 *         secret:
 *           type: string
 *           description: "Webhook secret for signature verification (from database)"
 *           example: "whsec_1234567890abcdef"
 *         deliveryAttempts:
 *           type: object
 *           description: "Real delivery statistics calculated from webhook_deliveries table"
 *           properties:
 *             total:
 *               type: integer
 *               description: "Total delivery attempts from database count"
 *               example: 1547
 *             successful:
 *               type: integer
 *               description: "Successful deliveries from webhook_deliveries where success=true"
 *               example: 1532
 *             failed:
 *               type: integer
 *               description: "Failed deliveries calculated from database"
 *               example: 15
 *         lastDelivery:
 *           type: object
 *           nullable: true
 *           description: "Most recent delivery from webhook_deliveries table ordered by createdAt"
 *           properties:
 *             timestamp:
 *               type: string
 *               format: date-time
 *               example: "2024-01-15T14:30:00Z"
 *             status:
 *               type: string
 *               enum: [SUCCESS, FAILED]
 *               example: "SUCCESS"
 *             responseCode:
 *               type: integer
 *               description: "HTTP response status from webhook_deliveries.responseStatus"
 *               example: 200
 *         retryPolicy:
 *           type: object
 *           description: "Retry configuration stored as JSONB in database"
 *           example:
 *             maxRetries: 3
 *             backoffStrategy: "exponential"
 *             initialDelay: 1000
 *         failureCount:
 *           type: integer
 *           description: "Consecutive failure count tracked in webhooks.failureCount"
 *           example: 0
 *         lastTriggered:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: "Last trigger timestamp from webhooks.lastTriggered"
 *           example: "2024-01-15T14:30:00Z"
 *         metadata:
 *           type: object
 *           description: "Additional metadata stored as JSONB in webhooks.metadata"
 *           example:
 *             tags: ["production", "critical"]
 *             department: "payments"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: "Webhook creation timestamp from database"
 *           example: "2024-01-01T00:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: "Last modification timestamp from database"
 *           example: "2024-01-15T14:30:00Z"
 *
 *     WebhookDeliveryFromDatabase:
 *       type: object
 *       required:
 *         - id
 *         - webhookId
 *         - event
 *         - payload
 *         - attempt
 *         - success
 *         - createdAt
 *       properties:
 *         id:
 *           type: string
 *           description: "Unique delivery identifier from webhook_deliveries table"
 *           example: "clrw8x9y10002l5r8z2p3q4t6"
 *         webhookId:
 *           type: string
 *           description: "Associated webhook ID from webhook_deliveries.webhookId"
 *           example: "clrw8x9y10001l5r8z2p3q4t5"
 *         event:
 *           type: string
 *           description: "Event type that triggered this delivery"
 *           example: "payment.created"
 *         payload:
 *           type: object
 *           description: "Event payload stored as JSONB in webhook_deliveries.payload"
 *           example:
 *             id: "pay_123"
 *             amount: 10000
 *             currency: "USD"
 *             status: "completed"
 *             created_at: "2024-01-15T14:30:00Z"
 *         responseStatus:
 *           type: integer
 *           nullable: true
 *           description: "HTTP response status code from webhook endpoint (webhook_deliveries.responseStatus)"
 *           example: 200
 *         responseBody:
 *           type: string
 *           nullable: true
 *           description: "Response body from webhook endpoint (webhook_deliveries.responseBody)"
 *           example: '{"received": true, "processed": true}'
 *         responseTime:
 *           type: integer
 *           nullable: true
 *           description: "Response time in milliseconds (webhook_deliveries.responseTime)"
 *           example: 245
 *         attempt:
 *           type: integer
 *           description: "Delivery attempt number (webhook_deliveries.attempt)"
 *           example: 1
 *         success:
 *           type: boolean
 *           description: "Whether delivery was successful (webhook_deliveries.success)"
 *           example: true
 *         errorMessage:
 *           type: string
 *           nullable: true
 *           description: "Error message if delivery failed (webhook_deliveries.errorMessage)"
 *           example: null
 *         deliveredAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: "Successful delivery timestamp (webhook_deliveries.deliveredAt)"
 *           example: "2024-01-15T14:30:00Z"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: "Delivery record creation timestamp (webhook_deliveries.createdAt)"
 *           example: "2024-01-15T14:30:00Z"
 */

/**
 * @swagger
 * /webhooks:
 *   get:
 *     summary: Get list of webhooks
 *     tags: [Webhooks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Webhooks retrieved successfully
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
 *                         $ref: '#/components/schemas/WebhookFromDatabase'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.get('/', authMiddleware, webhookController.getWebhooks);

/**
 * @swagger
 * /webhooks:
 *   post:
 *     summary: Create a new webhook
 *     tags: [Webhooks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - url
 *               - events
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Order Updates"
 *               url:
 *                 type: string
 *                 format: uri
 *                 example: "https://api.example.com/webhooks/orders"
 *               events:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["order.created", "order.updated", "order.cancelled"]
 *               secret:
 *                 type: string
 *                 description: Optional webhook secret (will be generated if not provided)
 *                 example: "optional_webhook_secret"
 *     responses:
 *       201:
 *         description: Webhook created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/WebhookFromDatabase'
 *       400:
 *         description: Bad request - Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       500:
 *         description: Internal server error
 */
router.post('/', authMiddleware, validate(createWebhookSchema), webhookController.createWebhook);

/**
 * @swagger
 * /webhooks/{webhookId}:
 *   put:
 *     summary: Update an existing webhook
 *     tags: [Webhooks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: webhookId
 *         in: path
 *         required: true
 *         description: Webhook ID
 *         schema:
 *           type: string
 *           example: "webhook_123"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Updated Order Webhook"
 *               url:
 *                 type: string
 *                 format: uri
 *                 example: "https://api.example.com/webhooks/orders-v2"
 *               events:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["order.created", "order.updated"]
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *                 example: "ACTIVE"
 *     responses:
 *       200:
 *         description: Webhook updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/WebhookFromDatabase'
 *       400:
 *         description: Bad request - Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       404:
 *         description: Webhook not found
 *       500:
 *         description: Internal server error
 */
router.put(
  '/:webhookId',
  authMiddleware,
  validate(updateWebhookSchema),
  webhookController.updateWebhook,
);

/**
 * @swagger
 * /webhooks/{webhookId}:
 *   delete:
 *     summary: Delete a webhook
 *     tags: [Webhooks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: webhookId
 *         in: path
 *         required: true
 *         description: Webhook ID
 *         schema:
 *           type: string
 *           example: "webhook_123"
 *     responses:
 *       200:
 *         description: Webhook deleted successfully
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
 *                         message:
 *                           type: string
 *                           example: "Webhook deleted successfully"
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       404:
 *         description: Webhook not found
 *       500:
 *         description: Internal server error
 */
router.delete('/:webhookId', authMiddleware, webhookController.deleteWebhook);

/**
 * @swagger
 * /webhooks/{webhookId}/test:
 *   post:
 *     summary: Send a test event to the webhook
 *     tags: [Webhooks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: webhookId
 *         in: path
 *         required: true
 *         description: Webhook ID
 *         schema:
 *           type: string
 *           example: "webhook_123"
 *     responses:
 *       200:
 *         description: Webhook test completed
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
 *                         testEvent:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                               example: "test_123"
 *                             type:
 *                               type: string
 *                               example: "webhook.test"
 *                             timestamp:
 *                               type: string
 *                               format: date-time
 *                               example: "2024-01-15T10:00:00Z"
 *                         delivery:
 *                           type: object
 *                           properties:
 *                             status:
 *                               type: string
 *                               enum: [SUCCESS, FAILED]
 *                               example: "SUCCESS"
 *                             responseCode:
 *                               type: integer
 *                               example: 200
 *                             responseTime:
 *                               type: integer
 *                               description: Response time in milliseconds
 *                               example: 150
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       404:
 *         description: Webhook not found
 *       500:
 *         description: Internal server error
 */
router.post('/:webhookId/test', authMiddleware, webhookController.testWebhook);

/**
 * @swagger
 * /webhooks/{webhookId}/deliveries:
 *   get:
 *     summary: Get webhook delivery history
 *     tags: [Webhooks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: webhookId
 *         in: path
 *         required: true
 *         description: Webhook ID
 *         schema:
 *           type: string
 *           example: "webhook_123"
 *       - name: limit
 *         in: query
 *         description: Number of results to return
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *       - name: offset
 *         in: query
 *         description: Number of results to skip
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *     responses:
 *       200:
 *         description: Webhook deliveries retrieved successfully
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
 *                           id:
 *                             type: string
 *                           event:
 *                             type: string
 *                           payload:
 *                             type: object
 *                           success:
 *                             type: boolean
 *                           responseStatus:
 *                             type: integer
 *                             nullable: true
 *                           responseTime:
 *                             type: integer
 *                             nullable: true
 *                           attempt:
 *                             type: integer
 *                           deliveredAt:
 *                             type: string
 *                             format: date-time
 *                             nullable: true
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                     metadata:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         offset:
 *                           type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Organization not found
 *       404:
 *         description: Webhook not found
 *       500:
 *         description: Internal server error
 */
router.get('/:webhookId/deliveries', authMiddleware, webhookController.getWebhookDeliveries);

export { router as webhookRouter };
