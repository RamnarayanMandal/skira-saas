import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import { logger } from '../../../lib/logger';

const prisma = new PrismaClient({
  log: ['error'], // Only log errors, disable query logging
});

// Response interfaces
interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  metadata?: any;
}

const successResponse = <T>(message: string, data?: T, metadata?: any): ApiResponse<T> => ({
  success: true,
  message,
  data,
  ...(metadata && { metadata }),
});

const errorResponse = (message: string, error?: string): ApiResponse => ({
  success: false,
  message,
  ...(error && { error }),
});

// Extended Request interface for organization context
interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email?: string;
    mobile?: string;
    mobileNumber?: string;
    organizationId?: string;
  };
}

export class WebhookController {
  /**
   * Get all webhooks for organization
   * GET /webhooks
   */
  async getWebhooks(req: AuthenticatedRequest, res: Response) {
    try {
      // For now, get organizationId from user membership
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
        include: { organization: true },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const organizationId = userMembership.organizationId;

      const webhooks = await prisma.webhook.findMany({
        where: { organizationId },
        include: {
          deliveries: {
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
          _count: {
            select: {
              deliveries: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      // Calculate success/failure counts
      const formattedWebhooks = await Promise.all(
        webhooks.map(async webhook => {
          const successfulCount = await prisma.webhookDelivery.count({
            where: {
              webhookId: webhook.id,
              success: true,
            },
          });

          const totalCount = await prisma.webhookDelivery.count({
            where: { webhookId: webhook.id },
          });

          const failedDeliveries = totalCount - successfulCount;

          return {
            id: webhook.id,
            name: webhook.name,
            url: webhook.url,
            events: webhook.events,
            status: webhook.isActive ? 'ACTIVE' : 'INACTIVE',
            secret: webhook.secret,
            deliveryAttempts: {
              total: totalCount,
              successful: successfulCount,
              failed: failedDeliveries,
            },
            lastDelivery: webhook.deliveries[0]
              ? {
                timestamp: webhook.deliveries[0].createdAt,
                status: webhook.deliveries[0].success ? 'SUCCESS' : 'FAILED',
                responseCode: webhook.deliveries[0].responseStatus,
              }
              : null,
            createdAt: webhook.createdAt,
          };
        }),
      );

      res.status(200).json(successResponse('Webhooks retrieved successfully', formattedWebhooks));
    } catch (error) {
      logger.error('Error fetching webhooks:', error);
      res.status(500).json(errorResponse('Failed to fetch webhooks'));
    }
  }

  /**
   * Create new webhook
   * POST /webhooks
   */
  async createWebhook(req: AuthenticatedRequest, res: Response) {
    try {
      const { name, url, events, secret } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
        include: { organization: true },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      // Validate required fields
      if (!name || !url || !events || !Array.isArray(events)) {
        res.status(400).json(errorResponse('Name, URL, and events are required'));
        return;
      }

      // Generate secret if not provided
      const webhookSecret = secret || `whsec_${crypto.randomBytes(16).toString('hex')}`;

      const webhook = await prisma.webhook.create({
        data: {
          organizationId: userMembership.organizationId,
          name,
          url,
          events,
          secret: webhookSecret,
          isActive: true,
        },
      });

      res.status(201).json(
        successResponse('Webhook created successfully', {
          id: webhook.id,
          name: webhook.name,
          url: webhook.url,
          events: webhook.events,
          status: webhook.isActive ? 'ACTIVE' : 'INACTIVE',
          secret: webhook.secret,
          createdAt: webhook.createdAt,
        }),
      );
    } catch (error) {
      logger.error('Error creating webhook:', error);
      res.status(500).json(errorResponse('Failed to create webhook'));
    }
  }

  /**
   * Update webhook
   * PUT /webhooks/:webhookId
   */
  async updateWebhook(req: AuthenticatedRequest, res: Response) {
    try {
      const { webhookId } = req.params;
      const { name, url, events, status } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      if (!webhookId) {
        res.status(400).json(errorResponse('Webhook ID is required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const webhook = await prisma.webhook.findFirst({
        where: {
          id: webhookId,
          organizationId: userMembership.organizationId,
        },
      });

      if (!webhook) {
        res.status(404).json(errorResponse('Webhook not found'));
        return;
      }

      let isActive = webhook.isActive;
      if (status === 'ACTIVE') {
        isActive = true;
      } else if (status === 'INACTIVE') {
        isActive = false;
      }

      const updatedWebhook = await prisma.webhook.update({
        where: { id: webhookId },
        data: {
          ...(name && { name }),
          ...(url && { url }),
          ...(events && { events }),
          ...(status && { isActive }),
          updatedAt: new Date(),
        },
      });

      res.status(200).json(
        successResponse('Webhook updated successfully', {
          id: updatedWebhook.id,
          name: updatedWebhook.name,
          url: updatedWebhook.url,
          events: updatedWebhook.events,
          status: updatedWebhook.isActive ? 'ACTIVE' : 'INACTIVE',
          updatedAt: updatedWebhook.updatedAt,
        }),
      );
    } catch (error) {
      logger.error('Error updating webhook:', error);
      res.status(500).json(errorResponse('Failed to update webhook'));
    }
  }

  /**
   * Delete webhook
   * DELETE /webhooks/:webhookId
   */
  async deleteWebhook(req: AuthenticatedRequest, res: Response) {
    try {
      const { webhookId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      if (!webhookId) {
        res.status(400).json(errorResponse('Webhook ID is required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const webhook = await prisma.webhook.findFirst({
        where: {
          id: webhookId,
          organizationId: userMembership.organizationId,
        },
      });

      if (!webhook) {
        res.status(404).json(errorResponse('Webhook not found'));
        return;
      }

      await prisma.webhook.delete({
        where: { id: webhookId },
      });

      res.status(200).json(
        successResponse('Webhook deleted successfully', {
          message: 'Webhook deleted successfully',
        }),
      );
    } catch (error) {
      logger.error('Error deleting webhook:', error);
      res.status(500).json(errorResponse('Failed to delete webhook'));
    }
  }

  /**
   * Test webhook
   * POST /webhooks/:webhookId/test
   */
  async testWebhook(req: AuthenticatedRequest, res: Response) {
    try {
      const { webhookId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      if (!webhookId) {
        res.status(400).json(errorResponse('Webhook ID is required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const webhook = await prisma.webhook.findFirst({
        where: {
          id: webhookId,
          organizationId: userMembership.organizationId,
        },
      });

      if (!webhook) {
        res.status(404).json(errorResponse('Webhook not found'));
        return;
      }

      const testEvent = {
        id: `test_${Date.now()}`,
        type: 'webhook.test',
        timestamp: new Date().toISOString(),
        data: {
          message: 'This is a test webhook event',
          webhook_id: webhookId,
        },
      };

      // Simulate webhook delivery
      let deliveryStatus = true;
      let responseCode = 200;
      const responseTime = 150;

      try {
        // In a real implementation, you would make an HTTP request to webhook.url
        // For now, we'll simulate the response
        await new Promise(resolve => setTimeout(resolve, responseTime));
      } catch {
        deliveryStatus = false;
        responseCode = 500;
      }

      // Record the test delivery
      await prisma.webhookDelivery.create({
        data: {
          webhookId: webhook.id,
          event: 'webhook.test',
          payload: testEvent,
          success: deliveryStatus,
          responseStatus: responseCode,
          responseTime,
          attempt: 1,
          deliveredAt: deliveryStatus ? new Date() : null,
        },
      });

      res.status(200).json(
        successResponse('Webhook test completed', {
          testEvent,
          delivery: {
            status: deliveryStatus ? 'SUCCESS' : 'FAILED',
            responseCode,
            responseTime,
          },
        }),
      );
    } catch (error) {
      logger.error('Error testing webhook:', error);
      res.status(500).json(errorResponse('Failed to test webhook'));
    }
  }

  /**
   * Get webhook deliveries
   * GET /webhooks/:webhookId/deliveries
   */
  async getWebhookDeliveries(req: AuthenticatedRequest, res: Response) {
    try {
      const { webhookId } = req.params;
      const { limit = 50, offset = 0 } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json(errorResponse('Authentication required'));
        return;
      }

      if (!webhookId) {
        res.status(400).json(errorResponse('Webhook ID is required'));
        return;
      }

      // Get user's organization
      const userMembership = await prisma.organizationMember.findFirst({
        where: { userId },
      });

      if (!userMembership) {
        res.status(403).json(errorResponse('Organization not found'));
        return;
      }

      const webhook = await prisma.webhook.findFirst({
        where: {
          id: webhookId,
          organizationId: userMembership.organizationId,
        },
      });

      if (!webhook) {
        res.status(404).json(errorResponse('Webhook not found'));
        return;
      }

      const deliveries = await prisma.webhookDelivery.findMany({
        where: { webhookId },
        take: Number(limit),
        skip: Number(offset),
        orderBy: { createdAt: 'desc' },
      });

      const total = await prisma.webhookDelivery.count({
        where: { webhookId },
      });

      res.status(200).json(
        successResponse('Webhook deliveries retrieved successfully', deliveries, {
          total,
          limit: Number(limit),
          offset: Number(offset),
        }),
      );
    } catch (error) {
      logger.error('Error fetching webhook deliveries:', error);
      res.status(500).json(errorResponse('Failed to fetch webhook deliveries'));
    }
  }
}

export const webhookController = new WebhookController();
