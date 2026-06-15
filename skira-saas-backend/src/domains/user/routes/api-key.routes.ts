/**
 * API Key Routes
 *
 * RESTful routes for API key management
 */

import { Router } from 'express';
import { ApiKeyController } from '../controllers/api-key.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';

const router = Router();
const apiKeyController = new ApiKeyController();

// Apply authentication to all API key routes
router.use(authMiddleware);

/**
 * API Key Management Routes
 */

// Create new API key
router.post('/', apiKeyController.createApiKey.bind(apiKeyController));

// List API keys with filtering and pagination
router.get('/', apiKeyController.listApiKeys.bind(apiKeyController));

// Get specific API key details
router.get('/:id', apiKeyController.getApiKey.bind(apiKeyController));

// Update API key
router.patch('/:id', apiKeyController.updateApiKey.bind(apiKeyController));

// Delete API key (permanent removal)
router.delete('/:id', apiKeyController.deleteApiKey.bind(apiKeyController));

// Regenerate API key
router.post('/:id/regenerate', apiKeyController.regenerateApiKey.bind(apiKeyController));

// Auto-rotate API key (scheduled rotation)
router.post('/:id/rotate', apiKeyController.rotateApiKey.bind(apiKeyController));

// Revoke API key
router.post('/:id/revoke', apiKeyController.revokeApiKey.bind(apiKeyController));

// Suspend API key
router.post('/:id/suspend', apiKeyController.suspendApiKey.bind(apiKeyController));

// Activate API key
router.post('/:id/activate', apiKeyController.activateApiKey.bind(apiKeyController));

// Get API key usage analytics
router.get('/:id/usage', apiKeyController.getApiKeyUsage.bind(apiKeyController));

/**
 * IP Whitelist Management
 */

// Get IP whitelist for a key
router.get('/:id/ip-whitelist', apiKeyController.getApiKeyIpWhitelist.bind(apiKeyController));

// Add IP to whitelist
router.post('/:id/ip-whitelist', apiKeyController.addIpToWhitelist.bind(apiKeyController));

// Remove IP from whitelist
router.delete(
  '/:id/ip-whitelist/:ip',
  apiKeyController.removeIpFromWhitelist.bind(apiKeyController),
);

// Update entire IP whitelist
router.put('/:id/ip-whitelist', apiKeyController.updateIpWhitelist.bind(apiKeyController));

/**
 * Key Rotation Management
 */

// Get rotation schedule
router.get('/:id/rotation', apiKeyController.getRotationSchedule.bind(apiKeyController));

// Set rotation schedule
router.put('/:id/rotation', apiKeyController.setRotationSchedule.bind(apiKeyController));

// Cancel rotation schedule
router.delete('/:id/rotation', apiKeyController.cancelRotationSchedule.bind(apiKeyController));

/**
 * Bulk Operations
 */

// Bulk revoke API keys
router.post('/bulk/revoke', apiKeyController.bulkRevokeApiKeys.bind(apiKeyController));

// Bulk update API keys
router.patch('/bulk/update', apiKeyController.bulkUpdateApiKeys.bind(apiKeyController));

export { router as apiKeyRoutes };
