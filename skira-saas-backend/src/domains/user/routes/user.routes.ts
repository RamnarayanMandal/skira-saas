import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validation';
import { UpdateUserProfileSchema } from '../schemas/user.schema';

const router = Router();

/**
 * @swagger
 * /users/me:
 *   get:
 *     tags: [Users]
 *     summary: Get current user profile
 *     description: |
 *       Retrieves the profile information for the currently authenticated user.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Returned Data**:
 *       - User ID and mobile number
 *       - Full name and email (if provided)
 *       - Account status and creation date
 *       - Authentication method used
 *       - Last update timestamp
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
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
 *                         user:
 *                           $ref: '#/components/schemas/UserProfile'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/me', authMiddleware as any, (req: any, res: any) =>
  userController.getProfile(req, res),
);

/**
 * @swagger
 * /users/me:
 *   put:
 *     tags: [Users]
 *     summary: Update current user profile
 *     description: |
 *       Updates profile information for the currently authenticated user.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Updatable Fields**:
 *       - Full name (2-100 characters)
 *       - Email address (valid email format)
 *       - Profile preferences
 *
 *       **Security**: Mobile number cannot be changed via this endpoint
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 description: User's full name
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User's email address
 *                 example: "john.doe@example.com"
 *               preferences:
 *                 type: object
 *                 description: User preferences object
 *                 properties:
 *                   notifications:
 *                     type: object
 *                     properties:
 *                       sms:
 *                         type: boolean
 *                         example: true
 *                       email:
 *                         type: boolean
 *                         example: true
 *                       push:
 *                         type: boolean
 *                         example: false
 *                   language:
 *                     type: string
 *                     enum: ['en', 'es', 'fr']
 *                     example: 'en'
 *           examples:
 *             fullUpdate:
 *               summary: Complete profile update
 *               value:
 *                 fullName: "John Doe"
 *                 email: "john.doe@example.com"
 *                 preferences:
 *                   notifications:
 *                     sms: true
 *                     email: true
 *                     push: false
 *                   language: "en"
 *             nameOnly:
 *               summary: Update name only
 *               value:
 *                 fullName: "John Smith"
 *     responses:
 *       200:
 *         description: Profile updated successfully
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
 *                         user:
 *                           $ref: '#/components/schemas/UserProfile'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.put('/me', authMiddleware as any, validate(UpdateUserProfileSchema), (req: any, res: any) =>
  userController.updateProfile(req, res),
);

/**
 * @swagger
 * /users/health:
 *   get:
 *     tags: [System]
 *     summary: User service health check
 *     description: |
 *       Returns the health status of the user management service.
 *
 *       **Checks**:
 *       - Database connectivity
 *       - User data consistency
 *       - Profile update functionality
 *
 *       **Use Case**: System monitoring and load balancer health checks
 *     responses:
 *       200:
 *         description: User service is healthy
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
 *                     userProfiles:
 *                       type: string
 *                       example: "operational"
 *                 version:
 *                   type: string
 *                   example: "2.0.0"
 *       503:
 *         description: User service is unhealthy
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
 *                   example: ["User database connection failed"]
 *     security: []
 */
router.get('/health', (req: any, res: any) => userController.healthCheck(req, res));

/**
 * @swagger
 * /users/stats:
 *   get:
 *     tags: [Users]
 *     summary: Get user account statistics
 *     description: |
 *       Returns statistics and analytics for the current user's account.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 100 requests per 15 minutes per user
 *
 *       **Statistics Included**:
 *       - Account activity metrics
 *       - Login frequency and patterns
 *       - Notification preferences and delivery stats
 *       - Security events related to the account
 *     parameters:
 *       - $ref: '#/components/parameters/TimeRange'
 *     responses:
 *       200:
 *         description: User statistics retrieved successfully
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
 *                         accountAge:
 *                           type: integer
 *                           description: Account age in days
 *                           example: 180
 *                         totalLogins:
 *                           type: integer
 *                           description: Total number of logins
 *                           example: 45
 *                         lastLoginAt:
 *                           type: string
 *                           format: date-time
 *                           description: Last login timestamp
 *                         profileCompleteness:
 *                           type: number
 *                           format: float
 *                           description: Profile completion percentage
 *                           example: 85.5
 *                         notificationStats:
 *                           type: object
 *                           properties:
 *                             totalSent:
 *                               type: integer
 *                               example: 120
 *                             totalDelivered:
 *                               type: integer
 *                               example: 118
 *                             deliveryRate:
 *                               type: number
 *                               format: float
 *                               example: 98.3
 *                             byChannel:
 *                               type: object
 *                               properties:
 *                                 sms:
 *                                   type: integer
 *                                   example: 80
 *                                 email:
 *                                   type: integer
 *                                   example: 25
 *                                 push:
 *                                   type: integer
 *                                   example: 15
 *                         securitySummary:
 *                           type: object
 *                           properties:
 *                             lastSecurityEvent:
 *                               type: string
 *                               format: date-time
 *                             failedLoginAttempts:
 *                               type: integer
 *                               example: 2
 *                             securityScore:
 *                               type: string
 *                               enum: ['low', 'medium', 'high']
 *                               example: 'high'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/stats', authMiddleware as any, (req: any, res: any) =>
  userController.getUserStats(req, res),
);

export const userRouter = router;
