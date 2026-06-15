import { prisma } from '../../../lib/prisma';
import { centralPaymentManager } from './providers/central-payment.manager';
import { paymentProviderFactory } from './providers/payment-provider.factory';
import { externalLogger } from '../../../lib/logger';
import {
  PaymentProviderError,
  CreateSubscriptionData,
  UpdateSubscriptionData,
  CancelSubscriptionOptions,
} from '../types/payment.types';

// Type-safe prisma client with payment models (temporary workaround)
const typedPrisma = prisma as any;

/**
 * Enterprise Payment Service
 * Bridges the current Razorpay implementation with the new centralized payment system
 */
export class EnterprisePaymentService {
  private static instance: EnterprisePaymentService;
  private static isInitialized = false;

  private constructor() {
    // Providers will be initialized via static method
  }

  public static async getInstance(): Promise<EnterprisePaymentService> {
    if (!EnterprisePaymentService.instance) {
      EnterprisePaymentService.instance = new EnterprisePaymentService();
    }

    if (!EnterprisePaymentService.isInitialized) {
      await EnterprisePaymentService.instance.initializeDefaultProviders();
      EnterprisePaymentService.isInitialized = true;
    }

    return EnterprisePaymentService.instance;
  }

  /**
   * Initialize default payment providers
   */
  private async initializeDefaultProviders(): Promise<void> {
    try {
      // Ensure Razorpay provider exists in database
      await typedPrisma.paymentProvider.upsert({
        where: { name: 'razorpay' },
        update: {},
        create: {
          name: 'razorpay',
          displayName: 'Razorpay',
          isActive: true,
          supportedRegions: ['IN'],
          supportedCurrencies: ['INR'],
          configuration: {
            environment: 'production',
            features: ['subscriptions', 'oneTimePayments', 'refunds', 'webhooks'],
          },
          webhookEndpoint: '/api/webhooks/razorpay',
        },
      });

      // Create Stripe provider (placeholder)
      await typedPrisma.paymentProvider.upsert({
        where: { name: 'stripe' },
        update: {},
        create: {
          name: 'stripe',
          displayName: 'Stripe',
          isActive: false, // Not implemented yet
          supportedRegions: ['US', 'CA', 'GB', 'AU', 'IN'],
          supportedCurrencies: ['USD', 'CAD', 'GBP', 'AUD', 'INR'],
          configuration: {
            environment: 'production',
            features: ['subscriptions', 'oneTimePayments', 'refunds', 'webhooks'],
          },
          webhookEndpoint: '/api/webhooks/stripe',
        },
      });

      // Create PayPal provider (placeholder)
      await typedPrisma.paymentProvider.upsert({
        where: { name: 'paypal' },
        update: {},
        create: {
          name: 'paypal',
          displayName: 'PayPal',
          isActive: false, // Not implemented yet
          supportedRegions: ['US', 'CA', 'GB', 'AU', 'IN'],
          supportedCurrencies: ['USD', 'CAD', 'GBP', 'AUD', 'INR'],
          configuration: {
            environment: 'production',
            features: ['subscriptions', 'oneTimePayments', 'refunds', 'webhooks'],
          },
          webhookEndpoint: '/api/webhooks/paypal',
        },
      });

      externalLogger.info('✅ Payment providers initialized successfully', { event: 'debug_log' });
    } catch (error) {
      externalLogger.error('❌ Failed to initialize payment providers:', { event: 'debug_error' });
    }
  }

