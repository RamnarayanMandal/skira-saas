/**
 * API Key Controller
 *
 * Enterprise-level REST API controller for API key management
 */

import { Request, Response, NextFunction } from 'express';
import { ApiKeySchemas } from '../schemas/api-key.schema';
import { ApiKeyService } from '../services/api-key.service';
import { AppError } from '../../../shared/utils/errors';
import { AuthenticatedRequest } from '../../../shared/middlewares/auth';

/**
 * @swagger
 * components:
 *   schemas:
 *     ApiKey:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Unique identifier for the API key
 *         name:
 *           type: string
 *           description: Human-readable name for the API key
 *         description:
 *           type: string
 *           description: Optional description of the API key's purpose
 *         keyPrefix:
 *           type: string
 *           description: Visible prefix of the API key (e.g., sk-abc123)
 *         environment:
 *           type: string
 *           enum: [DEVELOPMENT, STAGING, PRODUCTION, TESTING]
 *           description: Environment where the key is valid
 *         status:
 *           type: string
 *           enum: [ACTIVE, SUSPENDED, REVOKED, EXPIRED]
 *           description: Current status of the API key
 *         scopes:
 *           type: array
 *           items:
 *             type: string
 *           description: Allowed API scopes for this key
 *         rateLimit:
 *           type: integer
 *           description: Requests per hour limit
 *         currentUsage:
 *           type: integer
 *           description: Current usage count for the rate limit period
 *         lastUsedAt:
 *           type: string
 *           format: date-time
 *           description: When the key was last used
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           description: When the key expires (if set)
 *         ipWhitelist:
 *           type: array
 *           items:
 *             type: string
 *           description: Allowed IP addresses/ranges
 *         metadata:
 *           type: object
 *           description: Additional metadata for the key
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           description: Tags for organizing keys
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         organization:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             name:
 *               type: string
 *             slug:
 *               type: string
 *         creator:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             email:
 *               type: string
 *             fullName:
 *               type: string
 *         usageStats:
 *           type: object
 *           properties:
 *             totalRequests:
 *               type: integer
 *             successfulRequests:
 *               type: integer
 *             failedRequests:
 *               type: integer
 *             averageResponseTime:
 *               type: number
 *
 *     CreateApiKeyRequest:
 *       type: object
 *       required:
 *         - name
 *         - organizationId
 *         - environment
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *           description: Human-readable name for the API key
 *         description:
 *           type: string
 *           maxLength: 500
 *           description: Optional description
 *         organizationId:
 *           type: string
 *           format: uuid
 *           description: Organization ID
 *         projectId:
 *           type: string
 *           format: uuid
 *           description: Optional project ID
 *         environment:
 *           type: string
 *           enum: [DEVELOPMENT, STAGING, PRODUCTION, TESTING]
 *         scopes:
 *           type: array
 *           items:
 *             type: string
 *           description: API scopes
 *         permissions:
 *           type: object
 *           description: Granular permissions
 *         rateLimit:
 *           type: integer
 *           minimum: 1
 *           maximum: 100000
 *           description: Requests per hour
 *         quotaLimit:
 *           type: integer
 *           minimum: 1
 *           description: Monthly quota limit
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           description: Expiration date
 *         ipWhitelist:
 *           type: array
 *           items:
 *             type: string
 *           maxItems: 50
 *           description: Allowed IP addresses
 *         referrerPolicy:
 *           type: string
 *           format: uri
 *           description: Allowed referrer URL
 *         metadata:
 *           type: object
 *           description: Additional metadata
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *             maxLength: 50
 *           maxItems: 10
 *           description: Organization tags
 *
 *     ApiKeyResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/ApiKey'
 *
 *     CreateApiKeyResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: object
 *           properties:
 *             apiKey:
 *               $ref: '#/components/schemas/ApiKey'
 *             key:
 *               type: string
 *               description: The actual API key (only shown once)
 *             warning:
 *               type: string
 *               description: Security warning about key storage
 *
 *     ApiKeyListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: object
 *           properties:
 *             apiKeys:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ApiKey'
 *             pagination:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 *
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *     ApiKeyAuth:
 *       type: apiKey
 *       in: header
 *       name: Authorization
 *       description: API key authentication using 'Bearer sk-...' format
 */

