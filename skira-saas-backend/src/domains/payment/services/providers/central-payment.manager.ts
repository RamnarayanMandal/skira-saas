import { PrismaClient } from '@prisma/client';
import {
  ICentralPaymentManager,
  IPaymentProvider,
  CreateSubscriptionData,
  UpdateSubscriptionData,
  CancelSubscriptionOptions,
  PaymentWebhookEvent,
  PaymentProviderError,
  PaymentEventHandler,
} from '../../types/payment.types';
import { paymentProviderFactory } from './payment-provider.factory';
import { EventEmitter } from 'events';
import { externalLogger } from '../../../../lib/logger';

const prisma = new PrismaClient({
  log: ['error'], // Only log errors, disable query logging
});

/**
 * Central Payment Manager
 * Orchestrates payment operations across multiple providers
 */
export class CentralPaymentManager extends EventEmitter implements ICentralPaymentManager {
  private static instance: CentralPaymentManager;
  private providers: Map<string, IPaymentProvider> = new Map();
  private eventHandlers: Map<string, PaymentEventHandler[]> = new Map();

  private constructor() {
    super();
    this.setupDefaultEventHandlers();
  }

  public static getInstance(): CentralPaymentManager {
    if (!CentralPaymentManager.instance) {
      CentralPaymentManager.instance = new CentralPaymentManager();
    }
    return CentralPaymentManager.instance;
  }

  /**
   * Register a payment provider
   */
  public registerProvider(providerId: string, provider: IPaymentProvider): void {
    this.providers.set(providerId, provider);
  }

