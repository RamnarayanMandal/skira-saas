/**
 * Onboarding Routes
 *
 * Enterprise onboarding and authentication setup routes
 */

import { Router } from 'express';
import { OnboardingController } from '../controllers/onboarding.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validation';
import { z } from 'zod';

const router = Router();
const onboardingController = new OnboardingController();

// Validation schemas
const completeRegistrationSchema = z.object({
  body: z.object({
    mobileNumber: z.string().min(10),
    otp: z.string().length(6),
    fullName: z.string().optional(),
    email: z.string().email().optional(),
    organizationName: z.string().min(2),
    organizationSlug: z.string().optional(),
    industry: z.string().optional(),
    teamSize: z.string().optional(),
    website: z.string().url().optional(),
    useCase: z.string().optional(),
  }),
});

const setupOAuthSchema = z.object({
  body: z.object({
    provider: z.enum(['google', 'github', 'microsoft', 'apple']),
    redirectUrl: z.string().url(),
    scopes: z.array(z.string()).optional(),
  }),
});

const createSampleProjectSchema = z.object({
  body: z.object({
    organizationId: z.string().uuid(),
    projectType: z.string(),
    technology: z.string(),
  }),
});

/**
 * @swagger
 * components:
 *   schemas:
 *     CompleteRegistrationRequest:
 *       type: object
 *       required:
 *         - mobileNumber
 *         - otp
 *         - organizationName
 *       properties:
 *         mobileNumber:
 *           type: string
 *           description: Mobile number for OTP verification
 *           example: "+1234567890"
 *         otp:
 *           type: string
 *           length: 6
 *           description: OTP for verification
 *           example: "123456"
 *         fullName:
 *           type: string
 *           description: User's full name
 *           example: "John Doe"
 *         email:
 *           type: string
 *           format: email
 *           description: User's email address
 *           example: "john@company.com"
 *         organizationName:
 *           type: string
 *           description: Name of the organization
 *           example: "Acme Corp"
 *         organizationSlug:
 *           type: string
 *           description: URL-friendly organization identifier
 *           example: "acme-corp"
 *         industry:
 *           type: string
 *           description: Industry type
 *           example: "TECHNOLOGY"
 *         teamSize:
 *           type: string
 *           description: Size of the team
 *           example: "11-50"
 *         website:
 *           type: string
 *           format: uri
 *           description: Organization website
 *           example: "https://acme.com"
 *         useCase:
 *           type: string
 *           description: Primary use case for the API
 *           example: "Mobile app backend"
 *
 *     OnboardingStatus:
 *       type: object
 *       properties:
 *         completion:
 *           type: object
 *           properties:
 *             percentage:
 *               type: number
 *               example: 75
 *             profileComplete:
 *               type: boolean
 *               example: true
 *             hasOrganization:
 *               type: boolean
 *               example: true
 *             hasApiKeys:
 *               type: boolean
 *               example: false
 *         nextSteps:
 *           type: array
 *           items:
 *             type: string
 *           example: ["Generate your first API key", "Make your first API call"]
 */

/**
 * @swagger
 * /api/v1/onboarding/register:
 *   post:
 *     tags: [Onboarding]
 *     summary: Complete user registration with organization setup
 *     description: Complete registration process with user profile, organization creation, and initial API key generation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CompleteRegistrationRequest'
 *     responses:
 *       201:
 *         description: Registration completed successfully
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
 *                           $ref: '#/components/schemas/User'
 *                         tokens:
 *                           $ref: '#/components/schemas/AuthTokens'
 *                         organization:
 *                           $ref: '#/components/schemas/Organization'
 *                         apiKeys:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/ApiKey'
 *                         onboarding:
 *                           type: object
 *                           properties:
 *                             welcomeMessage:
 *                               type: string
 *                             quickStart:
 *                               type: object
 *                             resources:
 *                               type: object
 *       400:
 *         description: Registration failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 */
router.post(
  '/register',
  validate(completeRegistrationSchema),
  onboardingController.completeRegistration.bind(onboardingController),
);

/**
 * @swagger
 * /api/v1/onboarding/status:
 *   get:
 *     tags: [Onboarding]
 *     summary: Get onboarding status and next steps
 *     description: Retrieve current onboarding progress and recommended next steps
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Onboarding status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/OnboardingStatus'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  '/status',
  authMiddleware,
  onboardingController.getOnboardingStatus.bind(onboardingController),
);

/**
 * @swagger
 * /api/v1/onboarding/setup-oauth:
 *   post:
 *     tags: [Onboarding]
 *     summary: Setup OAuth/social authentication
 *     description: Configure OAuth providers for authentication
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - provider
 *               - redirectUrl
 *             properties:
 *               provider:
 *                 type: string
 *                 enum: [google, github, microsoft, apple]
 *                 example: "google"
 *               redirectUrl:
 *                 type: string
 *                 format: uri
 *                 example: "https://myapp.com/auth/callback"
 *               scopes:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["openid", "email", "profile"]
 *     responses:
 *       200:
 *         description: OAuth setup completed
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
 *                         provider:
 *                           type: string
 *                         config:
 *                           type: object
 *                         integrationGuide:
 *                           type: object
 *                         testEndpoints:
 *                           type: object
 *       400:
 *         description: Invalid OAuth provider
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/setup-oauth',
  authMiddleware,
  validate(setupOAuthSchema),
  onboardingController.setupOAuth.bind(onboardingController),
);

/**
 * @swagger
 * /api/v1/onboarding/integration-guide:
 *   get:
 *     tags: [Onboarding]
 *     summary: Get API integration guide
 *     description: Generate comprehensive integration documentation and code examples
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: language
 *         in: query
 *         description: Programming language for examples
 *         schema:
 *           type: string
 *           enum: [javascript, python, go, curl]
 *           example: "javascript"
 *       - name: framework
 *         in: query
 *         description: Framework for specific examples
 *         schema:
 *           type: string
 *           enum: [express, nextjs, react, vue]
 *           example: "express"
 *     responses:
 *       200:
 *         description: Integration guide generated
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
 *                         authentication:
 *                           type: object
 *                         apiReference:
 *                           type: object
 *                         sdks:
 *                           type: object
 *                         codeExamples:
 *                           type: object
 *                         bestPractices:
 *                           type: object
 *                         troubleshooting:
 *                           type: object
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/integration-guide',
  authMiddleware,
  onboardingController.getIntegrationGuide.bind(onboardingController),
);

/**
 * @swagger
 * /api/v1/onboarding/create-sample-project:
 *   post:
 *     tags: [Onboarding]
 *     summary: Create sample project with API integration
 *     description: Generate a sample project demonstrating API usage
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - organizationId
 *               - projectType
 *               - technology
 *             properties:
 *               organizationId:
 *                 type: string
 *                 format: uuid
 *                 example: "123e4567-e89b-12d3-a456-426614174000"
 *               projectType:
 *                 type: string
 *                 enum: [Web App, Mobile App, Backend Service, CLI Tool]
 *                 example: "Web App"
 *               technology:
 *                 type: string
 *                 enum: [React, Vue, Angular, Node.js, Python, Go]
 *                 example: "React"
 *     responses:
 *       201:
 *         description: Sample project created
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
 *                         project:
 *                           type: object
 *                         resources:
 *                           type: object
 *                         nextSteps:
 *                           type: array
 *                           items:
 *                             type: string
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Organization not found
 */
router.post(
  '/create-sample-project',
  authMiddleware,
  validate(createSampleProjectSchema),
  onboardingController.createSampleProject.bind(onboardingController),
);

export default router;
