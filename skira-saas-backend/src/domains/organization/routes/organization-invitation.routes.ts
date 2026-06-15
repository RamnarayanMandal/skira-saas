import { Router } from 'express';
import { organizationInvitationController } from '../controllers/organization-invitation.controller';
import { authMiddleware, rbacMiddleware } from '../../../shared/middlewares/auth';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     InvitationRequest:
 *       type: object
 *       required:
 *         - email
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Email address of the invitee
 *         role:
 *           type: string
 *           default: MEMBER
 *           description: Role to assign to the invitee
 *         permissions:
 *           type: array
 *           items:
 *             type: string
 *           default: []
 *           description: Custom permissions for the invitee
 *         expiresInHours:
 *           type: integer
 *           minimum: 1
 *           maximum: 168
 *           default: 72
 *           description: Hours until invitation expires
 *         message:
 *           type: string
 *           description: Optional message from inviter
 *
 *     AcceptInvitationRequest:
 *       type: object
 *       required:
 *         - userData
 *       properties:
 *         userData:
 *           type: object
 *           required:
 *             - fullName
 *           properties:
 *             fullName:
 *               type: string
 *               description: Full name of the user
 *             mobile:
 *               type: string
 *               description: Mobile number (optional)
 *             password:
 *               type: string
 *               description: Password for new account (optional)
 */

/**
 * @swagger
 * /api/v1/organizations/invitations:
 *   post:
 *     summary: Send organization invitation
 *     tags: [Organization Invitations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/InvitationRequest'
 *     responses:
 *       201:
 *         description: Invitation sent successfully
 *       400:
 *         description: Validation error or invitation already exists
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post(
  '/',
  authMiddleware,
  rbacMiddleware(['ADMIN', 'OWNER']),
  organizationInvitationController.sendInvitation,
);

/**
 * @swagger
 * /api/v1/organizations/invitations:
 *   get:
 *     summary: Get organization invitations
 *     tags: [Organization Invitations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
router.get('/', authMiddleware, organizationInvitationController.getOrganizationInvitations);

/**
 * @swagger
 * /api/v1/organizations/invitations/stats:
 *   get:
 *     summary: Get invitation statistics
 *     tags: [Organization Invitations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/stats', authMiddleware, organizationInvitationController.getInvitationStats);

/**
 * @swagger
 * /api/v1/organizations/invitations/{invitationId}/cancel:
 *   post:
 *     summary: Cancel an invitation
 *     tags: [Organization Invitations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: invitationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invitation ID
 *     responses:
 *       200:
 *         description: Invitation cancelled successfully
 *       400:
 *         description: Cannot cancel invitation
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post(
  '/:invitationId/cancel',
  authMiddleware,
  rbacMiddleware(['ADMIN', 'OWNER']),
  organizationInvitationController.cancelInvitation,
);

/**
 * @swagger
 * /api/v1/organizations/invitations/{invitationId}/resend:
 *   post:
 *     summary: Resend an invitation
 *     tags: [Organization Invitations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: invitationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invitation ID
 *     responses:
 *       200:
 *         description: Invitation resent successfully
 *       400:
 *         description: Cannot resend invitation
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post(
  '/:invitationId/resend',
  authMiddleware,
  rbacMiddleware(['ADMIN', 'OWNER']),
  organizationInvitationController.resendInvitation,
);

/**
 * @swagger
 * /api/v1/invitations/{token}:
 *   get:
 *     summary: Get invitation details by token (public)
 *     tags: [Organization Invitations]
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Invitation token
 *     responses:
 *       200:
 *         description: Invitation details retrieved successfully
 *       404:
 *         description: Invalid or expired token
 *       500:
 *         description: Internal server error
 */
router.get('/:token', organizationInvitationController.getInvitationByToken);

/**
 * @swagger
 * /api/v1/invitations/{token}/accept-page:
 *   get:
 *     summary: Get invitation acceptance page (public)
 *     tags: [Organization Invitations]
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Invitation token
 *     responses:
 *       200:
 *         description: Invitation acceptance page
 *       404:
 *         description: Invalid or expired token
 *       500:
 *         description: Internal server error
 */
router.get('/:token/accept-page', organizationInvitationController.getInvitationAcceptancePage);

/**
 * @swagger
 * /api/v1/invitations/{token}/accept:
 *   post:
 *     summary: Accept organization invitation (public)
 *     tags: [Organization Invitations]
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Invitation token
 *     requestBody:
 *       required: true
 *       content:  ym

 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AcceptInvitationRequest'
 *     responses:
 *       200:
 *         description: Invitation accepted successfully
 *       400:
  *         description: Validation error or invalid token
 *       500:
 *         description: Internal server error
 */
router.post('/:token/accept', organizationInvitationController.acceptInvitation);

export default router;
