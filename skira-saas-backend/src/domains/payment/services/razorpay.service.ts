import Razorpay from 'razorpay';
import { Config } from '../../../config';

/**
 * Razorpay service for handling payments and subscriptions
 */
export class RazorpayService {
  private razorpay: Razorpay;

  constructor() {
    this.razorpay = new Razorpay({
      key_id: Config.RAZORPAY_KEY_ID,
      key_secret: Config.RAZORPAY_KEY_SECRET,
    });
  }

  /**
   * Create a customer in Razorpay
   */
  async createCustomer(customerData: {
    name: string;
    email?: string;
    contact?: string;
    notes?: Record<string, string>;
  }) {
    try {
      const customer = await this.razorpay.customers.create({
        name: customerData.name,
        ...(customerData.email && { email: customerData.email }),
        ...(customerData.contact && { contact: customerData.contact }),
        ...(customerData.notes && { notes: customerData.notes }),
      });

      return customer;
    } catch (error) {
      console.error('Error creating Razorpay customer:', error);
      throw new Error('Failed to create customer');
    }
  }

  /**
   * Create a subscription in Razorpay
   */
  async createSubscription(subscriptionData: {
    plan_id: string;
    customer_id: string;
    total_count?: number;
    quantity?: number;
    start_at?: number;
    expire_by?: number;
    addons?: Array<{
      item: {
        name: string;
        amount: number;
        currency: string;
      };
    }>;
    notes?: Record<string, string>;
    notify?: {
      sms?: boolean;
      email?: boolean;
    };
  }) {
    try {
      const subscriptionPayload: any = {
        plan_id: subscriptionData.plan_id,
        customer_id: subscriptionData.customer_id,
        quantity: subscriptionData.quantity || 1,
      };

      if (subscriptionData.total_count) {
        subscriptionPayload.total_count = subscriptionData.total_count;
      }
      if (subscriptionData.start_at) {
        subscriptionPayload.start_at = subscriptionData.start_at;
      }
      if (subscriptionData.expire_by) {
        subscriptionPayload.expire_by = subscriptionData.expire_by;
      }
      if (subscriptionData.addons) {
        subscriptionPayload.addons = subscriptionData.addons;
      }
      if (subscriptionData.notes) {
        subscriptionPayload.notes = subscriptionData.notes;
      }

      const subscription = await this.razorpay.subscriptions.create(subscriptionPayload);

      return subscription;
    } catch (error) {
      console.error('Error creating Razorpay subscription:', error);
      throw new Error('Failed to create subscription');
    }
  }

  /**
   * Cancel a subscription
   */
  async cancelSubscription(subscriptionId: string, cancelAtCycleEnd: boolean = false) {
    try {
      const subscription = await this.razorpay.subscriptions.cancel(
        subscriptionId,
        cancelAtCycleEnd,
      );
      return subscription;
    } catch (error) {
      console.error('Error canceling subscription:', error);
      throw new Error('Failed to cancel subscription');
    }
  }

  /**
   * Fetch subscription details
   */
  async fetchSubscription(subscriptionId: string) {
    try {
      const subscription = await this.razorpay.subscriptions.fetch(subscriptionId);
      return subscription;
    } catch (error) {
      console.error('Error fetching subscription:', error);
      throw new Error('Failed to fetch subscription');
    }
  }

  /**
   * Fetch customer details
   */
  async fetchCustomer(customerId: string) {
    try {
      const customer = await this.razorpay.customers.fetch(customerId);
      return customer;
    } catch (error) {
      console.error('Error fetching customer:', error);
      throw new Error('Failed to fetch customer');
    }
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(
    body: string,
    signature: string,
    secret: string = Config.RAZORPAY_WEBHOOK_SECRET,
  ): boolean {
    try {
      return Razorpay.validateWebhookSignature(body, signature, secret);
    } catch (error) {
      console.error('Error verifying webhook signature:', error);
      return false;
    }
  }

  /**
   * Create a plan in Razorpay (helper method for development)
   */
  async createPlan(planData: {
    period: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number;
    item: {
      name: string;
      amount: number;
      currency: string;
      description?: string;
    };
    notes?: Record<string, string>;
  }) {
    try {
      const planPayload: any = {
        period: planData.period,
        interval: planData.interval,
        item: planData.item,
      };

      if (planData.notes) {
        planPayload.notes = planData.notes;
      }

      const plan = await this.razorpay.plans.create(planPayload);

      return plan;
    } catch (error) {
      console.error('Error creating plan:', error);
      throw new Error('Failed to create plan');
    }
  }

  /**
   * Fetch all plans
   */
  async fetchPlans() {
    try {
      const plans = await this.razorpay.plans.all();
      return plans;
    } catch (error) {
      console.error('Error fetching plans:', error);
      throw new Error('Failed to fetch plans');
    }
  }

  /**
   * Fetch plan by ID
   */
  async fetchPlan(planId: string) {
    try {
      const plan = await this.razorpay.plans.fetch(planId);
      return plan;
    } catch (error) {
      console.error('Error fetching plan:', error);
      throw new Error('Failed to fetch plan');
    }
  }
}

export const razorpayService = new RazorpayService();
