import { Request, Response } from 'express';
import { apiKeyService } from '../../services/api-key.service';
import { AppError } from '../../../../shared/utils/errors';

/**
 * API Key Usage Controller
 * Handles API key usage tracking and analytics
 */
export class ApiKeyUsageController {
  /**
   * Get API key usage statistics
   */
  async getApiKeyUsage(req: Request, res: Response): Promise<void> {
    try {
      const { apiKeyId } = req.params;
      const { startDate, endDate, granularity } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!apiKeyId) {
        throw new AppError('API Key ID is required', 400);
      }

      const usage = await apiKeyService.getApiKeyUsage(
        apiKeyId,
        userId,
        startDate as string,
        endDate as string,
        granularity as string,
      );

      res.json({
        success: true,
        data: usage,
        message: 'API key usage retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve API key usage',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get API key usage by endpoint
   */
  async getApiKeyUsageByEndpoint(req: Request, res: Response): Promise<void> {
    try {
      const { apiKeyId } = req.params;
      const { startDate, endDate } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!apiKeyId) {
        throw new AppError('API Key ID is required', 400);
      }

      const usage = await apiKeyService.getApiKeyUsageByEndpoint(
        apiKeyId,
        userId,
        startDate as string,
        endDate as string,
      );

      res.json({
        success: true,
        data: usage,
        message: 'API key usage by endpoint retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve API key usage by endpoint',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get API key usage by status code
   */
  async getApiKeyUsageByStatus(req: Request, res: Response): Promise<void> {
    try {
      const { apiKeyId } = req.params;
      const { startDate, endDate } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!apiKeyId) {
        throw new AppError('API Key ID is required', 400);
      }

      const usage = await apiKeyService.getApiKeyUsageByStatus(
        apiKeyId,
        userId,
        startDate as string,
        endDate as string,
      );

      res.json({
        success: true,
        data: usage,
        message: 'API key usage by status retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve API key usage by status',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get API key usage by IP address
   */
  async getApiKeyUsageByIp(req: Request, res: Response): Promise<void> {
    try {
      const { apiKeyId } = req.params;
      const { startDate, endDate } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!apiKeyId) {
        throw new AppError('API Key ID is required', 400);
      }

      const usage = await apiKeyService.getApiKeyUsageByIp(
        apiKeyId,
        userId,
        startDate as string,
        endDate as string,
      );

      res.json({
        success: true,
        data: usage,
        message: 'API key usage by IP retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve API key usage by IP',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get API key usage history
   */
  async getApiKeyUsageHistory(req: Request, res: Response): Promise<void> {
    try {
      const { apiKeyId } = req.params;
      const { limit, startDate, endDate } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!apiKeyId) {
        throw new AppError('API Key ID is required', 400);
      }

      const history = await apiKeyService.getApiKeyUsageHistory(
        apiKeyId,
        userId,
        startDate as string,
        endDate as string,
        parseInt(limit as string) || 50,
      );

      res.json({
        success: true,
        data: history,
        message: 'API key usage history retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve API key usage history',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get API key rate limit status
   */
  async getApiKeyRateLimitStatus(req: Request, res: Response): Promise<void> {
    try {
      const { apiKeyId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!apiKeyId) {
        throw new AppError('API Key ID is required', 400);
      }

      const rateLimitStatus = await apiKeyService.getApiKeyRateLimitStatus(apiKeyId, userId);

      res.json({
        success: true,
        data: rateLimitStatus,
        message: 'API key rate limit status retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve API key rate limit status',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get API key usage alerts
   */
  async getApiKeyUsageAlerts(req: Request, res: Response): Promise<void> {
    try {
      const { apiKeyId } = req.params;
      // const { page, limit } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!apiKeyId) {
        throw new AppError('API Key ID is required', 400);
      }

      const alerts = await apiKeyService.getApiKeyUsageAlerts(apiKeyId, userId);

      res.json({
        success: true,
        data: alerts,
        message: 'API key usage alerts retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve API key usage alerts',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Export API key usage data
   */
  async exportApiKeyUsage(req: Request, res: Response): Promise<void> {
    try {
      const { apiKeyId } = req.params;
      const { format, startDate, endDate } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!apiKeyId) {
        throw new AppError('API Key ID is required', 400);
      }

      const exportData = await apiKeyService.exportApiKeyUsage(
        apiKeyId,
        userId,
        startDate as string,
        endDate as string,
        (format as string) || 'csv',
      );

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="api-key-usage-${apiKeyId}.csv"`);
      res.send(exportData);
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to export API key usage data',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }

  /**
   * Get API key usage summary
   */
  async getApiKeyUsageSummary(req: Request, res: Response): Promise<void> {
    try {
      const { apiKeyId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      if (!apiKeyId) {
        throw new AppError('API Key ID is required', 400);
      }

      const summary = await apiKeyService.getApiKeyUsageSummary(apiKeyId, userId);

      res.json({
        success: true,
        data: summary,
        message: 'API key usage summary retrieved successfully',
      });
    } catch (error) {
      throw new AppError(
        error instanceof Error ? error.message : 'Failed to retrieve API key usage summary',
        error instanceof AppError ? error.statusCode : 500,
      );
    }
  }
}

export const apiKeyUsageController = new ApiKeyUsageController();
