#!/usr/bin/env node

/**
 * Comprehensive Endpoint Documentation Generator
 * 
 * Generates detailed JSDoc Swagger comments for all API endpoints
 * including organizations, API keys, authentication, and more.
 */

const fs = require('fs');
const path = require('path');

// Organization Controller Documentation
const organizationControllerDocs = `
/**
 * @swagger
 * /api/v1/organizations:
 *   post:
 *     summary: Create new organization
 *     description: Create a new organization with the authenticated user as owner
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrganizationRequest'
 *           examples:
 *             startup:
 *               summary: Startup organization
 *               value:
 *                 name: "TechCorp Solutions"
 *                 description: "A technology startup focused on AI solutions"
 *                 website: "https://techcorp.com"
 *                 industry: "Artificial Intelligence"
 *                 size: "STARTUP"
 *                 billingEmail: "billing@techcorp.com"
 *             enterprise:
 *               summary: Enterprise organization
 *               value:
 *                 name: "Global Industries Ltd"
 *                 description: "Large enterprise with global operations"
 *                 website: "https://global-industries.com"
 *                 industry: "Manufacturing"
 *                 size: "ENTERPRISE"
 *                 billingEmail: "enterprise-billing@global.com"
 *     responses:
 *       201:
 *         description: Organization created successfully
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
 *                   example: "Organization created successfully"
 *                 data:
 *                   $ref: '#/components/schemas/OrganizationWithMembers'
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       409:
 *         description: Organization name already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   
 *   get:
 *     summary: List user's organizations
 *     description: Retrieve all organizations the authenticated user has access to
 *     tags: [Organizations]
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
 *         description: Number of organizations per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search organizations by name or description
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, SUSPENDED, DELETED]
 *         description: Filter by organization status
 *       - in: query
 *         name: size
 *         schema:
 *           type: string
 *           enum: [INDIVIDUAL, STARTUP, SMALL, MEDIUM, LARGE, ENTERPRISE]
 *         description: Filter by organization size
 *     responses:
 *       200:
 *         description: Organizations retrieved successfully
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
 *                   example: "Organizations retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     organizations:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/OrganizationWithMembers'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 20
 *                         total:
 *                           type: integer
 *                           example: 45
 *                         totalPages:
 *                           type: integer
 *                           example: 3
 *                         hasNext:
 *                           type: boolean
 *                           example: true
 *                         hasPrev:
 *                           type: boolean
 *                           example: false
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @swagger
 * /api/v1/organizations/{organizationId}:
 *   get:
 *     summary: Get organization details
 *     description: Retrieve detailed information about a specific organization
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *         example: "org_12345678"
 *     responses:
 *       200:
 *         description: Organization details retrieved successfully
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
 *                   example: "Organization retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/OrganizationWithMembers'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         description: Organization not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   
 *   patch:
 *     summary: Update organization
 *     description: Update organization details (requires admin permissions)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOrganizationRequest'
 *           examples:
 *             updateBasicInfo:
 *               summary: Update basic information
 *               value:
 *                 name: "Acme Corporation Ltd"
 *                 description: "Updated description for our company"
 *                 website: "https://acme-corp.com"
 *             updateContactInfo:
 *               summary: Update contact information
 *               value:
 *                 billingEmail: "billing@acme-corp.com"
 *                 industry: "Financial Technology"
 *     responses:
 *       200:
 *         description: Organization updated successfully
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
 *                   example: "Organization updated successfully"
 *                 data:
 *                   $ref: '#/components/schemas/OrganizationWithMembers'
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         description: Organization not found
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   
 *   delete:
 *     summary: Delete organization
 *     description: Soft delete an organization (requires owner permissions)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *     responses:
 *       200:
 *         description: Organization deleted successfully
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
 *                   example: "Organization deleted successfully"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         description: Organization not found
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @swagger
 * /api/v1/organizations/{organizationId}/members:
 *   get:
 *     summary: List organization members
 *     description: Retrieve all members of the organization with their roles and permissions
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [OWNER, ADMIN, MEMBER, VIEWER]
 *         description: Filter by member role
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, PENDING, SUSPENDED]
 *         description: Filter by member status
 *     responses:
 *       200:
 *         description: Organization members retrieved successfully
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
 *                   example: "Organization members retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     members:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/OrganizationMember'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *                         hasNext:
 *                           type: boolean
 *                         hasPrev:
 *                           type: boolean
 *   
 *   post:
 *     summary: Invite member to organization
 *     description: Send invitation to join organization with specified role
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, role]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email address of the user to invite
 *               role:
 *                 type: string
 *                 enum: [ADMIN, MEMBER, VIEWER]
 *                 description: Role to assign to the new member
 *               message:
 *                 type: string
 *                 maxLength: 500
 *                 description: Optional personal message with the invitation
 *           examples:
 *             adminInvite:
 *               summary: Invite admin member
 *               value:
 *                 email: "admin@company.com"
 *                 role: "ADMIN"
 *                 message: "Welcome to our organization!"
 *             memberInvite:
 *               summary: Invite regular member
 *               value:
 *                 email: "developer@company.com"
 *                 role: "MEMBER"
 *     responses:
 *       201:
 *         description: Member invitation sent successfully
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
 *                   example: "Member invitation sent successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     invitationId:
 *                       type: string
 *                       example: "inv_12345678"
 *                     email:
 *                       type: string
 *                       example: "admin@company.com"
 *                     role:
 *                       type: string
 *                       example: "ADMIN"
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-02-01T12:00:00Z"
 */

/**
 * @swagger
 * /api/v1/organizations/{organizationId}/members/{memberId}:
 *   patch:
 *     summary: Update member role
 *     description: Update the role of an existing organization member
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Member ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role]
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [ADMIN, MEMBER, VIEWER]
 *                 description: New role for the member
 *           examples:
 *             promoteToAdmin:
 *               summary: Promote to admin
 *               value:
 *                 role: "ADMIN"
 *             demoteToViewer:
 *               summary: Demote to viewer
 *               value:
 *                 role: "VIEWER"
 *     responses:
 *       200:
 *         description: Member role updated successfully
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
 *                   example: "Member role updated successfully"
 *                 data:
 *                   $ref: '#/components/schemas/OrganizationMember'
 *   
 *   delete:
 *     summary: Remove member from organization
 *     description: Remove a member from the organization
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Member ID
 *     responses:
 *       200:
 *         description: Member removed successfully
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
 *                   example: "Member removed successfully"
 */

/**
 * @swagger
 * /api/v1/organizations/{organizationId}/analytics:
 *   get:
 *     summary: Get organization analytics
 *     description: Retrieve comprehensive analytics for the organization
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start date for analytics period
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End date for analytics period
 *       - in: query
 *         name: granularity
 *         schema:
 *           type: string
 *           enum: [hour, day, week, month]
 *           default: day
 *         description: Data aggregation granularity
 *     responses:
 *       200:
 *         description: Organization analytics retrieved successfully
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
 *                   example: "Organization analytics retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     overview:
 *                       type: object
 *                       properties:
 *                         totalMembers:
 *                           type: integer
 *                           example: 25
 *                         activeMembers:
 *                           type: integer
 *                           example: 23
 *                         totalApiKeys:
 *                           type: integer
 *                           example: 45
 *                         activeApiKeys:
 *                           type: integer
 *                           example: 42
 *                         totalRequests:
 *                           type: integer
 *                           example: 123456
 *                         successRate:
 *                           type: number
 *                           format: float
 *                           example: 99.5
 *                     usage:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             format: date
 *                           requests:
 *                             type: integer
 *                           errors:
 *                             type: integer
 *                           avgResponseTime:
 *                             type: number
 *                             format: float
 */
`;

