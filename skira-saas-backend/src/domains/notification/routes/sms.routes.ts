import { Router } from 'express';
import { smsController } from '../controllers/sms.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { rbacMiddleware } from '../../../shared/middlewares/auth';
import { validationMiddleware } from '../../../shared/middlewares/validation';
import { rateLimiterMiddleware } from '../../../shared/middlewares/security';

const router = Router();

/**
 * SMS Management Routes
 *
 * These routes provide API endpoints for managing SMS templates and sending SMS notifications
 * using database-driven templates with MSG91 integration.
 */

// Apply authentication and rate limiting to all routes
router.use(authMiddleware);
router.use(rateLimiterMiddleware);

/**
 * @swagger
 * /api/v1/sms/templates:
 *   get:
 *     summary: Get all SMS templates
 *     description: Retrieve all SMS templates from the database with their configurations
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [AUTH, MARKETING, TRANSACTIONAL, SYSTEM, SUPPORT]
 *         description: Filter by template category
 *     responses:
 *       200:
 *         description: SMS templates retrieved successfully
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
 *                   example: SMS templates retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     templates:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/NotificationTemplate'
 *                     pagination:
 *                       $ref: '#/components/schemas/PaginationMeta'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/templates', rbacMiddleware(['ADMIN']), smsController.getSmsTemplates);

/**
 * @swagger
 * /api/v1/sms/templates/{templateName}:
 *   get:
 *     summary: Get specific SMS template
 *     description: Retrieve a specific SMS template by name
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: templateName
 *         required: true
 *         schema:
 *           type: string
 *         description: Template name to retrieve
 *     responses:
 *       200:
 *         description: SMS template retrieved successfully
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
 *                   example: SMS template retrieved successfully
 *                 data:
 *                   $ref: '#/components/schemas/NotificationTemplate'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/templates/:templateName', rbacMiddleware(['ADMIN']), smsController.getSmsTemplate);

/**
 * @swagger
 * /api/v1/sms/templates:
 *   post:
 *     summary: Create new SMS template
 *     description: Create a new SMS template in the database
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, content, category]
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: Template name (must be unique)
 *                 example: welcome_sms
 *               content:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 1000
 *                 description: Template content with {{VARIABLE}} placeholders
 *                 example: Welcome {{USER_NAME}} to {{ORGANIZATION_NAME}}! Your account is now active.
 *               category:
 *                 type: string
 *                 enum: [AUTH, MARKETING, TRANSACTIONAL, SYSTEM, SUPPORT]
 *                 description: Template category
 *                 example: AUTH
 *               variables:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Available template variables
 *                 example: [USER_NAME, ORGANIZATION_NAME]
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 description: Template description
 *                 example: Welcome SMS for new users
 *               isActive:
 *                 type: boolean
 *                 default: true
 *                 description: Whether template is active
 *     responses:
 *       201:
 *         description: SMS template created successfully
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
 *                   example: SMS template created successfully
 *                 data:
 *                   $ref: '#/components/schemas/NotificationTemplate'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       409:
 *         $ref: '#/components/responses/ConflictError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post(
  '/templates',
  rbacMiddleware(['ADMIN']),
  validationMiddleware,
  smsController.createSmsTemplate,
);

/**
 * @swagger
 * /api/v1/sms/templates/{templateName}:
 *   put:
 *     summary: Update SMS template
 *     description: Update an existing SMS template
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: templateName
 *         required: true
 *         schema:
 *           type: string
 *         description: Template name to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               content:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 1000
 *                 description: Updated template content
 *                 example: Welcome {{USER_NAME}} to {{ORGANIZATION_NAME}}! Your account is now active.
 *               category:
 *                 type: string
 *                 enum: [AUTH, MARKETING, TRANSACTIONAL, SYSTEM, SUPPORT]
 *                 description: Updated template category
 *               variables:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Updated template variables
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 description: Updated template description
 *               isActive:
 *                 type: boolean
 *                 description: Updated active status
 *     responses:
 *       200:
 *         description: SMS template updated successfully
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
 *                   example: SMS template updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/NotificationTemplate'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.put(
  '/templates/:templateName',
  rbacMiddleware(['ADMIN']),
  validationMiddleware,
  smsController.updateSmsTemplate,
);

/**
 * @swagger
 * /api/v1/sms/templates/{templateName}:
 *   delete:
 *     summary: Delete SMS template
 *     description: Delete an SMS template from the database
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: templateName
 *         required: true
 *         schema:
 *           type: string
 *         description: Template name to delete
 *     responses:
 *       200:
 *         description: SMS template deleted successfully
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
 *                   example: SMS template deleted successfully
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.delete(
  '/templates/:templateName',
  rbacMiddleware(['ADMIN']),
  smsController.deleteSmsTemplate,
);

/**
 * @swagger
 * /api/v1/sms/send:
 *   post:
 *     summary: Send SMS with template
 *     description: Send an SMS using a database template with variable substitution
 *     tags: [SMS Sending]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [templateName, mobileNumber]
 *             properties:
 *               templateName:
 *                 type: string
 *                 description: Name of the SMS template to use
 *                 example: welcome_sms
 *               mobileNumber:
 *                 type: string
 *                 pattern: '^\\+?[1-9]\\d{1,14}$'
 *                 description: Recipient mobile number in E.164 format
 *                 example: '+919876543210'
 *               variables:
 *                 type: object
 *                 additionalProperties: true
 *                 description: Template variables for substitution
 *                 example:
 *                   USER_NAME: John Doe
 *                   ORGANIZATION_NAME: Acme Corp
 *               templateId:
 *                 type: string
 *                 description: Optional MSG91 template ID override
 *                 example: 1234567890
 *     responses:
 *       200:
 *         description: SMS sent successfully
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
 *                   example: SMS sent successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     requestId:
 *                       type: string
 *                       description: MSG91 request ID
 *                       example: 1234567890
 *                     messageId:
 *                       type: string
 *                       description: Internal message ID
 *                       example: msg_123456
 *                     cost:
 *                       type: number
 *                       description: Message cost
 *                       example: 0.10
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post(
  '/send',
  rbacMiddleware(['ADMIN']),
  validationMiddleware,
  smsController.sendSmsWithTemplate,
);

/**
 * @swagger
 * /api/v1/sms/test:
 *   post:
 *     summary: Test SMS template
 *     description: Test an SMS template with sample variables without sending
 *     tags: [SMS Sending]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [templateName, variables]
 *             properties:
 *               templateName:
 *                 type: string
 *                 description: Name of the SMS template to test
 *                 example: welcome_sms
 *               variables:
 *                 type: object
 *                 additionalProperties: true
 *                 description: Sample variables for testing
 *                 example:
 *                   USER_NAME: Test User
 *                   ORGANIZATION_NAME: Test Corp
 *     responses:
 *       200:
 *         description: SMS template test completed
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
 *                   example: SMS template test completed
 *                 data:
 *                   type: object
 *                   properties:
 *                     processedContent:
 *                       type: string
 *                       description: Template content with variables substituted
 *                       example: Welcome Test User to Test Corp! Your account is now active.
 *                     variables:
 *                       type: object
 *                       description: Variables used in processing
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post(
  '/test',
  rbacMiddleware(['ADMIN']),
  validationMiddleware,
  smsController.testSmsTemplate,
);

/**
 * @swagger
 * /api/v1/sms/analytics:
 *   get:
 *     summary: Get SMS analytics
 *     description: Retrieve SMS sending analytics and statistics
 *     tags: [SMS Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for analytics period
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for analytics period
 *       - in: query
 *         name: templateName
 *         schema:
 *           type: string
 *         description: Filter by template name
 *     responses:
 *       200:
 *         description: SMS analytics retrieved successfully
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
 *                   example: SMS analytics retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalSent:
 *                       type: integer
 *                       description: Total SMS sent
 *                       example: 1250
 *                     delivered:
 *                       type: integer
 *                       description: Successfully delivered SMS
 *                       example: 1200
 *                     failed:
 *                       type: integer
 *                       description: Failed SMS
 *                       example: 50
 *                     deliveryRate:
 *                       type: number
 *                       description: Delivery success rate
 *                       example: 96.0
 *                     totalCost:
 *                       type: number
 *                       description: Total cost of SMS
 *                       example: 125.0
 *                     byTemplate:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           templateName:
 *                             type: string
 *                           sent:
 *                             type: integer
 *                           delivered:
 *                             type: integer
 *                           failed:
 *                             type: integer
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/analytics', rbacMiddleware(['ADMIN']), smsController.getSmsAnalytics);

/**
 * @swagger
 * /api/v1/sms/delivery-status/{requestId}:
 *   get:
 *     summary: Get SMS delivery status
 *     description: Check the delivery status of a specific SMS by request ID
 *     tags: [SMS Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *         description: MSG91 request ID to check
 *     responses:
 *       200:
 *         description: SMS delivery status retrieved successfully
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
 *                   example: SMS delivery status retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     requestId:
 *                       type: string
 *                       description: MSG91 request ID
 *                     status:
 *                       type: string
 *                       enum: [pending, sent, delivered, failed]
 *                       description: Current delivery status
 *                     deliveredAt:
 *                       type: string
 *                       format: date-time
 *                       description: When SMS was delivered
 *                     errorMessage:
 *                       type: string
 *                       description: Error message if failed
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get(
  '/delivery-status/:requestId',
  rbacMiddleware(['ADMIN']),
  smsController.getSmsDeliveryStatus,
);

export default router;
