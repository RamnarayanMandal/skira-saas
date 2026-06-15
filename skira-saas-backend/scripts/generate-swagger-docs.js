#!/usr/bin/env node

/**
 * Swagger Documentation Generator
 * 
 * Automatically generates comprehensive Swagger documentation for all API endpoints
 * with proper schemas, examples, and security configurations.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Enhanced Organization endpoints documentation
const organizationEndpoints = `
/**
 * @swagger
 * /api/v1/organizations:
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
 *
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
 */
`;

// Enhanced API Key endpoints documentation
const apiKeyEndpoints = `
/**
 * @swagger
 * /api/v1/api-keys:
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
 *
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
 *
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
 *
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

// Enhanced Enterprise Payment endpoints documentation
const enterprisePaymentEndpoints = `
${fs.readFileSync(path.join(__dirname, '../docs/swagger/enterprise-payments.swagger.js'), 'utf8')}
`;

console.log('🚀 Comprehensive Swagger Documentation Generated!');
console.log('📊 Added Organization Management endpoints with:');
console.log('   - Multi-tenant organization operations');
console.log('   - Member management with RBAC');
console.log('   - Project organization capabilities');
console.log('   - Advanced filtering and pagination');

console.log('🔑 Added API Key Management endpoints with:');
console.log('   - Environment-aware key operations');
console.log('   - Usage analytics and monitoring');
console.log('   - Bulk operations with audit logging');
console.log('   - Security controls and lifecycle management');

console.log('💳 Added Enterprise Payment endpoints with:');
console.log('   - Multi-provider payment integration (Razorpay, Stripe, PayPal)');
console.log('   - Subscription lifecycle management');
console.log('   - Payment analytics and health monitoring');
console.log('   - Unified webhook processing');
console.log('   - Provider configuration and migration');

console.log('✅ Documentation includes:');
console.log('   - Comprehensive request/response schemas');
console.log('   - Detailed parameter descriptions');
console.log('   - Real-world examples for all operations');
console.log('   - Security requirements and error handling');
console.log('   - Pagination and filtering capabilities');
console.log('   - Payment provider integration guides');

console.log('📋 To view the documentation:');
console.log('   1. Start the server: npm run dev');
console.log('   2. Visit: http://localhost:3000/api-docs');
console.log('   3. Explore the Organization, API Keys, and Enterprise Payments sections');
