/**
 * @fileoverview SMS Template Routes
 * @description API routes for SMS template management
 * @author Skira Team
 */

import { Router } from 'express';
import smsTemplateController from '../controllers/sms-template.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import {
  sensitiveOperationRateLimit,
  otpGenerateRateLimit,
} from '../../../shared/middlewares/security';

const router = Router();

/**
 * SMS Template Management Routes
 */

// Apply authentication middleware to all routes
router.use(authMiddleware);

/**
 * @swagger
 * /api/sms-templates/send:
 *   post:
 *     summary: Send SMS using template
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - mobile
 *               - variables
 *             properties:
 *               templateId:
 *                 type: string
 *                 description: Template ID from database
 *               templateName:
 *                 type: string
 *                 description: Template name (alternative to templateId)
 *               mobile:
 *                 type: string
 *                 description: Mobile number with country code
 *                 example: "+919876543210"
 *               variables:
 *                 type: array
 *                 description: Template variables for replacement
 *                 items:
 *                   type: object
 *                   properties:
 *                     key:
 *                       type: string
 *                       example: "var1"
 *                     value:
 *                       type: string
 *                       example: "123456"
 *                     type:
 *                       type: string
 *                       enum: [string, number, date, otp]
 *               organizationId:
 *                 type: string
 *                 description: Organization ID
 *               teamId:
 *                 type: string
 *                 description: Team ID
 *           example:
 *             templateName: "OTP Login Template"
 *             mobile: "+919876543210"
 *             variables:
 *               - key: "var1"
 *                 value: "123456"
 *                 type: "otp"
 *             organizationId: "org_123"
 *     responses:
 *       200:
 *         description: SMS sent successfully
 *       400:
 *         description: Invalid request data
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.post('/send', sensitiveOperationRateLimit, smsTemplateController.sendTemplateMessage);

/**
 * @swagger
 * /api/sms-templates/send-otp:
 *   post:
 *     summary: Send OTP message using default template
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - mobile
 *               - otpCode
 *             properties:
 *               mobile:
 *                 type: string
 *                 description: Mobile number with country code
 *                 example: "+919876543210"
 *               otpCode:
 *                 type: string
 *                 description: OTP code to send
 *                 example: "123456"
 *               organizationId:
 *                 type: string
 *                 description: Organization ID
 *           example:
 *             mobile: "+919876543210"
 *             otpCode: "123456"
 *             organizationId: "org_123"
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *       400:
 *         description: Invalid request data
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.post('/send-otp', otpGenerateRateLimit, smsTemplateController.sendOTP);

/**
 * @swagger
 * /api/sms-templates:
 *   get:
 *     summary: List SMS templates
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         schema:
 *           type: string
 *         description: Filter by organization ID
 *       - in: query
 *         name: teamId
 *         schema:
 *           type: string
 *         description: Filter by team ID
 *     responses:
 *       200:
 *         description: Templates retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get('/', smsTemplateController.listTemplates);

/**
 * @swagger
 * /api/sms-templates:
 *   post:
 *     summary: Create new SMS template
 *     tags: [SMS Templates]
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
 *               - content
 *               - variables
 *               - msg91TemplateId
 *             properties:
 *               name:
 *                 type: string
 *                 description: Template name
 *                 example: "Welcome Message"
 *               content:
 *                 type: string
 *                 description: Template content with variables
 *                 example: "Welcome ##name##! Your account has been created."
 *               variables:
 *                 type: array
 *                 description: List of variable names used in template
 *                 items:
 *                   type: string
 *                 example: ["name"]
 *               msg91TemplateId:
 *                 type: string
 *                 description: MSG91 template ID
 *                 example: "66fbafe9d6fc055a25456d42"
 *               organizationId:
 *                 type: string
 *                 description: Organization ID
 *               teamId:
 *                 type: string
 *                 description: Team ID
 *     responses:
 *       201:
 *         description: Template created successfully
 *       400:
 *         description: Invalid request data
 *       500:
 *         description: Internal server error
 */
router.post('/', smsTemplateController.createTemplate);

/**
 * @swagger
 * /api/sms-templates/{templateId}:
 *   put:
 *     summary: Update SMS template
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: templateId
 *         required: true
 *         schema:
 *           type: string
 *         description: Template ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               content:
 *                 type: string
 *               variables:
 *                 type: array
 *                 items:
 *                   type: string
 *               msg91TemplateId:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Template updated successfully
 *       400:
 *         description: Invalid request data
 *       500:
 *         description: Internal server error
 */
router.put('/:templateId', smsTemplateController.updateTemplate);

/**
 * @swagger
 * /api/sms-templates/{templateId}:
 *   delete:
 *     summary: Delete SMS template
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: templateId
 *         required: true
 *         schema:
 *           type: string
 *         description: Template ID
 *     responses:
 *       200:
 *         description: Template deleted successfully
 *       400:
 *         description: Invalid request data
 *       500:
 *         description: Internal server error
 */
router.delete('/:templateId', smsTemplateController.deleteTemplate);

/**
 * @swagger
 * /api/sms-templates/{templateId}/stats:
 *   get:
 *     summary: Get template statistics
 *     tags: [SMS Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: templateId
 *         required: true
 *         schema:
 *           type: string
 *         description: Template ID
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 30
 *         description: Number of days for statistics
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *       400:
 *         description: Invalid request data
 *       500:
 *         description: Internal server error
 */
router.get('/:templateId/stats', smsTemplateController.getTemplateStats);

export default router;
