import { Router } from 'express';
import { OrganizationController } from '../controllers/organization.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { validate, validateBody, validateParams } from '../../../shared/middlewares/validation';
import {
  createOrganizationSchema,
  updateOrganizationSchema,
  organizationParamsSchema,
} from '../schemas/organization.schema';

const router = Router();
const organizationController = new OrganizationController();

/**
 * @swagger
 * components:
 *   schemas:
 *     Organization:
 *       type: object
 *       required:
 *         - name
 *         - slug
 *       properties:
 *         id:
 *           type: string
 *           description: Organization unique identifier
 *         name:
 *           type: string
 *           description: Organization name
 *         slug:
 *           type: string
 *           description: Organization URL slug
 *         description:
 *           type: string
 *           description: Organization description
 *         website:
 *           type: string
 *           description: Organization website
 *         logoUrl:
 *           type: string
 *           description: Organization logo URL
 *         plan:
 *           type: string
 *           enum: [FREE, STARTER, PROFESSIONAL, ENTERPRISE]
 *           description: Organization subscription plan
 *         status:
 *           type: string
 *           enum: [ACTIVE, SUSPENDED, DELETED]
 *           description: Organization status
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /organizations:
 *   post:
 *     summary: Create a new organization
 *     tags: [Organizations]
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
 *               - slug
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *               slug:
 *                 type: string
 *                 pattern: '^[a-z0-9][a-z0-9-]*[a-z0-9]$'
 *                 minLength: 2
 *                 maxLength: 50
 *               description:
 *                 type: string
 *                 maxLength: 500
 *               website:
 *                 type: string
 *                 format: uri
 *               logoUrl:
 *                 type: string
 *                 format: uri
 *     responses:
 *       201:
 *         description: Organization created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Organization'
 *       400:
 *         description: Invalid input
 *       409:
 *         description: Organization slug already exists
 */
router.post(
  '/',
  authMiddleware,
  validateBody(createOrganizationSchema), // Use body-specific validator
  organizationController.createOrganization.bind(organizationController),
);

/**
 * @swagger
 * /organizations:
 *   get:
 *     summary: List user's organizations
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's organizations
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Organization'
 */
router.get(
  '/',
  authMiddleware,
  organizationController.listOrganizations.bind(organizationController),
);

/**
 * @swagger
 * /organizations/{organizationId}:
 *   get:
 *     summary: Get organization by ID
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Organization details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Organization'
 *       404:
 *         description: Organization not found
 */
router.get(
  '/:organizationId',
  authMiddleware,
  validateParams(organizationParamsSchema),
  organizationController.getOrganization.bind(organizationController),
);

/**
 * @swagger
 * /organizations/{organizationId}:
 *   put:
 *     summary: Update organization
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *               description:
 *                 type: string
 *                 maxLength: 500
 *               website:
 *                 type: string
 *                 format: uri
 *               logoUrl:
 *                 type: string
 *                 format: uri
 *     responses:
 *       200:
 *         description: Organization updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Organization'
 *       404:
 *         description: Organization not found
 *       403:
 *         description: Insufficient permissions
 */
router.put(
  '/:organizationId',
  authMiddleware,
  validate(updateOrganizationSchema),
  organizationController.updateOrganization.bind(organizationController),
);

/**
 * @swagger
 * /organizations/health:
 *   get:
 *     summary: Health check for organization service
 *     tags: [Organizations]
 *     responses:
 *       200:
 *         description: Service is healthy
 */
router.get('/health', organizationController.healthCheck.bind(organizationController));

/**
 * @swagger
 * /organizations/{organizationId}/members:
 *   get:
 *     summary: List organization members
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of organization members
 */
router.get(
  '/:organizationId/members',
  authMiddleware,
  validateParams(organizationParamsSchema),
  organizationController.listMembers.bind(organizationController),
);

/**
 * @swagger
 * /organizations/{organizationId}/members/invite:
 *   post:
 *     summary: Invite member to organization
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Member invited successfully
 */
router.post(
  '/:organizationId/members/invite',
  authMiddleware,
  validateParams(organizationParamsSchema),
  organizationController.inviteMember.bind(organizationController),
);

/**
 * @swagger
 * /organizations/{organizationId}/members/{memberId}:
 *   delete:
 *     summary: Remove member from organization
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Member removed successfully
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Member not found
 */
router.delete(
  '/:organizationId/members/:memberId',
  authMiddleware,
  organizationController.removeMember.bind(organizationController),
);

/**
 * @swagger
 * /organizations/{organizationId}/members/{memberId}:
 *   patch:
 *     summary: Update member role
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [OWNER, ADMIN, DEVELOPER, MEMBER, BILLING, VIEWER]
 *     responses:
 *       200:
 *         description: Member role updated successfully
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Member not found
 */
router.patch(
  '/:organizationId/members/:memberId',
  authMiddleware,
  organizationController.updateMember.bind(organizationController),
);

/**
 * @swagger
 * /organizations/{organizationId}/settings:
 *   get:
 *     summary: Get organization settings
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Organization settings retrieved successfully
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Organization not found
 */
router.get(
  '/:organizationId/settings',
  authMiddleware,
  validateParams(organizationParamsSchema),
  organizationController.getSettings.bind(organizationController),
);

/**
 * @swagger
 * /organizations/{organizationId}/settings:
 *   patch:
 *     summary: Update organization settings
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               general:
 *                 type: object
 *               branding:
 *                 type: object
 *               billing:
 *                 type: object
 *               security:
 *                 type: object
 *               notifications:
 *                 type: object
 *     responses:
 *       200:
 *         description: Organization settings updated successfully
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Organization not found
 */
router.patch(
  '/:organizationId/settings',
  authMiddleware,
  validateParams(organizationParamsSchema),
  organizationController.updateSettings.bind(organizationController),
);

/**
 * @swagger
 * /organizations/{organizationId}/analytics:
 *   get:
 *     summary: Get organization analytics
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Analytics retrieved successfully
 */
router.get(
  '/:organizationId/analytics',
  authMiddleware,
  validateParams(organizationParamsSchema),
  organizationController.getAnalytics.bind(organizationController),
);

/**
 * @swagger
 * /organizations/{organizationId}/projects:
 *   post:
 *     summary: Create a new project
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Project created successfully
 */
router.post(
  '/:organizationId/projects',
  authMiddleware,
  validateParams(organizationParamsSchema),
  organizationController.createProject.bind(organizationController),
);

/**
 * @swagger
 * /organizations/{organizationId}/invitations:
 *   get:
 *     summary: Get organization invitations
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, ACCEPTED, EXPIRED, FAILED]
 *         description: Filter by invitation status
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Number of invitations to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of invitations to skip
 *     responses:
 *       200:
 *         description: Invitations retrieved successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get(
  '/:organizationId/invitations',
  authMiddleware,
  validateParams(organizationParamsSchema),
  organizationController.getInvitations.bind(organizationController),
);

export default router;
