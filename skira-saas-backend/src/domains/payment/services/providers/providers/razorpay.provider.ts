const Razorpay = require('razorpay');
import * as crypto from 'crypto';
import {
  IPaymentProvider,
  CreateCustomerData,
  UpdateCustomerData,
  CreateSubscriptionData,
  UpdateSubscriptionData,
  CancelSubscriptionOptions,
  CreatePaymentData,
  RefundData,
  PaymentWebhookEvent,
  ProviderCustomer,
  ProviderSubscription,
  ProviderTransaction,
  ProviderRefund,
  PaymentProviderConfig,
  PaymentProviderError,
  PaymentEventType,
} from '../../../types/payment.types';

/**
 * Razorpay Payment Provider Implementation
 * Enterprise-ready implementation of Razorpay payment gateway
 */
export class RazorpayProvider implements IPaymentProvider {
  public readonly providerId = 'razorpay';
  public readonly providerName = 'Razorpay';

  private razorpay: any;
  private config: PaymentProviderConfig;

  constructor(config: PaymentProviderConfig) {
    this.config = config;
    this.razorpay = new Razorpay({
      key_id: config.apiKey,
      key_secret: config.apiSecret,
    });
  }

  /**
   * Initialize the provider
   */
  async initialize(config: any): Promise<void> {
    this.config = { ...this.config, ...config };
    this.razorpay = new Razorpay({
      key_id: this.config.apiKey,
      key_secret: this.config.apiSecret,
    });
  }

  /**
   * Validate configuration
   */
  validateConfig(config: any): boolean {
    return !!(config.apiKey && config.apiSecret);
  }

