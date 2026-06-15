import { Router } from 'express';
import { emailTemplateController } from '../controllers/email-template.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { rbacMiddleware } from '../../../shared/middlewares/auth';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     EmailTemplate:
 *       type: object
 *       required:
 *         - name
 *         - subject
 *         - htmlContent
 *         - category
 *       properties:
 *         name:
 *           type: string
 *           description: Template name
 *         subject:
 *           type: string
 *           description: Email subject
 *         htmlContent:
 *           type: string
 *           description: HTML content of the email
 *         textContent:
 *           type: string
 *           description: Plain text content (optional)
 *         variables:
 *           type: array
 *           items:
 *             type: string
 *           description: Array of variable names used in the template
 *         category:
 *           type: string
 *           enum: [AUTH, TRANSACTIONAL, MARKETING, SYSTEM, SUPPORT]
 *           description: Template category
 *         description:
 *           type: string
 *           description: Template description
 *         isActive:
 *           type: boolean
 *           default: true
 *           description: Whether the template is active
 */

/**
 * @swagger
 * /api/v1/email-templates:
 *   post:
 *     summary: Create a new email template
 *     tags: [Email Templates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EmailTemplate'
 *     responses:
 *       201:
 *         description: Template created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post('/', authMiddleware, rbacMiddleware(['ADMIN']), emailTemplateController.createTemplate);

/**
 * @swagger
 * /api/v1/email-templates:
 *   get:
 *     summary: Get all email templates
 *     tags: [Email Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [AUTH, TRANSACTIONAL, MARKETING, SYSTEM, SUPPORT]
 *         description: Filter by category
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in name and description
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Number of templates to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of templates to skip
 *     responses:
 *       200:
 *         description: Templates retrieved successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/', authMiddleware, emailTemplateController.getTemplates);

/**
 * @swagger
 * /api/v1/email-templates/{templateId}:
 *   get:
 *     summary: Get a specific email template
 *     tags: [Email Templates]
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
 *         description: Template retrieved successfully
 *       404:
 *         description: Template not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/:templateId', authMiddleware, emailTemplateController.getTemplateById);

/**
 * @swagger
 * /api/v1/email-templates/{templateId}:
 *   put:
 *     summary: Update an email template
 *     tags: [Email Templates]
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
 *             $ref: '#/components/schemas/EmailTemplate'
 *     responses:
 *       200:
 *         description: Template updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Template not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.put(
  '/:templateId',
  authMiddleware,
  rbacMiddleware(['ADMIN']),
  emailTemplateController.updateTemplate,
);

/**
 * @swagger
 * /api/v1/email-templates/{templateId}:
 *   delete:
 *     summary: Delete an email template
 *     tags: [Email Templates]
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
 *         description: Cannot delete template in use
 *       404:
 *         description: Template not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.delete(
  '/:templateId',
  authMiddleware,
  rbacMiddleware(['ADMIN']),
  emailTemplateController.deleteTemplate,
);

/**
 * @swagger
 * /api/v1/email-templates/{templateId}/stats:
 *   get:
 *     summary: Get template statistics
 *     tags: [Email Templates]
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
 *         description: Statistics retrieved successfully
 *       404:
 *         description: Template not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/:templateId/stats', authMiddleware, emailTemplateController.getTemplateStats);

/**
 * @swagger
 * /api/v1/email-templates/variables:
 *   get:
 *     summary: Get predefined template variables
 *     tags: [Email Templates]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Variables retrieved successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/variables', authMiddleware, emailTemplateController.getPredefinedVariables);

/**
 * @swagger
 * /api/v1/email-templates/{templateName}/process:
 *   post:
 *     summary: Process a template with variables (for preview)
 *     tags: [Email Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: templateName
 *         required: true
 *         schema:
 *           type: string
 *         description: Template name
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               variables:
 *                 type: object
 *                 description: Variables to substitute in the template
 *     responses:
 *       200:
 *         description: Template processed successfully
 *       404:
 *         description: Template not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post('/:templateName/process', authMiddleware, emailTemplateController.processTemplate);

export default router;