export class ApiKeyController {
  private readonly apiKeyService: ApiKeyService;

  constructor() {
    this.apiKeyService = new ApiKeyService();
  }

  /**
   * @swagger
   * /api-keys:
   *   post:
   *     summary: Create a new API key
   *     description: Creates a new API key for the specified organization and environment
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateApiKeyRequest'
   *     responses:
   *       201:
   *         description: API key created successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/CreateApiKeyResponse'
   *       400:
   *         description: Invalid request data
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   *       409:
   *         description: API key with this name already exists
   */
  async createApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate request body
      const validatedData = ApiKeySchemas.create.parse(req.body);

      // Get user ID from authenticated request
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Create API key
      const result = await this.apiKeyService.createApiKey(validatedData, userId);

      res.status(201).json({
        success: true,
        message: 'API key created successfully',
        data: {
          apiKey: result.apiKey,
          key: result.key,
          warning: 'Store this key securely - it will not be shown again!',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api-keys:
   *   get:
   *     summary: List API keys
   *     description: Retrieve a paginated list of API keys for an organization
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: query
   *         name: organizationId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Organization ID
   *       - in: query
   *         name: projectId
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Filter by project ID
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
   *         description: Filter by status
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *           maxLength: 100
   *         description: Search in name and description
   *       - in: query
   *         name: tags
   *         schema:
   *           type: string
   *         description: Comma-separated list of tags
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           minimum: 1
   *           default: 1
   *         description: Page number
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 100
   *           default: 20
   *         description: Items per page
   *       - in: query
   *         name: sortBy
   *         schema:
   *           type: string
   *           enum: [name, createdAt, lastUsedAt, expiresAt, status]
   *           default: createdAt
   *         description: Sort field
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
   *               $ref: '#/components/schemas/ApiKeyListResponse'
   *       400:
   *         description: Invalid query parameters
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async listApiKeys(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate query parameters
      const validatedQuery = ApiKeySchemas.list.parse(req.query);

      // Get user ID from authenticated request (already validated by middleware)
      const userId = req.user!.userId;

      // If organizationId is not provided, create a default one for this user
      // In production, this should be handled properly with user-organization relationships
      if (!validatedQuery.organizationId) {
        validatedQuery.organizationId = 'default-org-' + userId.slice(-12);
      }

      // List API keys
      const result = await this.apiKeyService.listApiKeys(validatedQuery, userId);

      res.json({
        success: true,
        message: 'API keys retrieved successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api-keys/{id}:
   *   get:
   *     summary: Get API key details
   *     description: Retrieve detailed information about a specific API key
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API key ID
   *     responses:
   *       200:
   *         description: API key details retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiKeyResponse'
   *       404:
   *         description: API key not found
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async getApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      // Get user ID from authenticated request
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Get API key
      const apiKey = await this.apiKeyService.getApiKeyById(id, true);

      res.json({
        success: true,
        message: 'API key retrieved successfully',
        data: apiKey,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api-keys/{id}:
   *   patch:
   *     summary: Update API key
   *     description: Update properties of an existing API key
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API key ID
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               name:
   *                 type: string
   *                 minLength: 1
   *                 maxLength: 100
   *               description:
   *                 type: string
   *                 maxLength: 500
   *               scopes:
   *                 type: array
   *                 items:
   *                   type: string
   *               permissions:
   *                 type: object
   *               rateLimit:
   *                 type: integer
   *                 minimum: 1
   *                 maximum: 100000
   *               quotaLimit:
   *                 type: integer
   *                 minimum: 1
   *               expiresAt:
   *                 type: string
   *                 format: date-time
   *               ipWhitelist:
   *                 type: array
   *                 items:
   *                   type: string
   *               referrerPolicy:
   *                 type: string
   *                 format: uri
   *               metadata:
   *                 type: object
   *               tags:
   *                 type: array
   *                 items:
   *                   type: string
   *     responses:
   *       200:
   *         description: API key updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiKeyResponse'
   *       400:
   *         description: Invalid request data
   *       404:
   *         description: API key not found
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async updateApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      // Validate request body with ID
      const validatedData = ApiKeySchemas.update.parse({ ...req.body, id });

      // Get user ID from authenticated request
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Update API key
      const apiKey = await this.apiKeyService.updateApiKey(validatedData, userId);

      res.json({
        success: true,
        message: 'API key updated successfully',
        data: apiKey,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api-keys/{id}/regenerate:
   *   post:
   *     summary: Regenerate API key
   *     description: Generate a new key value for an existing API key
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API key ID
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               expiresAt:
   *                 type: string
   *                 format: date-time
   *                 description: New expiration date
   *               revokeOld:
   *                 type: boolean
   *                 default: true
   *                 description: Whether to revoke the old key
   *     responses:
   *       200:
   *         description: API key regenerated successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     key:
   *                       type: string
   *                       description: New API key value
   *                     keyPrefix:
   *                       type: string
   *                       description: New key prefix
   *                     expiresAt:
   *                       type: string
   *                       format: date-time
   *                     oldKeyRevoked:
   *                       type: boolean
   *       404:
   *         description: API key not found
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async regenerateApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      // Validate request body
      const validatedData = ApiKeySchemas.regenerate.parse({ ...req.body, id });

      // Get user ID from authenticated request
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Regenerate API key
      const { expiresAt, revokeOld } = validatedData;
      const regenerateData: { expiresAt?: Date; revokeOld?: boolean } = { revokeOld };
      if (expiresAt) {
        regenerateData.expiresAt = expiresAt;
      }
      const result = await this.apiKeyService.regenerateApiKey(id, regenerateData, userId);

      res.json({
        success: true,
        message: 'API key regenerated successfully',
        data: {
          ...result,
          warning: 'Store this new key securely - it will not be shown again!',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api-keys/{id}/revoke:
   *   post:
   *     summary: Revoke API key
   *     description: Permanently revoke an API key
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API key ID
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - reason
   *             properties:
   *               reason:
   *                 type: string
   *                 minLength: 1
   *                 maxLength: 500
   *                 description: Reason for revoking the key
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
   *                 message:
   *                   type: string
   *       404:
   *         description: API key not found
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async revokeApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      // Validate request body
      const validatedData = ApiKeySchemas.revoke.parse({ ...req.body, id });

      // Get user ID from authenticated request
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Revoke API key
      await this.apiKeyService.revokeApiKey(id, validatedData.reason, userId);

      res.json({
        success: true,
        message: 'API key revoked successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api-keys/{id}/suspend:
   *   post:
   *     summary: Suspend API key
   *     description: Temporarily suspend an API key
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API key ID
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               reason:
   *                 type: string
   *                 maxLength: 500
   *                 description: Reason for suspending the key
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
   *                 message:
   *                   type: string
   *       404:
   *         description: API key not found
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async suspendApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      // Validate request body
      const validatedData = ApiKeySchemas.toggleStatus.parse({ ...req.body, id });

      // Get user ID from authenticated request
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Suspend API key
      await this.apiKeyService.toggleApiKeyStatus(id, false, validatedData.reason, userId);

      res.json({
        success: true,
        message: 'API key suspended successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api-keys/{id}/activate:
   *   post:
   *     summary: Activate API key
   *     description: Reactivate a suspended API key
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API key ID
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               reason:
   *                 type: string
   *                 maxLength: 500
   *                 description: Reason for activating the key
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
   *                 message:
   *                   type: string
   *       404:
   *         description: API key not found
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async activateApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      // Validate request body
      const validatedData = ApiKeySchemas.toggleStatus.parse({ ...req.body, id });

      // Get user ID from authenticated request
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Activate API key
      await this.apiKeyService.toggleApiKeyStatus(id, true, validatedData.reason, userId);

      res.json({
        success: true,
        message: 'API key activated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api-keys/{id}/usage:
   *   get:
   *     summary: Get API key usage analytics
   *     description: Retrieve detailed usage analytics for an API key
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API key ID
   *       - in: query
   *         name: startDate
   *         required: true
   *         schema:
   *           type: string
   *           format: date
   *         description: Start date for analytics
   *       - in: query
   *         name: endDate
   *         required: true
   *         schema:
   *           type: string
   *           format: date
   *         description: End date for analytics
   *       - in: query
   *         name: granularity
   *         schema:
   *           type: string
   *           enum: [hour, day, week, month]
   *           default: day
   *         description: Data granularity
   *       - in: query
   *         name: includeErrors
   *         schema:
   *           type: boolean
   *           default: true
   *         description: Include error breakdown
   *       - in: query
   *         name: includeGeo
   *         schema:
   *           type: boolean
   *           default: false
   *         description: Include geographic distribution
   *     responses:
   *       200:
   *         description: Usage analytics retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     keyId:
   *                       type: string
   *                     period:
   *                       type: object
   *                       properties:
   *                         startDate:
   *                           type: string
   *                           format: date-time
   *                         endDate:
   *                           type: string
   *                           format: date-time
   *                     totalRequests:
   *                       type: integer
   *                     successfulRequests:
   *                       type: integer
   *                     failedRequests:
   *                       type: integer
   *                     averageResponseTime:
   *                       type: number
   *                     totalDataTransfer:
   *                       type: number
   *                     uniqueIPs:
   *                       type: integer
   *                     topEndpoints:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           endpoint:
   *                             type: string
   *                           method:
   *                             type: string
   *                           requests:
   *                             type: integer
   *                           avgResponseTime:
   *                             type: number
   *                     errorBreakdown:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           statusCode:
   *                             type: integer
   *                           count:
   *                             type: integer
   *                           percentage:
   *                             type: number
   *       400:
   *         description: Invalid query parameters
   *       404:
   *         description: API key not found
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async getApiKeyUsage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      // Validate query parameters
      const validatedQuery = ApiKeySchemas.usage.parse({ ...req.query, id });

      // Get user ID from authenticated request
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Get usage analytics
      const analytics = await this.apiKeyService.getApiKeyUsageAnalytics(validatedQuery, userId);

      res.json({
        success: true,
        message: 'Usage analytics retrieved successfully',
        data: analytics,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api-keys/bulk/revoke:
   *   post:
   *     summary: Bulk revoke API keys
   *     description: Revoke multiple API keys at once
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - ids
   *               - reason
   *             properties:
   *               ids:
   *                 type: array
   *                 items:
   *                   type: string
   *                   format: uuid
   *                 minItems: 1
   *                 maxItems: 50
   *                 description: Array of API key IDs to revoke
   *               reason:
   *                 type: string
   *                 minLength: 1
   *                 maxLength: 500
   *                 description: Reason for revoking the keys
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
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     revoked:
   *                       type: integer
   *                       description: Number of keys successfully revoked
   *                     failed:
   *                       type: array
   *                       items:
   *                         type: string
   *                       description: IDs of keys that failed to revoke
   *       400:
   *         description: Invalid request data
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async bulkRevokeApiKeys(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate request body
      const validatedData = ApiKeySchemas.bulkRevoke.parse(req.body);

      // Get user ID from authenticated request
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Bulk revoke API keys
      const result = await this.apiKeyService.bulkRevokeApiKeys(validatedData, userId);

      res.json({
        success: true,
        message: `Bulk revocation completed: ${result.revoked} revoked, ${result.failed.length} failed`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api-keys/bulk/update:
   *   patch:
   *     summary: Bulk update API keys
   *     description: Update multiple API keys at once
   *     tags: [API Keys]
   *     security:
   *       - BearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - ids
   *               - updates
   *             properties:
   *               ids:
   *                 type: array
   *                 items:
   *                   type: string
   *                   format: uuid
   *                 minItems: 1
   *                 maxItems: 50
   *                 description: Array of API key IDs to update
   *               updates:
   *                 type: object
   *                 properties:
   *                   rateLimit:
   *                     type: integer
   *                     minimum: 1
   *                     maximum: 100000
   *                   quotaLimit:
   *                     type: integer
   *                     minimum: 1
   *                   ipWhitelist:
   *                     type: array
   *                     items:
   *                       type: string
   *                   tags:
   *                     type: array
   *                     items:
   *                       type: string
   *                   expiresAt:
   *                     type: string
   *                     format: date-time
   *                   metadata:
   *                     type: object
   *     responses:
   *       200:
   *         description: Bulk update completed
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     updated:
   *                       type: integer
   *                       description: Number of keys successfully updated
   *                     failed:
   *                       type: array
   *                       items:
   *                         type: string
   *                       description: IDs of keys that failed to update
   *       400:
   *         description: Invalid request data
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   */
  async bulkUpdateApiKeys(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate request body
      const validatedData = ApiKeySchemas.bulkUpdate.parse(req.body);

      // Get user ID from authenticated request
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Bulk update API keys
      const result = await this.apiKeyService.bulkUpdateApiKeys(validatedData, userId);

      res.json({
        success: true,
        message: `Bulk update completed: ${result.updated} updated, ${result.failed.length} failed`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/api-keys/{id}:
   *   delete:
   *     summary: Delete API key permanently
   *     description: Permanently delete an API key (cannot be undone)
   *     tags: [API Keys]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API Key ID
   *     responses:
   *       200:
   *         description: API key deleted successfully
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
   *                   example: "API key deleted successfully"
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   *       404:
   *         description: API key not found
   */
  async deleteApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      await this.apiKeyService.deleteApiKey(id, userId);

      res.json({
        success: true,
        message: 'API key deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/api-keys/{id}/rotate:
   *   post:
   *     summary: Rotate API key with scheduled automation
   *     description: Set up automatic rotation for an API key with grace period
   *     tags: [API Keys]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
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
   *             type: object
   *             properties:
   *               rotateAt:
   *                 type: string
   *                 format: date-time
   *                 description: When to rotate the key
   *               gracePeriodHours:
   *                 type: integer
   *                 minimum: 1
   *                 maximum: 168
   *                 default: 24
   *                 description: Hours to keep old key active after rotation
   *               notifyWebhook:
   *                 type: string
   *                 format: uri
   *                 description: Webhook URL to notify about rotation
   *           examples:
   *             scheduleRotation:
   *               summary: Schedule rotation for next week
   *               value:
   *                 rotateAt: "2025-08-21T10:00:00Z"
   *                 gracePeriodHours: 48
   *                 notifyWebhook: "https://api.example.com/webhooks/key-rotation"
   *     responses:
   *       200:
   *         description: API key rotation scheduled successfully
   *       400:
   *         description: Invalid request data
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Insufficient permissions
   *       404:
   *         description: API key not found
   */
  async rotateApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      const rotationData = req.body;
      const result = await this.apiKeyService.scheduleRotation(id, rotationData, userId);

      res.json({
        success: true,
        message: 'API key rotation scheduled successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/api-keys/{id}/ip-whitelist:
   *   get:
   *     summary: Get API key IP whitelist
   *     description: Retrieve the current IP whitelist for an API key
   *     tags: [API Keys]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API Key ID
   *     responses:
   *       200:
   *         description: IP whitelist retrieved successfully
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
   *                   example: "IP whitelist retrieved successfully"
   *                 data:
   *                   type: object
   *                   properties:
   *                     keyId:
   *                       type: string
   *                       example: "key_123456789"
   *                     ipWhitelist:
   *                       type: array
   *                       items:
   *                         type: string
   *                       example: ["192.168.1.0/24", "203.0.113.1", "2001:db8::/32"]
   *                     totalIps:
   *                       type: integer
   *                       example: 3
   *                     lastUpdated:
   *                       type: string
   *                       format: date-time
   */
  async getApiKeyIpWhitelist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      const whitelist = await this.apiKeyService.getIpWhitelist(id, userId);

      res.json({
        success: true,
        message: 'IP whitelist retrieved successfully',
        data: whitelist,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/api-keys/{id}/ip-whitelist:
   *   post:
   *     summary: Add IP to whitelist
   *     description: Add one or more IP addresses to the API key whitelist
   *     tags: [API Keys]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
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
   *             type: object
   *             required:
   *               - ips
   *             properties:
   *               ips:
   *                 type: array
   *                 items:
   *                   type: string
   *                 description: IP addresses or CIDR ranges to add
   *               description:
   *                 type: string
   *                 description: Optional description for this whitelist entry
   *           examples:
   *             addSingleIP:
   *               summary: Add single IP address
   *               value:
   *                 ips: ["203.0.113.1"]
   *                 description: "Office IP address"
   *             addCIDR:
   *               summary: Add CIDR range
   *               value:
   *                 ips: ["192.168.1.0/24", "10.0.0.0/8"]
   *                 description: "Internal network ranges"
   *     responses:
   *       200:
   *         description: IP addresses added to whitelist successfully
   */
  async addIpToWhitelist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      const { ips, description } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      const result = await this.apiKeyService.addIpsToWhitelist(id, ips, description, userId);

      res.json({
        success: true,
        message: `${result.added} IP(s) added to whitelist successfully`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/api-keys/{id}/ip-whitelist/{ip}:
   *   delete:
   *     summary: Remove IP from whitelist
   *     description: Remove a specific IP address from the API key whitelist
   *     tags: [API Keys]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API Key ID
   *       - in: path
   *         name: ip
   *         required: true
   *         schema:
   *           type: string
   *         description: IP address or CIDR range to remove (URL encoded)
   *     responses:
   *       200:
   *         description: IP address removed from whitelist successfully
   */
  async removeIpFromWhitelist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id, ip } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      if (!ip) {
        throw new AppError('IP address is required', 400, 'INVALID_IP_ADDRESS');
      }

      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      // Decode the IP parameter in case it was URL encoded
      const decodedIp = decodeURIComponent(ip);

      await this.apiKeyService.removeIpFromWhitelist(id, decodedIp, userId);

      res.json({
        success: true,
        message: 'IP address removed from whitelist successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/api-keys/{id}/ip-whitelist:
   *   put:
   *     summary: Update entire IP whitelist
   *     description: Replace the entire IP whitelist for an API key
   *     tags: [API Keys]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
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
   *             type: object
   *             required:
   *               - ips
   *             properties:
   *               ips:
   *                 type: array
   *                 items:
   *                   type: string
   *                 description: Complete list of IP addresses or CIDR ranges
   *               description:
   *                 type: string
   *                 description: Description for this whitelist update
   *     responses:
   *       200:
   *         description: IP whitelist updated successfully
   */
  async updateIpWhitelist(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      const { ips, description } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      const result = await this.apiKeyService.updateIpWhitelist(id, ips, description, userId);

      res.json({
        success: true,
        message: 'IP whitelist updated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/api-keys/{id}/rotation:
   *   get:
   *     summary: Get rotation schedule
   *     description: Get the current rotation schedule for an API key
   *     tags: [API Keys]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API Key ID
   *     responses:
   *       200:
   *         description: Rotation schedule retrieved successfully
   */
  async getRotationSchedule(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      const schedule = await this.apiKeyService.getRotationSchedule(id, userId);

      res.json({
        success: true,
        message: 'Rotation schedule retrieved successfully',
        data: schedule,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/api-keys/{id}/rotation:
   *   put:
   *     summary: Set rotation schedule
   *     description: Configure automatic rotation schedule for an API key
   *     tags: [API Keys]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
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
   *             type: object
   *             required:
   *               - interval
   *             properties:
   *               interval:
   *                 type: string
   *                 enum: [WEEKLY, MONTHLY, QUARTERLY, ANNUALLY]
   *                 description: Rotation interval
   *               nextRotation:
   *                 type: string
   *                 format: date-time
   *                 description: Next scheduled rotation time
   *               gracePeriodHours:
   *                 type: integer
   *                 minimum: 1
   *                 maximum: 168
   *                 default: 24
   *                 description: Hours to keep old key active after rotation
   *               notifyWebhook:
   *                 type: string
   *                 format: uri
   *                 description: Webhook URL to notify about rotations
   *               enabled:
   *                 type: boolean
   *                 default: true
   *                 description: Whether rotation schedule is enabled
   *     responses:
   *       200:
   *         description: Rotation schedule set successfully
   */
  async setRotationSchedule(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      const scheduleData = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      const result = await this.apiKeyService.setRotationSchedule(id, scheduleData, userId);

      res.json({
        success: true,
        message: 'Rotation schedule set successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * @swagger
   * /api/v1/api-keys/{id}/rotation:
   *   delete:
   *     summary: Cancel rotation schedule
   *     description: Cancel the automatic rotation schedule for an API key
   *     tags: [API Keys]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: API Key ID
   *     responses:
   *       200:
   *         description: Rotation schedule cancelled successfully
   */
  async cancelRotationSchedule(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('API key ID is required', 400, 'INVALID_API_KEY_ID');
      }

      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('User authentication required', 401, 'AUTHENTICATION_REQUIRED');
      }

      await this.apiKeyService.cancelRotationSchedule(id, userId);

      res.json({
        success: true,
        message: 'Rotation schedule cancelled successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

// Export singleton instance
export const apiKeyController = new ApiKeyController();