  /**
   * Setup organization with Razorpay as default provider
   */
  public async setupOrganizationPayments(
    organizationId: string,
    razorpayConfig: {
      keyId: string;
      keySecret: string;
      webhookSecret?: string;
    },
  ): Promise<void> {
    try {
      const razorpayProvider = await typedPrisma.paymentProvider.findUnique({
        where: { name: 'razorpay' },
      });

      if (!razorpayProvider) {
        throw new PaymentProviderError(
          'Razorpay provider not found. Please initialize providers first.',
          'razorpay',
        );
      }

      // Configure Razorpay for organization
      await centralPaymentManager.setOrganizationProvider(organizationId, razorpayProvider.id, {
        isPrimary: true,
        isActive: true,
        configuration: {
          environment: process.env['NODE_ENV'] === 'production' ? 'production' : 'sandbox',
        },
        credentials: {
          apiKey: razorpayConfig.keyId,
          apiSecret: razorpayConfig.keySecret,
        },
        webhookSecret: razorpayConfig.webhookSecret,
      });

      externalLogger.info('✅ Razorpay configured for organization ${organizationId}', {
        event: 'debug_log',
      });
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to setup organization payments: ${error.message}`,
        'razorpay',
        error.code,
        error,
      );
    }
  }

  /**
   * Migrate existing subscription to new payment system
   */
  public async migrateSubscription(subscriptionId: string, organizationId: string): Promise<any> {
    try {
      // Get existing subscription
      const existingSubscription = await prisma.subscription.findUnique({
        where: { id: subscriptionId },
        include: { user: true, plan: true },
      });

      if (!existingSubscription) {
        throw new PaymentProviderError(
          `Legacy subscription ${subscriptionId} not found`,
          'migration',
        );
      }

      // Check if already migrated
      const migratedSubscription = await typedPrisma.paymentSubscription.findFirst({
        where: {
          metadata: {
            path: ['legacySubscriptionId'],
            equals: subscriptionId,
          },
        },
      });

      if (migratedSubscription) {
        externalLogger.info('Subscription ${subscriptionId} already migrated', {
          event: 'debug_log',
        });
        return migratedSubscription;
      }

      // Get or create payment customer
      let paymentCustomer = await typedPrisma.paymentCustomer.findFirst({
        where: {
          userId: existingSubscription.userId,
          organizationId: organizationId,
        },
      });

      if (!paymentCustomer) {
        const razorpayProvider = await typedPrisma.paymentProvider.findUnique({
          where: { name: 'razorpay' },
        });

        paymentCustomer = await typedPrisma.paymentCustomer.create({
          data: {
            userId: existingSubscription.userId,
            organizationId: organizationId,
            providerId: razorpayProvider!.id,
            providerCustomerId: existingSubscription.razorpayCustomerId || '',
            email: existingSubscription.user.email,
            name: existingSubscription.user.fullName || 'User',
            phone: existingSubscription.user.mobile,
            metadata: {
              legacyUserId: existingSubscription.userId,
              migratedAt: new Date().toISOString(),
            },
          },
        });
      }

      // Migrate plan if needed
      await this.ensurePlanMapping(existingSubscription.planId);

      // Create new payment subscription
      const newSubscription = await typedPrisma.paymentSubscription.create({
        data: {
          customerId: paymentCustomer.id,
          planId: existingSubscription.planId,
          providerId: paymentCustomer.providerId,
          providerSubscriptionId: existingSubscription.razorpaySubscriptionId || '',
          status: this.mapLegacySubscriptionStatus(existingSubscription.status),
          currentPeriodStart: null,
          currentPeriodEnd: existingSubscription.currentPeriodEnd,
          trialEnd: existingSubscription.trialEnd,
          cancelAtPeriodEnd: existingSubscription.cancelAtPeriodEnd,
          canceledAt: existingSubscription.canceledAt,
          metadata: {
            legacySubscriptionId: subscriptionId,
            migratedAt: new Date().toISOString(),
            legacyMetadata: existingSubscription.metadata,
          },
        },
        include: {
          customer: true,
          plan: true,
          provider: true,
        },
      });

      externalLogger.info('✅ Migrated subscription ${subscriptionId} to payment system', {
        event: 'debug_log',
      });
      return newSubscription;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to migrate subscription: ${error.message}`,
        'migration',
        error.code,
        error,
      );
    }
  }

  /**
   * Create subscription using centralized payment system
   */
  public async createSubscription(
    organizationId: string,
    userId: string,
    planId: string,
    customerData?: {
      email?: string;
      name?: string;
      phone?: string;
    },
  ): Promise<any> {
    try {
      // Get or create payment customer
      let paymentCustomer = await typedPrisma.paymentCustomer.findFirst({
        where: {
          userId: userId,
          organizationId: organizationId,
        },
      });

      if (!paymentCustomer) {
        const provider = await centralPaymentManager.getProviderForOrganization(organizationId);

        // Create customer with provider first
        const customerInfo = {
          name: customerData?.name || 'User',
          organizationId: organizationId,
          metadata: { userId },
        } as any;

        // Add optional email and phone only if they exist
        if (customerData?.email) {
          customerInfo.email = customerData.email;
        }
        if (customerData?.phone) {
          customerInfo.phone = customerData.phone;
        }

        const providerCustomer = await provider.createCustomer(customerInfo);

        // Save customer to database
        const razorpayProvider = await typedPrisma.paymentProvider.findUnique({
          where: { name: provider.providerId },
        });

        paymentCustomer = await typedPrisma.paymentCustomer.create({
          data: {
            userId: userId,
            organizationId: organizationId,
            providerId: razorpayProvider!.id,
            providerCustomerId: providerCustomer.id,
            email: providerCustomer.email,
            name: providerCustomer.name,
            phone: providerCustomer.phone,
            metadata: providerCustomer.metadata || {},
          },
        });
      }

      // Get plan mapping
      const planMapping = await this.ensurePlanMapping(planId);

      // Create subscription
      const subscriptionData: CreateSubscriptionData = {
        customerId: paymentCustomer.providerCustomerId,
        planId: planMapping.providerPlanId,
        metadata: {
          organizationId,
          userId,
          planId,
        },
      };

      return await centralPaymentManager.createSubscription(organizationId, subscriptionData);
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to create subscription: ${error.message}`,
        'enterprise',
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
    updateData: UpdateSubscriptionData,
  ): Promise<any> {
    try {
      return await centralPaymentManager.updateSubscription(subscriptionId, updateData);
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to update subscription: ${error.message}`,
        'enterprise',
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
      return await centralPaymentManager.cancelSubscription(subscriptionId, options);
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to cancel subscription: ${error.message}`,
        'enterprise',
        error.code,
        error,
      );
    }
  }

  /**
   * Process webhook from any provider
   */
  public async processWebhook(
    providerId: string,
    signature: string,
    payload: any,
    rawBody: string,
  ): Promise<void> {
    try {
      // Get provider configuration
      const orgConfig = await typedPrisma.organizationPaymentConfig.findFirst({
        where: {
          provider: { name: providerId },
        },
        include: { provider: true },
      });

      if (!orgConfig) {
        throw new PaymentProviderError(
          `No organization configured for provider ${providerId}`,
          providerId,
        );
      }

      // Verify webhook signature
      const configData = orgConfig.configuration;
      const provider = paymentProviderFactory.createProvider(providerId, {
        providerId,
        apiKey: configData?.keyId || '',
        apiSecret: configData?.keySecret || '',
        environment: 'production',
        supportedCurrencies: [],
        supportedRegions: [],
      });

      const isValid = provider.verifyWebhook(rawBody, signature, configData?.webhookSecret || '');

      if (!isValid) {
        throw new PaymentProviderError(
          'Invalid webhook signature',
          providerId,
          'INVALID_SIGNATURE',
        );
      }

      // Process webhook event
      await centralPaymentManager.processWebhookEvent(providerId, payload);
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to process webhook: ${error.message}`,
        providerId,
        error.code,
        error,
      );
    }
  }

  /**
   * Get payment analytics for organization
   */
  public async getAnalytics(organizationId: string, filters?: any): Promise<any> {
    try {
      return await centralPaymentManager.getPaymentAnalytics(organizationId, filters);
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to get analytics: ${error.message}`,
        'enterprise',
        error.code,
        error,
      );
    }
  }

  /**
   * Health check for all providers
   */
  public async healthCheck(): Promise<any> {
    try {
      const providers = await typedPrisma.paymentProvider.findMany({
        where: { isActive: true },
      });

      const healthChecks = await Promise.allSettled(
        providers.map(async (provider: any) => {
          try {
            const providerInstance = paymentProviderFactory.createProvider(provider.name, {
              providerId: provider.name,
              apiKey: 'test',
              apiSecret: 'test',
              environment: 'production',
              supportedCurrencies: [],
              supportedRegions: [],
            });

            const isHealthy = await providerInstance.healthCheck();
            return {
              providerId: provider.name,
              status: isHealthy ? 'healthy' : 'unhealthy',
              lastChecked: new Date(),
            };
          } catch (error: any) {
            return {
              providerId: provider.name,
              status: 'error',
              error: error.message,
              lastChecked: new Date(),
            };
          }
        }),
      );

      return healthChecks.map((result: any, index: number) => ({
        ...providers[index],
        health:
          result.status === 'fulfilled'
            ? result.value
            : {
              status: 'error',
              error: 'Health check failed',
            },
      }));
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to perform health check: ${error.message}`,
        'enterprise',
        error.code,
        error,
      );
    }
  }

  /**
   * Ensure plan mapping exists for provider
   */
  private async ensurePlanMapping(planId: string): Promise<any> {
    const plan = await prisma.plan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      throw new PaymentProviderError(`Plan ${planId} not found`, 'enterprise');
    }

    // Check if Razorpay mapping exists
    let mapping = await typedPrisma.planProviderMapping.findFirst({
      where: {
        planId: planId,
        provider: { name: 'razorpay' },
      },
      include: { provider: true },
    });

    if (!mapping) {
      // Create mapping with legacy razorpayPlanId if available
      const legacyPlanResult = await prisma.$queryRaw`
        SELECT * FROM plans WHERE id = ${planId} AND razorpay_plan_id IS NOT NULL
      `;
      const legacyPlan = legacyPlanResult as Array<{ razorpay_plan_id?: string }>;

      const razorpayProvider = await typedPrisma.paymentProvider.findUnique({
        where: { name: 'razorpay' },
      });

      mapping = await typedPrisma.planProviderMapping.create({
        data: {
          planId: planId,
          providerId: razorpayProvider!.id,
          providerPlanId: legacyPlan[0]?.razorpay_plan_id || `plan_${planId}`,
          isActive: true,
          configuration: {
            migratedFromLegacy: true,
            createdAt: new Date().toISOString(),
          },
        },
        include: { provider: true },
      });
    }

    return mapping;
  }

  /**
   * Map legacy subscription status to new status
   */
  private mapLegacySubscriptionStatus(legacyStatus: string): any {
    const statusMap: Record<string, string> = {
      TRIALING: 'TRIALING',
      ACTIVE: 'ACTIVE',
      INACTIVE: 'CANCELED',
      HALTED: 'PAUSED',
      CANCELED: 'CANCELED',
    };

    return statusMap[legacyStatus] || 'PENDING';
  }
}

/**
 * Singleton instance export
 */
export const enterprisePaymentService = EnterprisePaymentService.getInstance();
