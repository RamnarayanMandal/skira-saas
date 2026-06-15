import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validation';
import { CreateTemplateSchema, SendNotificationSchema } from '../schemas/notification.schema';

const router = Router();

/**
 * @swagger
 * /notifications/health:
 *   get:
 *     tags: [System]
 *     summary: Notification service health check
 *     description: |
 *       Returns the health status of the notification service.
 *
 *       **Checks**:
 *       - Database connectivity
 *       - SMS service availability
 *       - Email service availability
 *       - Push notification service
 *       - Template system functionality
 *
 *       **Use Case**: System monitoring and load balancer health checks
 *     responses:
 *       200:
 *         description: Notification service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "healthy"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 services:
 *                   type: object
 *                   properties:
 *                     database:
 *                       type: string
 *                       example: "connected"
 *                     sms:
 *                       type: string
 *                       example: "operational"
 *                     email:
 *                       type: string
 *                       example: "operational"
 *                     push:
 *                       type: string
 *                       example: "operational"
 *                     templates:
 *                       type: string
 *                       example: "loaded"
 *                 version:
 *                   type: string
 *                   example: "2.0.0"
 *       503:
 *         description: Notification service is unhealthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "unhealthy"
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["SMS service unavailable"]
 *     security: []
 */
router.get('/health', notificationController.healthCheck);

