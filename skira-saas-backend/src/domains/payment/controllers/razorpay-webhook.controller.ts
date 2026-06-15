import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { razorpayService } from '../services/razorpay.service';
import { Config } from '../../../config';
import { externalLogger } from '../../../lib/logger';

const prisma = new PrismaClient({
  log: ['error'], // Only log errors, disable query logging
});

/**
 * Razorpay Webhook Controller
 * Handles Razorpay webhook events specifically for subscriptions
 */
export class RazorpayWebhookController {
  /**
   * Handle Razorpay webhooks
   * POST /api/webhooks/razorpay
   */
  async handleRazorpayWebhook(req: Request, res: Response) {
    try {
      const signature = req.headers['x-razorpay-signature'] as string;
      const body = JSON.stringify(req.body);

      // Verify webhook signature
      if (!signature) {
        externalLogger.error('Missing Razorpay signature', { event: 'debug_error' });
        return res.status(400).json({
          success: false,
          message: 'Missing signature',
        });
      }

      // Verify the webhook signature
      const isValidSignature = razorpayService.verifyWebhookSignature(
        body,
        signature,
        Config.RAZORPAY_WEBHOOK_SECRET,
      );

      if (!isValidSignature) {
        externalLogger.error('Invalid Razorpay webhook signature', { event: 'debug_error' });
        return res.status(400).json({
          success: false,
          message: 'Invalid signature',
        });
      }

      const event = req.body;
      externalLogger.info('Received Razorpay webhook', {
        subscriptionId: event.payload?.subscription?.entity?.id,
        event: 'debug_log',
        metadata: {
          eventType: event.event,
        },
      });

      // Handle different event types
      switch (event.event) {
        case 'subscription.activated':
          await this.handleSubscriptionActivated(event.payload.subscription.entity);
          break;

        case 'subscription.charged':
          await this.handleSubscriptionCharged(
            event.payload.subscription.entity,
            event.payload.payment?.entity,
          );
          break;

        case 'subscription.halted':
          await this.handleSubscriptionHalted(event.payload.subscription.entity);
          break;

        case 'subscription.cancelled':
          await this.handleSubscriptionCancelled(event.payload.subscription.entity);
          break;

        case 'subscription.completed':
          await this.handleSubscriptionCompleted(event.payload.subscription.entity);
          break;

        case 'subscription.updated':
          await this.handleSubscriptionUpdated(event.payload.subscription.entity);
          break;

        default:
          externalLogger.info('Unhandled webhook event:', {
            data: event.event,
            event: 'debug_log',
          });
      }

      return res.status(200).json({
        success: true,
        message: 'Webhook processed successfully',
      });
    } catch (error) {
      externalLogger.error('Error processing Razorpay webhook:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Webhook processing failed',
      });
    }
  }

  /**
   * Handle subscription activated event
   */
  private async handleSubscriptionActivated(subscriptionData: any) {
    try {
      externalLogger.info('Processing subscription.activated:', {
        data: subscriptionData.id,
        event: 'debug_log',
      });

      const existingSubscription = await prisma.subscription.findFirst({
        where: {
          razorpaySubscriptionId: subscriptionData.id,
        },
      });

      if (!existingSubscription) {
        externalLogger.error('Subscription not found in database:', { event: 'debug_error' });
        return;
      }

      // Calculate period end date
      const currentPeriodEnd = new Date(subscriptionData.current_end * 1000);
      const trialEnd = subscriptionData.trial_end
        ? new Date(subscriptionData.trial_end * 1000)
        : null;

      // Determine status based on trial
      const status =
        subscriptionData.trial_end && subscriptionData.trial_end > Date.now() / 1000
          ? 'TRIALING'
          : 'ACTIVE';

      await prisma.subscription.update({
        where: { id: existingSubscription.id },
        data: {
          status,
          currentPeriodEnd,
          trialEnd,
          metadata: {
            ...(existingSubscription.metadata as object),
            lastWebhookEvent: {
              type: 'subscription.activated',
              timestamp: new Date().toISOString(),
              data: subscriptionData,
            },
          },
        },
      });

      externalLogger.info('Subscription activated successfully:', {
        data: existingSubscription.id,
        event: 'debug_log',
      });
    } catch (error) {
      externalLogger.error('Error handling subscription.activated:', { event: 'debug_error' });
      throw error;
    }
  }

  /**
   * Handle subscription charged event
   */
  private async handleSubscriptionCharged(subscriptionData: any, paymentData?: any) {
    try {
      externalLogger.info('Processing subscription.charged:', {
        data: subscriptionData.id,
        event: 'debug_log',
      });

      const existingSubscription = await prisma.subscription.findFirst({
        where: {
          razorpaySubscriptionId: subscriptionData.id,
        },
      });

      if (!existingSubscription) {
        externalLogger.error('Subscription not found in database:', { event: 'debug_error' });
        return;
      }

      // Update the subscription with new period end
      const currentPeriodEnd = new Date(subscriptionData.current_end * 1000);

      await prisma.subscription.update({
        where: { id: existingSubscription.id },
        data: {
          status: 'ACTIVE',
          currentPeriodEnd,
          metadata: {
            ...(existingSubscription.metadata as object),
            lastWebhookEvent: {
              type: 'subscription.charged',
              timestamp: new Date().toISOString(),
              subscriptionData,
              paymentData,
            },
          },
        },
      });

      externalLogger.info('Subscription charged successfully:', {
        data: existingSubscription.id,
        event: 'debug_log',
      });
    } catch (error) {
      externalLogger.error('Error handling subscription.charged:', { event: 'debug_error' });
      throw error;
    }
  }

  /**
   * Handle subscription halted event
   */
  private async handleSubscriptionHalted(subscriptionData: any) {
    try {
      externalLogger.info('Processing subscription.halted:', {
        data: subscriptionData.id,
        event: 'debug_log',
      });

      const existingSubscription = await prisma.subscription.findFirst({
        where: {
          razorpaySubscriptionId: subscriptionData.id,
        },
      });

      if (!existingSubscription) {
        externalLogger.error('Subscription not found in database:', { event: 'debug_error' });
        return;
      }

      await prisma.subscription.update({
        where: { id: existingSubscription.id },
        data: {
          status: 'HALTED',
          metadata: {
            ...(existingSubscription.metadata as object),
            lastWebhookEvent: {
              type: 'subscription.halted',
              timestamp: new Date().toISOString(),
              data: subscriptionData,
            },
          },
        },
      });

      externalLogger.info('Subscription halted successfully:', {
        data: existingSubscription.id,
        event: 'debug_log',
      });
    } catch (error) {
      externalLogger.error('Error handling subscription.halted:', { event: 'debug_error' });
      throw error;
    }
  }

  /**
   * Handle subscription cancelled event
   */
  private async handleSubscriptionCancelled(subscriptionData: any) {
    try {
      externalLogger.info('Processing subscription.cancelled:', {
        data: subscriptionData.id,
        event: 'debug_log',
      });

      const existingSubscription = await prisma.subscription.findFirst({
        where: {
          razorpaySubscriptionId: subscriptionData.id,
        },
      });

      if (!existingSubscription) {
        externalLogger.error('Subscription not found in database:', { event: 'debug_error' });
        return;
      }

      await prisma.subscription.update({
        where: { id: existingSubscription.id },
        data: {
          status: 'CANCELED',
          canceledAt: new Date(),
          metadata: {
            ...(existingSubscription.metadata as object),
            lastWebhookEvent: {
              type: 'subscription.cancelled',
              timestamp: new Date().toISOString(),
              data: subscriptionData,
            },
          },
        },
      });

      externalLogger.info('Subscription cancelled successfully:', {
        data: existingSubscription.id,
        event: 'debug_log',
      });
    } catch (error) {
      externalLogger.error('Error handling subscription.cancelled:', { event: 'debug_error' });
      throw error;
    }
  }

  /**
   * Handle subscription completed event
   */
  private async handleSubscriptionCompleted(subscriptionData: any) {
    try {
      externalLogger.info('Processing subscription.completed:', {
        data: subscriptionData.id,
        event: 'debug_log',
      });

      const existingSubscription = await prisma.subscription.findFirst({
        where: {
          razorpaySubscriptionId: subscriptionData.id,
        },
      });

      if (!existingSubscription) {
        externalLogger.error('Subscription not found in database:', { event: 'debug_error' });
        return;
      }

      await prisma.subscription.update({
        where: { id: existingSubscription.id },
        data: {
          status: 'INACTIVE',
          metadata: {
            ...(existingSubscription.metadata as object),
            lastWebhookEvent: {
              type: 'subscription.completed',
              timestamp: new Date().toISOString(),
              data: subscriptionData,
            },
          },
        },
      });

      externalLogger.info('Subscription completed successfully:', {
        data: existingSubscription.id,
        event: 'debug_log',
      });
    } catch (error) {
      externalLogger.error('Error handling subscription.completed:', { event: 'debug_error' });
      throw error;
    }
  }

  /**
   * Handle subscription updated event
   */
  private async handleSubscriptionUpdated(subscriptionData: any) {
    try {
      externalLogger.info('Processing subscription.updated:', {
        data: subscriptionData.id,
        event: 'debug_log',
      });

      const existingSubscription = await prisma.subscription.findFirst({
        where: {
          razorpaySubscriptionId: subscriptionData.id,
        },
      });

      if (!existingSubscription) {
        externalLogger.error('Subscription not found in database:', { event: 'debug_error' });
        return;
      }

      // Update subscription data
      const currentPeriodEnd = new Date(subscriptionData.current_end * 1000);

      await prisma.subscription.update({
        where: { id: existingSubscription.id },
        data: {
          currentPeriodEnd,
          metadata: {
            ...(existingSubscription.metadata as object),
            lastWebhookEvent: {
              type: 'subscription.updated',
              timestamp: new Date().toISOString(),
              data: subscriptionData,
            },
          },
        },
      });

      externalLogger.info('Subscription updated successfully:', {
        data: existingSubscription.id,
        event: 'debug_log',
      });
    } catch (error) {
      externalLogger.error('Error handling subscription.updated:', { event: 'debug_error' });
      throw error;
    }
  }

  /**
   * Alias for handleRazorpayWebhook for route compatibility
   */
  handleWebhook = this.handleRazorpayWebhook;
}

export const razorpayWebhookController = new RazorpayWebhookController();