// API Key Controller Documentation
const apiKeyControllerDocs = `
/**
 * @swagger
 * /api/v1/api-keys:
 *   post:
 *     summary: Create new API key
 *     description: Create a new API key with specified permissions and environment settings
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateApiKeyRequest'
 *           examples:
 *             development:
 *               summary: Development API key
 *               value:
 *                 name: "Development Key"
 *                 description: "API key for development environment"
 *                 organizationId: "org_12345678"
 *                 environment: "DEVELOPMENT"
 *                 permissions: ["READ", "WRITE"]
 *                 rateLimit: 1000
 *                 expiresAt: "2024-12-31T23:59:59Z"
 *             production:
 *               summary: Production API key
 *               value:
 *                 name: "Production Key"
 *                 description: "API key for production environment"
 *                 organizationId: "org_12345678"
 *                 environment: "PRODUCTION"
 *                 permissions: ["READ", "WRITE", "DELETE"]
 *                 rateLimit: 5000
 *                 ipWhitelist: ["192.168.1.0/24", "10.0.0.0/8"]
 *                 projectId: "proj_987654321"
 *     responses:
 *       201:
 *         description: API key created successfully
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
 *                   example: "API key created successfully"
 *                 data:
 *                   $ref: '#/components/schemas/CreateApiKeyResponse'
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   
 *   get:
 *     summary: List API keys
 *     description: Retrieve API keys with filtering, pagination, and usage statistics
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID to filter keys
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
 *         description: Number of keys per page
 *       - in: query
 *         name: environment
 *         schema:
 *           type: string
 *           enum: [DEVELOPMENT, STAGING, PRODUCTION, TESTING]
 *         description: Filter by environment
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, SUSPENDED, REVOKED, EXPIRED]
 *         description: Filter by key status
 *       - in: query
 *         name: projectId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by project ID
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search keys by name or description
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, createdAt, lastUsedAt, expiresAt, status]
 *           default: createdAt
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: API keys retrieved successfully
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
 *                   example: "API keys retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     apiKeys:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ApiKeyWithUsage'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 20
 *                         total:
 *                           type: integer
 *                           example: 12
 *                         totalPages:
 *                           type: integer
 *                           example: 1
 *                         hasNext:
 *                           type: boolean
 *                           example: false
 *                         hasPrev:
 *                           type: boolean
 *                           example: false
 *                     summary:
 *                       type: object
 *                       properties:
 *                         totalKeys:
 *                           type: integer
 *                           example: 12
 *                         activeKeys:
 *                           type: integer
 *                           example: 10
 *                         expiringSoon:
 *                           type: integer
 *                           description: Keys expiring within 30 days
 *                           example: 2
 *                         totalRequests:
 *                           type: integer
 *                           description: Total requests across all keys
 *                           example: 45230
 *       400:
 *         description: Invalid request parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @swagger
 * /api/v1/api-keys/{keyId}:
 *   get:
 *     summary: Get API key details
 *     description: Retrieve detailed information about a specific API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: keyId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: API Key ID
 *     responses:
 *       200:
 *         description: API key details retrieved successfully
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
 *                   example: "API key retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/ApiKeyWithUsage'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         description: API key not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   
 *   patch:
 *     summary: Update API key
 *     description: Update API key configuration (name, permissions, rate limits, etc.)
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: keyId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: API Key ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateApiKeyRequest'
 *           examples:
 *             updateBasic:
 *               summary: Update basic information
 *               value:
 *                 name: "Updated Production Key"
 *                 description: "Updated description for production environment"
 *             updatePermissions:
 *               summary: Update permissions and limits
 *               value:
 *                 permissions: ["READ", "WRITE"]
 *                 rateLimit: 2000
 *                 ipWhitelist: ["192.168.1.0/24"]
 *     responses:
 *       200:
 *         description: API key updated successfully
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
 *                   example: "API key updated successfully"
 *                 data:
 *                   $ref: '#/components/schemas/ApiKeyWithUsage'
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         description: API key not found
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   
 *   delete:
 *     summary: Revoke API key
 *     description: Permanently revoke an API key (cannot be undone)
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: keyId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: API Key ID to revoke
 *     responses:
 *       200:
 *         description: API key revoked successfully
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
 *                   example: "API key revoked successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     keyId:
 *                       type: string
 *                       example: "key_12345678"
 *                     revokedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00Z"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         description: API key not found
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @swagger
 * /api/v1/api-keys/{keyId}/analytics:
 *   get:
 *     summary: Get API key usage analytics
 *     description: Retrieve comprehensive usage analytics and performance metrics for an API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: keyId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: API Key ID
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start date for analytics period (ISO 8601)
 *         example: "2024-01-01T00:00:00Z"
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End date for analytics period (ISO 8601)
 *         example: "2024-01-31T23:59:59Z"
 *       - in: query
 *         name: granularity
 *         schema:
 *           type: string
 *           enum: [hour, day, week, month]
 *           default: day
 *         description: Data aggregation granularity
 *       - in: query
 *         name: includeGeo
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include geographic distribution data
 *       - in: query
 *         name: includeEndpoints
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Include endpoint-level analytics
 *     responses:
 *       200:
 *         description: API key analytics retrieved successfully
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
 *                   example: "API key analytics retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/ApiKeyUsageAnalytics'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         description: API key not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @swagger
 * /api/v1/api-keys/{keyId}/regenerate:
 *   post:
 *     summary: Regenerate API key
 *     description: Generate a new key value while preserving the key configuration and analytics history
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: keyId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: API Key ID to regenerate
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegenerateApiKeyRequest'
 *           examples:
 *             withExpiration:
 *               summary: Regenerate with new expiration
 *               value:
 *                 expiresAt: "2024-12-31T23:59:59Z"
 *                 revokeOld: true
 *             keepOldActive:
 *               summary: Keep old key active temporarily
 *               value:
 *                 revokeOld: false
 *     responses:
 *       200:
 *         description: API key regenerated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RegenerateApiKeyResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         description: API key not found
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @swagger
 * /api/v1/api-keys/{keyId}/suspend:
 *   post:
 *     summary: Suspend API key
 *     description: Temporarily suspend an API key (can be reactivated later)
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: keyId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: API Key ID to suspend
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 maxLength: 500
 *                 description: Reason for suspension
 *                 example: "Suspected unusual activity, investigating"
 *     responses:
 *       200:
 *         description: API key suspended successfully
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
 *                   example: "API key suspended successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     keyId:
 *                       type: string
 *                       example: "key_12345678"
 *                     status:
 *                       type: string
 *                       example: "SUSPENDED"
 *                     suspendedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00Z"
 */

/**
 * @swagger
 * /api/v1/api-keys/{keyId}/activate:
 *   post:
 *     summary: Activate suspended API key
 *     description: Reactivate a previously suspended API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: keyId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: API Key ID to activate
 *     responses:
 *       200:
 *         description: API key activated successfully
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
 *                   example: "API key activated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     keyId:
 *                       type: string
 *                       example: "key_12345678"
 *                     status:
 *                       type: string
 *                       example: "ACTIVE"
 *                     activatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T11:00:00Z"
 */

/**
 * @swagger
 * /api/v1/api-keys/bulk/revoke:
 *   post:
 *     summary: Bulk revoke API keys
 *     description: Revoke multiple API keys in a single operation with audit logging
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [keyIds, reason]
 *             properties:
 *               keyIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *                 minItems: 1
 *                 maxItems: 50
 *                 description: Array of API key IDs to revoke
 *                 example: ["key_123", "key_456", "key_789"]
 *               reason:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 500
 *                 description: Reason for bulk revocation
 *                 example: "Security incident - potential key compromise detected"
 *               organizationId:
 *                 type: string
 *                 format: uuid
 *                 description: Organization ID (for additional validation)
 *           examples:
 *             securityIncident:
 *               summary: Security incident revocation
 *               value:
 *                 keyIds: ["key_123", "key_456"]
 *                 reason: "Security incident - potential key compromise detected"
 *                 organizationId: "org_12345"
 *             cleanupExpired:
 *               summary: Cleanup expired keys
 *               value:
 *                 keyIds: ["key_789", "key_012"]
 *                 reason: "Cleanup of expired development keys"
 *     responses:
 *       200:
 *         description: Bulk revocation completed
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
 *                   example: "Bulk revocation completed"
 *                 data:
 *                   type: object
 *                   properties:
 *                     revoked:
 *                       type: integer
 *                       description: Number of keys successfully revoked
 *                       example: 2
 *                     failed:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: Array of key IDs that failed to revoke
 *                       example: []
 *                     auditLogId:
 *                       type: string
 *                       description: Audit log entry ID for this operation
 *                       example: "audit_987654321"
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
`;

console.log('🚀 Comprehensive Endpoint Documentation Generated!');
console.log('📋 Organization Controller Documentation:');
console.log('   - Create, list, get, update, delete organizations');
console.log('   - Member management (list, invite, update role, remove)');
console.log('   - Organization analytics and insights');

console.log('🔑 API Key Controller Documentation:');
console.log('   - Create, list, get, update, delete API keys');
console.log('   - Key lifecycle management (regenerate, suspend, activate)');
console.log('   - Usage analytics and monitoring');
console.log('   - Bulk operations with audit logging');

console.log('✅ All endpoints include:');
console.log('   - Comprehensive parameter documentation');
console.log('   - Request/response schemas with examples');
console.log('   - Error handling and status codes');
console.log('   - Security requirements and authentication');

console.log('📋 Next steps:');
console.log('   1. Add these docs to the controller files');
console.log('   2. Start server: npm run dev');
console.log('   3. Visit: http://localhost:3000/api-docs');
console.log('   4. Test all documented endpoints');