/**
 * @swagger
 * /notifications/templates:
 *   post:
 *     tags: [Templates]
 *     summary: Create a new notification template
 *     description: |
 *       Creates a new notification template for standardized messaging.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Template Features**:
 *       - Support for all notification types (SMS, Email, Push, In-App)
 *       - Dynamic variable substitution with {{VARIABLE}} syntax
 *       - Category-based organization
 *       - Team-based access control
 *       - Active/inactive status management
 *
 *       **Variables**: Use {{VARIABLE_NAME}} in content for dynamic substitution
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateNotificationTemplateRequest'
 *           examples:
 *             smsOtp:
 *               summary: SMS OTP Template
 *               value:
 *                 name: "OTP Verification SMS"
 *                 type: "SMS"
 *                 category: "AUTHENTICATION"
 *                 content: "Your verification code is {{OTP}}. Valid for {{EXPIRY}} minutes. Don't share this code with anyone."
 *                 variables: ["OTP", "EXPIRY"]
 *                 isActive: true
 *             emailWelcome:
 *               summary: Welcome Email Template
 *               value:
 *                 name: "Welcome Email"
 *                 type: "EMAIL"
 *                 category: "TRANSACTIONAL"
 *                 content: "Welcome to Skira, {{USERNAME}}! Your account has been successfully created."
 *                 variables: ["USERNAME"]
 *                 isActive: true
 *     responses:
 *       201:
 *         description: Template created successfully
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
 *                         template:
 *                           $ref: '#/components/schemas/NotificationTemplate'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post(
  '/templates',
  authMiddleware,
  validate(CreateTemplateSchema),
  notificationController.createTemplate,
);

/**
 * @swagger
 * /notifications/templates:
 *   get:
 *     tags: [Templates]
 *     summary: Get notification templates
 *     description: |
 *       Retrieves notification templates with optional filtering.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Filtering Options**:
 *       - By notification type (SMS, EMAIL, PUSH, IN_APP)
 *       - By category (AUTHENTICATION, MARKETING, TRANSACTIONAL, SYSTEM)
 *       - By active status
 *       - Team-based filtering
 *
 *       **Pagination**: Supports limit/offset pagination for large result sets
 *     parameters:
 *       - name: type
 *         in: query
 *         description: Filter by notification type
 *         schema:
 *           type: string
 *           enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP']
 *       - name: category
 *         in: query
 *         description: Filter by template category
 *         schema:
 *           type: string
 *           enum: ['AUTHENTICATION', 'MARKETING', 'TRANSACTIONAL', 'SYSTEM']
 *       - name: isActive
 *         in: query
 *         description: Filter by active status
 *         schema:
 *           type: boolean
 *       - $ref: '#/components/parameters/PaginationLimit'
 *       - $ref: '#/components/parameters/PaginationOffset'
 *     responses:
 *       200:
 *         description: Templates retrieved successfully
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
 *                         templates:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/NotificationTemplate'
 *                         pagination:
 *                           type: object
 *                           properties:
 *                             total:
 *                               type: integer
 *                               example: 25
 *                             limit:
 *                               type: integer
 *                               example: 20
 *                             offset:
 *                               type: integer
 *                               example: 0
 *                             hasMore:
 *                               type: boolean
 *                               example: true
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/templates', authMiddleware, notificationController.getTemplates);

/**
 * @swagger
 * /notifications/send:
 *   post:
 *     tags: [Notifications]
 *     summary: Send notification
 *     description: |
 *       Sends a notification using a template or custom content.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Delivery Modes**:
 *       - Immediate delivery (default)
 *       - Scheduled delivery (specify `scheduledAt`)
 *       - Batch delivery (multiple recipients)
 *
 *       **Priority Levels**:
 *       - `LOW`: Background delivery, no retry
 *       - `NORMAL`: Standard delivery with basic retry
 *       - `HIGH`: Priority delivery with enhanced retry
 *       - `URGENT`: Immediate delivery with maximum retry attempts
 *
 *       **Delivery Tracking**: Returns notification ID for status tracking
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SendNotificationRequest'
 *           examples:
 *             smsOtp:
 *               summary: Send OTP via SMS
 *               value:
 *                 templateId: "otp-verification"
 *                 type: "SMS"
 *                 recipients: [{"phone": "+1234567890"}]
 *                 variables: {"OTP": "123456", "EXPIRY": "10"}
 *                 priority: "HIGH"
 *             emailWelcome:
 *               summary: Send welcome email
 *               value:
 *                 templateId: "welcome-email"
 *                 type: "EMAIL"
 *                 recipients: [{"email": "user@example.com"}]
 *                 variables: {"USERNAME": "John Doe"}
 *                 priority: "NORMAL"
 *             pushNotification:
 *               summary: Send push notification
 *               value:
 *                 templateId: "system-alert"
 *                 type: "PUSH"
 *                 recipients: [{"pushToken": "fcm-token-123"}]
 *                 variables: {"MESSAGE": "System maintenance complete"}
 *                 priority: "NORMAL"
 *     responses:
 *       201:
 *         description: Notification sent successfully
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
 *                         notification:
 *                           $ref: '#/components/schemas/NotificationResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post(
  '/send',
  authMiddleware,
  validate(SendNotificationSchema),
  notificationController.sendNotification,
);

/**
 * @swagger
 * /notifications/history:
 *   get:
 *     tags: [Notifications]
 *     summary: Get notification history
 *     description: |
 *       Retrieves notification delivery history with advanced filtering.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Filtering Options**:
 *       - Date range filtering
 *       - Notification type filtering
 *       - Delivery status filtering
 *       - User-specific history
 *
 *       **Sorting**: Results sorted by creation date (newest first)
 *     parameters:
 *       - name: type
 *         in: query
 *         description: Filter by notification type
 *         schema:
 *           type: string
 *           enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP']
 *       - name: status
 *         in: query
 *         description: Filter by delivery status
 *         schema:
 *           type: string
 *           enum: ['PENDING', 'PROCESSING', 'SENT', 'DELIVERED', 'FAILED']
 *       - name: startDate
 *         in: query
 *         description: Start date for filtering (ISO 8601)
 *         schema:
 *           type: string
 *           format: date-time
 *           example: "2024-01-01T00:00:00Z"
 *       - name: endDate
 *         in: query
 *         description: End date for filtering (ISO 8601)
 *         schema:
 *           type: string
 *           format: date-time
 *           example: "2024-01-31T23:59:59Z"
 *       - $ref: '#/components/parameters/PaginationLimit'
 *       - $ref: '#/components/parameters/PaginationOffset'
 *     responses:
 *       200:
 *         description: Notification history retrieved successfully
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
 *                         notifications:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/NotificationResponse'
 *                         pagination:
 *                           type: object
 *                           properties:
 *                             total:
 *                               type: integer
 *                               example: 150
 *                             limit:
 *                               type: integer
 *                               example: 50
 *                             offset:
 *                               type: integer
 *                               example: 0
 *                             hasMore:
 *                               type: boolean
 *                               example: true
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/history', authMiddleware, notificationController.getNotificationHistory);

/**
 * @swagger
 * /notifications/{id}/status:
 *   get:
 *     tags: [Notifications]
 *     summary: Get notification delivery status
 *     description: |
 *       Retrieves detailed delivery status for a specific notification.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Status Information**:
 *       - Current delivery status
 *       - Delivery attempts and timestamps
 *       - Error details (if failed)
 *       - Recipient confirmation (if delivered)
 *
 *       **Status Values**:
 *       - `PENDING`: Queued for delivery
 *       - `PROCESSING`: Currently being delivered
 *       - `SENT`: Sent to provider
 *       - `DELIVERED`: Confirmed delivery
 *       - `FAILED`: Delivery failed
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Notification ID to check status for
 *         schema:
 *           type: string
 *           example: "notif_123abc456def"
 *     responses:
 *       200:
 *         description: Delivery status retrieved successfully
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
 *                         notification:
 *                           allOf:
 *                             - $ref: '#/components/schemas/NotificationResponse'
 *                             - type: object
 *                               properties:
 *                                 deliveryAttempts:
 *                                   type: integer
 *                                   example: 2
 *                                 lastAttemptAt:
 *                                   type: string
 *                                   format: date-time
 *                                 errorMessage:
 *                                   type: string
 *                                   example: "Recipient phone number invalid"
 *                                 providerResponse:
 *                                   type: object
 *                                   description: Response from delivery provider
 *       404:
 *         description: Notification not found
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ErrorResponse'
 *                 - type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       example: "NOTIFICATION_NOT_FOUND"
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/:id/status', authMiddleware, notificationController.getDeliveryStatus);

/**
 * @swagger
 * /notifications/analytics:
 *   get:
 *     tags: [Notifications]
 *     summary: Get notification analytics
 *     description: |
 *       Retrieves comprehensive notification analytics and metrics.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Analytics Include**:
 *       - Delivery rates by channel and time period
 *       - Template performance metrics
 *       - Error analysis and trends
 *       - Volume and cost analysis
 *       - Geographic delivery patterns
 *
 *       **Time Ranges**: 24h, 7d, 30d (default: 24h)
 *     parameters:
 *       - $ref: '#/components/parameters/TimeRange'
 *       - name: type
 *         in: query
 *         description: Filter analytics by notification type
 *         schema:
 *           type: string
 *           enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP']
 *       - name: templateId
 *         in: query
 *         description: Filter analytics by specific template
 *         schema:
 *           type: string
 *           example: "otp-verification"
 *     responses:
 *       200:
 *         description: Analytics retrieved successfully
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
 *                             totalSent:
 *                               type: integer
 *                               example: 2500
 *                             totalDelivered:
 *                               type: integer
 *                               example: 2350
 *                             deliveryRate:
 *                               type: number
 *                               format: float
 *                               example: 94.0
 *                             totalFailed:
 *                               type: integer
 *                               example: 150
 *                         byChannel:
 *                           type: object
 *                           properties:
 *                             SMS:
 *                               type: object
 *                               properties:
 *                                 sent: { type: integer, example: 1200 }
 *                                 delivered: { type: integer, example: 1150 }
 *                                 failed: { type: integer, example: 50 }
 *                                 rate: { type: number, example: 95.8 }
 *                             EMAIL:
 *                               type: object
 *                               properties:
 *                                 sent: { type: integer, example: 800 }
 *                                 delivered: { type: integer, example: 750 }
 *                                 failed: { type: integer, example: 50 }
 *                                 rate: { type: number, example: 93.8 }
 *                         topTemplates:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               templateId: { type: string, example: "otp-verification" }
 *                               name: { type: string, example: "OTP Verification" }
 *                               usage: { type: integer, example: 800 }
 *                               deliveryRate: { type: number, example: 97.5 }
 *                         timeline:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               timestamp: { type: string, format: date-time }
 *                               sent: { type: integer, example: 45 }
 *                               delivered: { type: integer, example: 42 }
 *                               failed: { type: integer, example: 3 }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/analytics', authMiddleware, notificationController.getAnalytics);

/**
 * @swagger
 * /notifications/preferences:
 *   get:
 *     tags: [Notifications]
 *     summary: Get user notification preferences
 *     description: |
 *       Retrieves notification preferences for the current user.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Preference Categories**:
 *       - Channel preferences (SMS, Email, Push, In-App)
 *       - Content category preferences
 *       - Timing preferences (quiet hours)
 *       - Contact information preferences
 *     responses:
 *       200:
 *         description: Preferences retrieved successfully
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
 *                         preferences:
 *                           type: object
 *                           properties:
 *                             channels:
 *                               type: object
 *                               properties:
 *                                 sms: { type: boolean, example: true }
 *                                 email: { type: boolean, example: true }
 *                                 push: { type: boolean, example: false }
 *                                 inApp: { type: boolean, example: true }
 *                             categories:
 *                               type: object
 *                               properties:
 *                                 authentication: { type: boolean, example: true }
 *                                 marketing: { type: boolean, example: false }
 *                                 transactional: { type: boolean, example: true }
 *                                 system: { type: boolean, example: true }
 *                             timing:
 *                               type: object
 *                               properties:
 *                                 quietHoursEnabled: { type: boolean, example: true }
 *                                 quietHoursStart: { type: string, example: "22:00" }
 *                                 quietHoursEnd: { type: string, example: "08:00" }
 *                                 timezone: { type: string, example: "Asia/Kolkata" }
 *                             contacts:
 *                               type: object
 *                               properties:
 *                                 preferredPhone: { type: string, example: "+1234567890" }
 *                                 preferredEmail: { type: string, example: "user@example.com" }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/preferences', authMiddleware, notificationController.getPreferences);

/**
 * @swagger
 * /notifications/preferences:
 *   put:
 *     tags: [Notifications]
 *     summary: Update user notification preferences
 *     description: |
 *       Updates notification preferences for the current user.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Updatable Preferences**:
 *       - Channel enablement (SMS, Email, Push, In-App)
 *       - Category subscriptions
 *       - Quiet hours configuration
 *       - Preferred contact methods
 *
 *       **Validation**: Quiet hours must be valid time format (HH:MM)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               channels:
 *                 type: object
 *                 properties:
 *                   sms:
 *                     type: boolean
 *                     description: Enable SMS notifications
 *                   email:
 *                     type: boolean
 *                     description: Enable email notifications
 *                   push:
 *                     type: boolean
 *                     description: Enable push notifications
 *                   inApp:
 *                     type: boolean
 *                     description: Enable in-app notifications
 *               categories:
 *                 type: object
 *                 properties:
 *                   authentication:
 *                     type: boolean
 *                     description: Enable authentication notifications
 *                   marketing:
 *                     type: boolean
 *                     description: Enable marketing notifications
 *                   transactional:
 *                     type: boolean
 *                     description: Enable transactional notifications
 *                   system:
 *                     type: boolean
 *                     description: Enable system notifications
 *               timing:
 *                 type: object
 *                 properties:
 *                   quietHoursEnabled:
 *                     type: boolean
 *                     description: Enable quiet hours
 *                   quietHoursStart:
 *                     type: string
 *                     pattern: "^([01]?\\d|2[0-3]):[0-5]\\d$"
 *                     description: Quiet hours start time (HH:MM)
 *                     example: "22:00"
 *                   quietHoursEnd:
 *                     type: string
 *                     pattern: "^([01]?\\d|2[0-3]):[0-5]\\d$"
 *                     description: Quiet hours end time (HH:MM)
 *                     example: "08:00"
 *                   timezone:
 *                     type: string
 *                     description: User timezone identifier
 *                     example: "Asia/Kolkata"
 *               contacts:
 *                 type: object
 *                 properties:
 *                   preferredPhone:
 *                     type: string
 *                     pattern: '^\\+?[1-9]\\d{1,14}$'
 *                     description: Preferred phone number
 *                   preferredEmail:
 *                     type: string
 *                     format: email
 *                     description: Preferred email address
 *           examples:
 *             fullUpdate:
 *               summary: Complete preferences update
 *               value:
 *                 channels:
 *                   sms: true
 *                   email: true
 *                   push: false
 *                   inApp: true
 *                 categories:
 *                   authentication: true
 *                   marketing: false
 *                   transactional: true
 *                   system: true
 *                 timing:
 *                   quietHoursEnabled: true
 *                   quietHoursStart: "22:00"
 *                   quietHoursEnd: "08:00"
 *                   timezone: "Asia/Kolkata"
 *                 contacts:
 *                   preferredPhone: "+1234567890"
 *                   preferredEmail: "user@example.com"
 *     responses:
 *       200:
 *         description: Preferences updated successfully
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
 *                         preferences:
 *                           type: object
 *                           description: Updated preferences object
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.put('/preferences', authMiddleware, notificationController.updatePreferences);

export default router;
