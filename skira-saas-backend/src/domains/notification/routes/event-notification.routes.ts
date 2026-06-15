import { Router } from 'express';
import { eventNotificationController } from '../controllers/event-notification.controller';
import { authMiddleware, rbacMiddleware } from '../../../shared/middlewares/auth';
import { validationMiddleware } from '../../../shared/middlewares/validation';
import { rateLimiterMiddleware } from '../../../shared/middlewares/security';
import {
  EventConfigUpdateSchema,
  EventTestSchema,
  BulkEventConfigUpdateSchema,
  EventToggleSchema,
  EventStatsQuerySchema,
  EventHistoryQuerySchema,
} from '../schemas/notification.schema';

const router = Router();

/**
 * Event Notification Routes
 *
 * These routes provide API endpoints for managing event-driven email notifications
 * that automatically trigger emails for various project events.
 */

// Apply authentication and rate limiting to all routes
router.use(authMiddleware);
router.use(rateLimiterMiddleware);

/**
 * @swagger
 * /api/v1/event-notifications/configs:
 *   get:
 *     summary: Get all event notification configurations
 *     description: Retrieve all configured event notification settings for the organization
 *     tags: [Event Notifications]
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
 *         name: enabled
 *         schema:
 *           type: boolean
 *         description: Filter by enabled status
 *       - in: query
 *         name: templateType
 *         schema:
 *           type: string
 *           enum: [SMS, EMAIL, PUSH, IN_APP]
 *         description: Filter by template type
 *     responses:
 *       200:
 *         description: Event configurations retrieved successfully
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
 *                   example: Event configurations retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     configs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           eventType:
 *                             type: string
 *                             example: user.registered
 *                           templateName:
 *                             type: string
 *                             example: welcome_email
 *                           templateType:
 *                             type: string
 *                             enum: [SMS, EMAIL, PUSH, IN_APP]
 *                           category:
 *                             type: string
 *                             enum: [AUTH, MARKETING, TRANSACTIONAL, SYSTEM, SUPPORT]
 *                           recipients:
 *                             type: string
 *                             enum: [user, organization_admins, organization_members, system_admins, all]
 *                           priority:
 *                             type: string
 *                             enum: [low, normal, high, urgent]
 *                           enabled:
 *                             type: boolean
 *                     pagination:
 *                       $ref: '#/components/schemas/PaginationMeta'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get(
  '/configs',
  rbacMiddleware(['ADMIN']),
  eventNotificationController.getEventConfigurations,
);

/**
 * @route   GET /api/v1/event-notifications/configs/:eventType
 * @desc    Get specific event notification configuration
 * @access  Private (Admin/Manager)
 */
router.get(
  '/configs/:eventType',
  rbacMiddleware(['ADMIN']),
  eventNotificationController.getEventConfiguration,
);

/**
 * @route   PUT /api/v1/event-notifications/configs/:eventType
 * @desc    Update event notification configuration
 * @access  Private (Admin/Manager)
 */
router.put(
  '/configs/:eventType',
  rbacMiddleware(['ADMIN']),
  validationMiddleware(EventConfigUpdateSchema),
  eventNotificationController.updateEventConfiguration,
);

/**
 * @route   PATCH /api/v1/event-notifications/configs/:eventType/toggle
 * @desc    Enable/disable event notification
 * @access  Private (Admin/Manager)
 */
router.patch(
  '/configs/:eventType/toggle',
  rbacMiddleware(['ADMIN']),
  validationMiddleware(EventToggleSchema),
  eventNotificationController.toggleEventNotification,
);

/**
 * @route   PUT /api/v1/event-notifications/configs/bulk
 * @desc    Bulk update event configurations
 * @access  Private (Admin/Manager)
 */
router.put(
  '/configs/bulk',
  rbacMiddleware(['ADMIN']),
  validationMiddleware(BulkEventConfigUpdateSchema),
  eventNotificationController.bulkUpdateEventConfigurations,
);

/**
 * @route   GET /api/v1/event-notifications/event-types
 * @desc    Get available event types
 * @access  Private (Admin/Manager)
 */
router.get('/event-types', rbacMiddleware(['ADMIN']), eventNotificationController.getEventTypes);

/**
 * @route   POST /api/v1/event-notifications/test
 * @desc    Test event notification
 * @access  Private (Admin/Manager)
 */
router.post(
  '/test',
  rbacMiddleware(['ADMIN']),
  validationMiddleware(EventTestSchema),
  eventNotificationController.testEventNotification,
);

/**
 * @route   GET /api/v1/event-notifications/stats
 * @desc    Get event notification statistics
 * @access  Private (Admin/Manager)
 */
router.get(
  '/stats',
  rbacMiddleware(['ADMIN']),
  validationMiddleware(EventStatsQuerySchema),
  eventNotificationController.getEventNotificationStats,
);

/**
 * @route   GET /api/v1/event-notifications/history
 * @desc    Get event notification history
 * @access  Private (Admin/Manager)
 */
router.get(
  '/history',
  rbacMiddleware(['ADMIN']),
  validationMiddleware(EventHistoryQuerySchema),
  eventNotificationController.getEventNotificationHistory,
);

export default router;