  /**
   * Get provider for specific organization and provider ID
   */
  public async getProvider(organizationId: string, providerId?: string): Promise<IPaymentProvider> {
    try {
      // If specific provider requested, validate it's configured for organization
      if (providerId) {
        const config = await prisma.organizationPaymentConfig.findUnique({
          where: {
            organizationId_providerId: {
              organizationId,
              providerId,
            },
          },
          include: {
            provider: true,
          },
        });

        if (!config || !config.isActive) {
          throw new PaymentProviderError(
            `Provider ${providerId} not configured for organization ${organizationId}`,
            providerId,
          );
        }

        return this.createProviderInstance(config.provider.name, config);
      }

      // Get primary provider for organization
      return this.getProviderForOrganization(organizationId);
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to get provider: ${error.message}`,
        providerId || 'unknown',
        error.code,
        error,
      );
    }
  }

  /**
   * Get primary provider for organization
   */
  public async getProviderForOrganization(organizationId: string): Promise<IPaymentProvider> {
    try {
      let config = await prisma.organizationPaymentConfig.findFirst({
        where: {
          organizationId,
          isPrimary: true,
          isActive: true,
        },
        include: {
          provider: true,
        },
      });

      if (!config) {
        // Fallback to any active provider
        const fallbackConfig = await prisma.organizationPaymentConfig.findFirst({
          where: {
            organizationId,
            isActive: true,
          },
          include: {
            provider: true,
          },
        });

        if (!fallbackConfig) {
          throw new PaymentProviderError(
            `No active payment provider configured for organization ${organizationId}`,
            'none',
          );
        }

        config = fallbackConfig;
      }

      return this.createProviderInstance(config.provider.name, config);
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to get provider for organization: ${error.message}`,
        'unknown',
        error.code,
        error,
      );
    }
  }

  /**
   * Set organization payment provider configuration
   */
  public async setOrganizationProvider(
    organizationId: string,
    providerIdOrName: string,
    config: any,
  ): Promise<void> {
    try {
      // Validate provider exists - check by ID first, then by name
      let provider = await prisma.paymentProvider.findUnique({
        where: { id: providerIdOrName },
      });

      if (!provider) {
        provider = await prisma.paymentProvider.findUnique({
          where: { name: providerIdOrName },
        });
      }

      if (!provider) {
        throw new PaymentProviderError(
          `Payment provider ${providerIdOrName} not found`,
          providerIdOrName,
        );
      }

      // If setting as primary, unset other primary providers
      if (config.isPrimary) {
        await prisma.organizationPaymentConfig.updateMany({
          where: {
            organizationId,
            isPrimary: true,
          },
          data: {
            isPrimary: false,
          },
        });
      }

      // Upsert organization payment configuration
      await prisma.organizationPaymentConfig.upsert({
        where: {
          organizationId_providerId: {
            organizationId,
            providerId: provider.id,
          },
        },
        update: {
          ...config,
          updatedAt: new Date(),
        },
        create: {
          organizationId,
          providerId: provider.id,
          ...config,
        },
      });
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to set organization provider: ${error.message}`,
        providerIdOrName,
        error.code,
        error,
      );
    }
  }

  /**
   * Get all providers for organization
   */
  public async getOrganizationProviders(organizationId: string): Promise<any[]> {
    try {
      const configs = await prisma.organizationPaymentConfig.findMany({
        where: { organizationId },
        include: { provider: true },
      });

      return configs.map(config => ({
        providerId: config.provider.name,
        providerName: config.provider.displayName,
        displayName: config.provider.displayName,
        supportedCurrencies: config.provider.supportedCurrencies || [],
        supportedRegions: config.provider.supportedRegions || [],
        isPrimary: config.isPrimary,
        isActive: config.isActive,
        configuration: config.configuration,
        createdAt: config.createdAt,
        updatedAt: config.updatedAt,
      }));
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to get organization providers: ${error.message}`,
        'unknown',
        error.code,
        error,
      );
    }
  }

  /**
   * Create subscription using organization's provider
   */
  public async createSubscription(
    organizationId: string,
    data: CreateSubscriptionData,
  ): Promise<any> {
    try {
      const provider = await this.getProviderForOrganization(organizationId);

      // Create subscription with provider
      const subscription = await provider.createSubscription(data);

      // Store subscription in database
      const dbSubscription = await prisma.paymentSubscription.create({
        data: {
          customerId: data.customerId,
          planId: data.planId,
          providerId: provider.providerId,
          providerSubscriptionId: subscription.id,
          status: subscription.status as any,
          currentPeriodStart: subscription.currentPeriodStart || null,
          currentPeriodEnd: subscription.currentPeriodEnd || null,
          trialStart: subscription.trialStart || null,
          trialEnd: subscription.trialEnd || null,
          metadata: subscription.metadata || {},
        },
        include: {
          customer: true,
          plan: true,
          provider: true,
        },
      });

      // Publish event
      await this.publishPaymentEvent({
        id: subscription.id,
        type: 'SUBSCRIPTION_CREATED',
        data: { subscription: dbSubscription },
        timestamp: new Date(),
        providerId: provider.providerId,
      });

      return dbSubscription;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to create subscription: ${error.message}`,
        'unknown',
        error.code,
        error,
      );
    }
  }

  /**
   * Update subscription
   */
  public async updateSubscription(
    subscriptionId: string,
    data: UpdateSubscriptionData,
  ): Promise<any> {
    try {
      // Get subscription from database
      const dbSubscription = await prisma.paymentSubscription.findUnique({
        where: { id: subscriptionId },
        include: { provider: true, customer: { include: { organization: true } } },
      });

      if (!dbSubscription) {
        throw new PaymentProviderError(`Subscription ${subscriptionId} not found`, 'unknown');
      }

      // Get provider
      const provider = await this.getProvider(
        dbSubscription.customer.organizationId!,
        dbSubscription.provider.name,
      );

      // Update subscription with provider
      const subscription = await provider.updateSubscription(
        dbSubscription.providerSubscriptionId,
        data,
      );

      // Update subscription in database
      const updatedSubscription = await prisma.paymentSubscription.update({
        where: { id: subscriptionId },
        data: {
          status: subscription.status as any,
          currentPeriodStart: subscription.currentPeriodStart || null,
          currentPeriodEnd: subscription.currentPeriodEnd || null,
          trialStart: subscription.trialStart || null,
          trialEnd: subscription.trialEnd || null,
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
          metadata: subscription.metadata || {},
        },
        include: {
          customer: true,
          plan: true,
          provider: true,
        },
      });

      // Publish event
      await this.publishPaymentEvent({
        id: subscription.id,
        type: 'SUBSCRIPTION_UPDATED',
        data: { subscription: updatedSubscription },
        timestamp: new Date(),
        providerId: provider.providerId,
      });

      return updatedSubscription;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to update subscription: ${error.message}`,
        'unknown',
        error.code,
        error,
      );
    }
  }

  /**
   * Cancel subscription
   */
  public async cancelSubscription(
    subscriptionId: string,
    options?: CancelSubscriptionOptions,
  ): Promise<any> {
    try {
      // Get subscription from database
      const dbSubscription = await prisma.paymentSubscription.findUnique({
        where: { id: subscriptionId },
        include: { provider: true, customer: { include: { organization: true } } },
      });

      if (!dbSubscription) {
        throw new PaymentProviderError(
          `Payment subscription ${subscriptionId} not found in payment system`, 
          'unknown',
          'SUBSCRIPTION_NOT_FOUND'
        );
      }

      // Validate required data
      if (!dbSubscription.customer.organizationId) {
        throw new PaymentProviderError(
          `Subscription ${subscriptionId} has no associated organization`, 
          'unknown',
          'MISSING_ORGANIZATION'
        );
      }

      if (!dbSubscription.providerSubscriptionId) {
        throw new PaymentProviderError(
          `Subscription ${subscriptionId} has no provider subscription ID`, 
          'unknown',
          'MISSING_PROVIDER_ID'
        );
      }

      // Get provider
      const provider = await this.getProvider(
        dbSubscription.customer.organizationId,
        dbSubscription.provider.name,
      );

      // Cancel subscription with provider
      const subscription = await provider.cancelSubscription(
        dbSubscription.providerSubscriptionId,
        options,
      );

      // Update subscription in database
      const updatedSubscription = await prisma.paymentSubscription.update({
        where: { id: subscriptionId },
        data: {
          status: subscription.status as any,
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
          canceledAt: subscription.cancelAtPeriodEnd ? null : new Date(),
          metadata: {
            ...(dbSubscription.metadata as object),
            cancelReason: options?.reason,
            canceledAt: new Date().toISOString(),
          },
        },
        include: {
          customer: true,
          plan: true,
          provider: true,
        },
      });

      // Publish event
      await this.publishPaymentEvent({
        id: subscription.id,
        type: 'SUBSCRIPTION_CANCELED',
        data: { subscription: updatedSubscription, reason: options?.reason },
        timestamp: new Date(),
        providerId: provider.providerId,
      });

      return updatedSubscription;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to cancel subscription: ${error.message}`,
        'unknown',
        error.code,
        error,
      );
    }
  }

  /**
   * Process webhook event
   */
  public async processWebhookEvent(providerId: string, event: any): Promise<void> {
    try {
      // Get provider instance to parse event
      const providerConfig = await prisma.paymentProvider.findUnique({
        where: { name: providerId },
      });

      if (!providerConfig) {
        throw new PaymentProviderError(`Provider ${providerId} not found`, providerId);
      }

      const provider = paymentProviderFactory.createProvider(providerId, {
        providerId,
        apiKey: '', // Not needed for webhook parsing
        apiSecret: '',
        environment: 'production',
        supportedCurrencies: [],
        supportedRegions: [],
      });

      // Parse webhook event
      const parsedEvent = provider.parseWebhookEvent(event);

      // Store event in database
      await prisma.paymentEvent.create({
        data: {
          providerId: providerConfig.id,
          eventType: parsedEvent.type,
          eventData: parsedEvent.data,
          webhookId: parsedEvent.id,
          createdAt: parsedEvent.timestamp,
        },
      });

      // Publish event for processing
      await this.publishPaymentEvent(parsedEvent);
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to process webhook event: ${error.message}`,
        providerId,
        error.code,
        error,
      );
    }
  }

  /**
   * Publish payment event
   */
  public async publishPaymentEvent(event: PaymentWebhookEvent): Promise<void> {
    try {
      // Emit event to registered handlers
      this.emit('payment.event', event);

      // Execute specific event type handlers
      const handlers = this.eventHandlers.get(event.type) || [];
      for (const handler of handlers) {
        try {
          await handler(event);
        } catch (error) {
          externalLogger.error('Error executing event handler for ${event.type}:', {
            event: 'debug_error',
          });
        }
      }

      // Update event as processed
      await prisma.paymentEvent.updateMany({
        where: {
          webhookId: event.id,
          isProcessed: false,
        },
        data: {
          isProcessed: true,
          processedAt: new Date(),
        },
      });
    } catch (error: any) {
      externalLogger.error('Failed to publish payment event:', { event: 'debug_error' });

      // Mark event as failed
      await prisma.paymentEvent.updateMany({
        where: {
          webhookId: event.id,
          isProcessed: false,
        },
        data: {
          errorMessage: error.message,
          retryCount: { increment: 1 },
        },
      });
    }
  }

  /**
   * Get payment analytics
   */
  public async getPaymentAnalytics(organizationId: string, filters?: any): Promise<any> {
    try {
      const startDate = filters?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = filters?.endDate || new Date();

      // Get subscription analytics
      const subscriptions = await prisma.paymentSubscription.findMany({
        where: {
          customer: {
            organizationId,
          },
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          plan: true,
          transactions: true,
        },
      });

      // Calculate metrics
      const totalRevenue = subscriptions.reduce((sum, sub) => {
        return (
          sum +
          sub.transactions.reduce((txnSum, txn) => {
            return txnSum + (txn.status === 'COMPLETED' ? Number(txn.amount) : 0);
          }, 0)
        );
      }, 0);

      const activeSubscriptions = subscriptions.filter(sub =>
        ['ACTIVE', 'TRIALING'].includes(sub.status),
      ).length;

      const churnedSubscriptions = subscriptions.filter(sub =>
        ['CANCELED'].includes(sub.status),
      ).length;

      return {
        totalRevenue,
        activeSubscriptions,
        churnedSubscriptions,
        churnRate:
          subscriptions.length > 0 ? (churnedSubscriptions / subscriptions.length) * 100 : 0,
        averageRevenuePerUser: activeSubscriptions > 0 ? totalRevenue / activeSubscriptions : 0,
        subscriptionsByPlan: subscriptions.reduce(
          (acc, sub) => {
            acc[sub.plan.name] = (acc[sub.plan.name] || 0) + 1;
            return acc;
          },
          {} as Record<string, number>,
        ),
      };
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to get payment analytics: ${error.message}`,
        'unknown',
        error.code,
        error,
      );
    }
  }

  /**
   * Get provider performance analytics
   */
  public async getProviderPerformance(providerId: string, filters?: any): Promise<any> {
    try {
      const startDate = filters?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = filters?.endDate || new Date();

      const provider = await prisma.paymentProvider.findUnique({
        where: { name: providerId },
      });

      if (!provider) {
        throw new PaymentProviderError(`Provider ${providerId} not found`, providerId);
      }

      // Get transaction statistics
      const transactions = await prisma.paymentTransaction.findMany({
        where: {
          providerId: provider.id,
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      });

      const totalTransactions = transactions.length;
      const successfulTransactions = transactions.filter(txn => txn.status === 'COMPLETED').length;
      const failedTransactions = transactions.filter(txn => txn.status === 'FAILED').length;

      const successRate =
        totalTransactions > 0 ? (successfulTransactions / totalTransactions) * 100 : 0;
      const failureRate =
        totalTransactions > 0 ? (failedTransactions / totalTransactions) * 100 : 0;

      const totalAmount = transactions
        .filter(txn => txn.status === 'COMPLETED')
        .reduce((sum, txn) => sum + Number(txn.amount), 0);

      return {
        providerId,
        totalTransactions,
        successfulTransactions,
        failedTransactions,
        successRate,
        failureRate,
        totalAmount,
        averageTransactionAmount:
          successfulTransactions > 0 ? totalAmount / successfulTransactions : 0,
        period: { startDate, endDate },
      };
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to get provider performance: ${error.message}`,
        providerId,
        error.code,
        error,

      );
    }
  }

  /**
   * Register event handler
   */
  public registerEventHandler(eventType: string, handler: PaymentEventHandler): void {
    if (!this.eventHandlers.has(eventType)) {
      this.eventHandlers.set(eventType, []);
    }
    this.eventHandlers.get(eventType)!.push(handler);
  }

  /**
   * Create provider instance
   */
  private createProviderInstance(providerId: string, config: any): IPaymentProvider {
    const configData = config.configuration as any;
    const credentialsData = config.credentials as any;

    const providerConfig = {
      providerId,
      apiKey: credentialsData?.keyId || configData?.keyId || '',
      apiSecret: credentialsData?.keySecret || configData?.keySecret || '',
      webhookSecret:
        config.webhookSecret || credentialsData?.webhookSecret || configData?.webhookSecret,
      environment: configData?.environment || 'production',
      supportedCurrencies: config.provider?.supportedCurrencies || [],
      supportedRegions: config.provider?.supportedRegions || [],
      metadata: configData,
    };

    return paymentProviderFactory.createProvider(providerId, providerConfig);
  }

  /**
   * Setup default event handlers
   */
  private setupDefaultEventHandlers(): void {
    // Handle subscription events
    this.registerEventHandler('SUBSCRIPTION_ACTIVATED', async event => {
      externalLogger.info('Processing subscription activation:', {
        data: event.id,
        event: 'debug_log',
      });
      // Update subscription status in database
      // Send welcome email
      // Update usage tracking
    });

    this.registerEventHandler('PAYMENT_SUCCEEDED', async event => {
      externalLogger.info('Processing successful payment:', { data: event.id, event: 'debug_log' });
      // Update subscription period
      // Send receipt
      // Update billing records
    });

    this.registerEventHandler('PAYMENT_FAILED', async event => {
      externalLogger.info('Processing failed payment:', { data: event.id, event: 'debug_log' });
      // Retry payment
      // Send notification
      // Update subscription status
    });
  }
}

/**
 * Singleton instance export
 */
export const centralPaymentManager = CentralPaymentManager.getInstance();