  /**
   * Create customer in Razorpay
   */
  async createCustomer(data: CreateCustomerData): Promise<ProviderCustomer> {
    try {
      const customerData: any = {
        name: data.name,
        notes: data.metadata || {},
      };

      if (data.email) {
        customerData.email = data.email;
      }

      if (data.phone) {
        customerData.contact = data.phone;
      }

      const customer = await this.razorpay.customers.create(customerData);

      return {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.contact,
        metadata: customer.notes || {},
        createdAt: new Date(customer.created_at * 1000),
        updatedAt: new Date(),
      };
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to create customer: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Update customer in Razorpay
   */
  async updateCustomer(id: string, data: UpdateCustomerData): Promise<ProviderCustomer> {
    try {
      const updateData: any = {
        notes: data.metadata || {},
      };

      if (data.name) {
        updateData.name = data.name;
      }
      if (data.email) {
        updateData.email = data.email;
      }
      if (data.phone) {
        updateData.contact = data.phone;
      }

      const customer = await this.razorpay.customers.edit(id, updateData);

      return {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.contact,
        metadata: customer.notes || {},
        createdAt: new Date(customer.created_at * 1000),
        updatedAt: new Date(),
      };
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to update customer: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Get customer from Razorpay
   */
  async getCustomer(id: string): Promise<ProviderCustomer> {
    try {
      const customer = await this.razorpay.customers.fetch(id);

      return {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.contact,
        metadata: customer.notes || {},
        createdAt: new Date(customer.created_at * 1000),
        updatedAt: new Date(),
      };
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to get customer: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Delete customer from Razorpay
   */
  async deleteCustomer(id: string): Promise<void> {
    try {
      // Razorpay doesn't support customer deletion via API
      // We'll deactivate by updating with inactive status
      await this.razorpay.customers.edit(id, {
        notes: { status: 'inactive', deleted_at: Date.now() },
      });
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to delete customer: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Create subscription in Razorpay
   */
  async createSubscription(data: CreateSubscriptionData): Promise<ProviderSubscription> {
    try {
      const subscriptionData: any = {
        plan_id: data.planId,
        customer_id: data.customerId,
        quantity: data.quantity || 1,
        notes: data.metadata || {},
      };

      if (data.startDate) {
        subscriptionData.start_at = Math.floor(data.startDate.getTime() / 1000);
      }

      if (data.endDate) {
        subscriptionData.expire_by = Math.floor(data.endDate.getTime() / 1000);
      }

      if (data.trialPeriodDays) {
        const trialEnd = new Date();
        trialEnd.setDate(trialEnd.getDate() + data.trialPeriodDays);
        subscriptionData.trial_end = Math.floor(trialEnd.getTime() / 1000);
      }

      const subscription = await this.razorpay.subscriptions.create(subscriptionData);

      const result: ProviderSubscription = {
        id: subscription.id,
        customerId: subscription.customer_id,
        planId: subscription.plan_id,
        status: this.mapRazorpaySubscriptionStatus(subscription.status),
        cancelAtPeriodEnd: false,
        metadata: subscription.notes || {},
        createdAt: new Date(subscription.created_at * 1000),
        updatedAt: new Date(),
      };

      // Add optional dates only if they exist
      if (subscription.current_start) {
        result.currentPeriodStart = new Date(subscription.current_start * 1000);
      }
      if (subscription.current_end) {
        result.currentPeriodEnd = new Date(subscription.current_end * 1000);
      }
      if (subscription.trial_start) {
        result.trialStart = new Date(subscription.trial_start * 1000);
      }
      if (subscription.trial_end) {
        result.trialEnd = new Date(subscription.trial_end * 1000);
      }

      return result;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to create subscription: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Update subscription in Razorpay
   */
  async updateSubscription(
    id: string,
    data: UpdateSubscriptionData,
  ): Promise<ProviderSubscription> {
    try {
      const updateData: any = {
        notes: data.metadata || {},
      };

      if (data.planId) {
        updateData.plan_id = data.planId;
      }
      if (data.quantity) {
        updateData.quantity = data.quantity;
      }

      const subscription = await this.razorpay.subscriptions.update(id, updateData);

      const result: ProviderSubscription = {
        id: subscription.id,
        customerId: subscription.customer_id,
        planId: subscription.plan_id,
        status: this.mapRazorpaySubscriptionStatus(subscription.status),
        cancelAtPeriodEnd: false,
        metadata: subscription.notes || {},
        createdAt: new Date(subscription.created_at * 1000),
        updatedAt: new Date(),
      };

      // Add optional dates only if they exist
      if (subscription.current_start) {
        result.currentPeriodStart = new Date(subscription.current_start * 1000);
      }
      if (subscription.current_end) {
        result.currentPeriodEnd = new Date(subscription.current_end * 1000);
      }
      if (subscription.trial_start) {
        result.trialStart = new Date(subscription.trial_start * 1000);
      }
      if (subscription.trial_end) {
        result.trialEnd = new Date(subscription.trial_end * 1000);
      }

      return result;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to update subscription: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Get subscription from Razorpay
   */
  async getSubscription(id: string): Promise<ProviderSubscription> {
    try {
      const subscription = await this.razorpay.subscriptions.fetch(id);

      const result: ProviderSubscription = {
        id: subscription.id,
        customerId: subscription.customer_id,
        planId: subscription.plan_id,
        status: this.mapRazorpaySubscriptionStatus(subscription.status),
        cancelAtPeriodEnd: false,
        metadata: subscription.notes || {},
        createdAt: new Date(subscription.created_at * 1000),
        updatedAt: new Date(),
      };

      // Add optional dates only if they exist
      if (subscription.current_start) {
        result.currentPeriodStart = new Date(subscription.current_start * 1000);
      }
      if (subscription.current_end) {
        result.currentPeriodEnd = new Date(subscription.current_end * 1000);
      }
      if (subscription.trial_start) {
        result.trialStart = new Date(subscription.trial_start * 1000);
      }
      if (subscription.trial_end) {
        result.trialEnd = new Date(subscription.trial_end * 1000);
      }

      return result;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to get subscription: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Cancel subscription in Razorpay
   */
  async cancelSubscription(
    id: string,
    options?: CancelSubscriptionOptions,
  ): Promise<ProviderSubscription> {
    try {
      if (!id) {
        throw new PaymentProviderError(
          'Subscription ID is required for cancellation',
          this.providerId,
          'MISSING_SUBSCRIPTION_ID',
        );
      }

      // Validate Razorpay client is initialized
      if (!this.razorpay) {
        throw new PaymentProviderError(
          'Razorpay client not initialized',
          this.providerId,
          'CLIENT_NOT_INITIALIZED',
        );
      }

      const subscription = await this.razorpay.subscriptions.cancel(
        id,
        options?.cancelAtPeriodEnd || false,
      );

      if (!subscription) {
        throw new PaymentProviderError(
          'No subscription data returned from Razorpay',
          this.providerId,
          'NO_SUBSCRIPTION_DATA',
        );
      }

      const result: ProviderSubscription = {
        id: subscription.id,
        customerId: subscription.customer_id,
        planId: subscription.plan_id,
        status: this.mapRazorpaySubscriptionStatus(subscription.status),
        cancelAtPeriodEnd: options?.cancelAtPeriodEnd || false,
        metadata: subscription.notes || {},
        createdAt: new Date(subscription.created_at * 1000),
        updatedAt: new Date(),
      };

      // Add optional dates only if they exist
      if (subscription.current_start) {
        result.currentPeriodStart = new Date(subscription.current_start * 1000);
      }
      if (subscription.current_end) {
        result.currentPeriodEnd = new Date(subscription.current_end * 1000);
      }
      if (subscription.trial_start) {
        result.trialStart = new Date(subscription.trial_start * 1000);
      }
      if (subscription.trial_end) {
        result.trialEnd = new Date(subscription.trial_end * 1000);
      }

      return result;
    } catch (error: any) {
      // Enhanced error handling for common Razorpay errors
      let errorCode = error.error?.code || 'UNKNOWN_ERROR';
      let errorMessage = error.message || 'Unknown error occurred';

      // Handle specific Razorpay error cases
      if (error.error?.code === 'BAD_REQUEST_ERROR') {
        errorMessage = `Invalid subscription ID or subscription already canceled: ${id}`;
        errorCode = 'INVALID_SUBSCRIPTION';
      } else if (error.error?.code === 'NOT_FOUND') {
        errorMessage = `Subscription not found in Razorpay: ${id}`;
        errorCode = 'SUBSCRIPTION_NOT_FOUND';
      } else if (error.error?.code === 'UNAUTHORIZED') {
        errorMessage = 'Invalid Razorpay credentials or insufficient permissions';
        errorCode = 'AUTHENTICATION_ERROR';
      }

      throw new PaymentProviderError(
        `Failed to cancel subscription: ${errorMessage}`,
        this.providerId,
        errorCode,
        error,
      );
    }
  }

  /**
   * Create payment in Razorpay
   */
  async createPayment(data: CreatePaymentData): Promise<ProviderTransaction> {
    try {
      const paymentData = {
        amount: Math.round(data.amount * 100), // Convert to paise
        currency: data.currency,
        receipt: `txn_${Date.now()}`,
        notes: data.metadata || {},
      };

      const payment = await this.razorpay.orders.create(paymentData);

      const result: ProviderTransaction = {
        id: payment.id,
        customerId: data.customerId,
        amount: data.amount,
        currency: data.currency,
        status: this.mapRazorpayPaymentStatus(payment.status),
        metadata: payment.notes || {},
        createdAt: new Date(payment.created_at * 1000),
      };

      // Add optional description only if it exists
      if (data.description) {
        result.description = data.description;
      }

      return result;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to create payment: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Get payment from Razorpay
   */
  async getPayment(id: string): Promise<ProviderTransaction> {
    try {
      const payment = await this.razorpay.orders.fetch(id);

      return {
        id: payment.id,
        customerId: '', // Not available in order response
        amount: payment.amount / 100, // Convert from paise
        currency: payment.currency,
        status: this.mapRazorpayPaymentStatus(payment.status),
        metadata: payment.notes || {},
        createdAt: new Date(payment.created_at * 1000),
      };
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to get payment: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Refund payment in Razorpay
   */
  async refundPayment(id: string, data?: RefundData): Promise<ProviderRefund> {
    try {
      const refundData: any = {
        notes: data?.metadata || {},
      };

      if (data?.amount) {
        refundData.amount = Math.round(data.amount * 100); // Convert to paise
      }

      if (data?.reason) {
        refundData.notes.reason = data.reason;
      }

      const refund = await this.razorpay.payments.refund(id, refundData);

      const result: ProviderRefund = {
        id: refund.id,
        transactionId: refund.payment_id,
        amount: refund.amount / 100, // Convert from paise
        currency: refund.currency || 'INR',
        status: this.mapRazorpayRefundStatus(refund.status),
        metadata: refund.notes || {},
        createdAt: new Date(refund.created_at * 1000),
      };

      // Add optional reason only if it exists
      if (data?.reason) {
        result.reason = data.reason;
      }

      return result;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to refund payment: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Create plan in Razorpay
   */
  async createPlan(data: any): Promise<any> {
    try {
      const plan = await this.razorpay.plans.create(data);
      return plan;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to create plan: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Update plan in Razorpay
   */
  async updatePlan(id: string, data: any): Promise<any> {
    try {
      // Razorpay doesn't support plan updates, return the plan with updated notes
      const plan = await this.razorpay.plans.fetch(id);
      return { ...plan, ...data };
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to update plan: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Get plan from Razorpay
   */
  async getPlan(id: string): Promise<any> {
    try {
      const plan = await this.razorpay.plans.fetch(id);
      return plan;
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to get plan: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Delete plan in Razorpay
   */
  async deletePlan(_id: string): Promise<void> {
    try {
      // Razorpay doesn't support plan deletion
      // Plans can only be made inactive
      throw new PaymentProviderError(
        'Plan deletion not supported by Razorpay',
        this.providerId,
        'UNSUPPORTED_OPERATION',
      );
    } catch (error: any) {
      throw new PaymentProviderError(
        `Failed to delete plan: ${error.message}`,
        this.providerId,
        error.error?.code,
        error,
      );
    }
  }

  /**
   * Verify webhook signature
   */
  verifyWebhook(payload: string, signature: string, secret: string): boolean {
    try {
      const expectedSignature = crypto.createHmac('sha256', secret).update(payload).digest('hex');

      return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
    } catch (error) {
      // Return false when signature verification fails for any reason
      console.error('Webhook signature verification failed:', error);
      return false;
    }
  }

  /**
   * Parse webhook event
   */
  parseWebhookEvent(payload: any): PaymentWebhookEvent {
    const eventType = this.mapRazorpayEventType(payload.event);

    return {
      id: payload.payload?.subscription?.entity?.id || payload.payload?.payment?.entity?.id || '',
      type: eventType,
      data: payload.payload,
      timestamp: new Date(payload.created_at * 1000 || Date.now()),
      providerId: this.providerId,
    };
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      // Try to fetch a non-existent customer to test API connectivity
      await this.razorpay.customers.fetch('test_health_check');
      return true;
    } catch (error: any) {
      // If we get a specific error about customer not found, API is working
      if (
        error.error?.code === 'BAD_REQUEST_ERROR' &&
        error.error?.description?.includes('does not exist')
      ) {
        return true;
      }
      return false;
    }
  }

  /**
   * Map Razorpay subscription status to unified status
   */
  private mapRazorpaySubscriptionStatus(status: string): string {
    const statusMap: Record<string, string> = {
      created: 'PENDING',
      authenticated: 'PENDING',
      active: 'ACTIVE',
      pending: 'PENDING',
      halted: 'PAUSED',
      cancelled: 'CANCELED',
      completed: 'CANCELED',
      expired: 'CANCELED',
    };

    // Secure object access with whitelist validation
    const allowedStatuses = Object.keys(statusMap);
    if (!allowedStatuses.includes(status)) {
      return status.toUpperCase();
    }
    return statusMap[status] || status.toUpperCase();
  }

  /**
   * Map Razorpay payment status to unified status
   */
  private mapRazorpayPaymentStatus(status: string): string {
    const statusMap: Record<string, string> = {
      created: 'PENDING',
      attempted: 'PROCESSING',
      paid: 'COMPLETED',
      partially_paid: 'PROCESSING',
      failed: 'FAILED',
      cancelled: 'CANCELED',
    };

    // Secure object access with whitelist validation
    const allowedStatuses = Object.keys(statusMap);
    if (!allowedStatuses.includes(status)) {
      return status.toUpperCase();
    }
    return statusMap[status] || status.toUpperCase();
  }

  /**
   * Map Razorpay refund status to unified status
   */
  private mapRazorpayRefundStatus(status: string): string {
    const statusMap: Record<string, string> = {
      pending: 'PENDING',
      processed: 'COMPLETED',
      failed: 'FAILED',
    };

    // Secure object access with whitelist validation
    const allowedStatuses = Object.keys(statusMap);
    if (!allowedStatuses.includes(status)) {
      return status.toUpperCase();
    }
    return statusMap[status] || status.toUpperCase();
  }

  /**
   * Map Razorpay event types to unified event types
   */
  private mapRazorpayEventType(eventType: string): string {
    const eventMap: Record<string, string> = {
      'subscription.activated': PaymentEventType.SUBSCRIPTION_ACTIVATED,
      'subscription.charged': PaymentEventType.PAYMENT_SUCCEEDED,
      'subscription.completed': PaymentEventType.SUBSCRIPTION_EXPIRED,
      'subscription.updated': PaymentEventType.SUBSCRIPTION_UPDATED,
      'subscription.cancelled': PaymentEventType.SUBSCRIPTION_CANCELED,
      'subscription.halted': PaymentEventType.SUBSCRIPTION_CANCELED,
      'payment.captured': PaymentEventType.PAYMENT_SUCCEEDED,
      'payment.failed': PaymentEventType.PAYMENT_FAILED,
      'refund.created': PaymentEventType.PAYMENT_REFUNDED,
    };

    // Secure object access with whitelist validation
    const allowedEventTypes = Object.keys(eventMap);
    if (!allowedEventTypes.includes(eventType)) {
      return eventType;
    }
    return eventMap[eventType] || eventType;
  }

  /**
   * Provider capabilities
   */
  static readonly capabilities = {
    subscriptions: true,
    oneTimePayments: true,
    refunds: true,
    webhooks: true,
    customers: true,
    plans: true,
    partialRefunds: true,
    recurringPayments: true,
    trialPeriods: true,
  };
}
