/**
 * Unified Payment Provider Interface
 * Enterprise-ready abstraction layer for multiple payment providers
 */

export interface CreateCustomerData {
  name: string;
  email?: string;
  phone?: string;
  metadata?: Record<string, any>;
  organizationId?: string;
}

export interface UpdateCustomerData {
  name?: string;
  email?: string;
  phone?: string;
  metadata?: Record<string, any>;
}

export interface CreateSubscriptionData {
  customerId: string;
  planId: string;
  trialPeriodDays?: number;
  quantity?: number;
  metadata?: Record<string, any>;
  startDate?: Date;
  endDate?: Date;
}

export interface UpdateSubscriptionData {
  planId?: string;
  quantity?: number;
  metadata?: Record<string, any>;
  cancelAtPeriodEnd?: boolean;
}

export interface CancelSubscriptionOptions {
  cancelAtPeriodEnd?: boolean;
  reason?: string;
  metadata?: Record<string, any>;
}

export interface CreatePaymentData {
  customerId: string;
  amount: number;
  currency: string;
  description?: string;
  metadata?: Record<string, any>;
}

export interface RefundData {
  amount?: number;
  reason?: string;
  metadata?: Record<string, any>;
}

export interface PaymentWebhookEvent {
  id: string;
  type: string;
  data: any;
  timestamp: Date;
  providerId: string;
}

export interface ProviderCustomer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProviderSubscription {
  id: string;
  customerId: string;
  planId: string;
  status: string;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  trialStart?: Date;
  trialEnd?: Date;
  cancelAtPeriodEnd: boolean;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProviderTransaction {
  id: string;
  customerId: string;
  subscriptionId?: string;
  amount: number;
  currency: string;
  status: string;
  description?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  processedAt?: Date;
}

export interface ProviderRefund {
  id: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: string;
  reason?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  processedAt?: Date;
}

/**
 * Unified Payment Provider Interface
 * All payment providers must implement this interface
 */
export interface IPaymentProvider {
  readonly providerId: string;
  readonly providerName: string;

  // Provider initialization
  initialize(config: any): Promise<void>;
  validateConfig(config: any): boolean;

  // Customer Management
  createCustomer(data: CreateCustomerData): Promise<ProviderCustomer>;
  updateCustomer(id: string, data: UpdateCustomerData): Promise<ProviderCustomer>;
  getCustomer(id: string): Promise<ProviderCustomer>;
  deleteCustomer(id: string): Promise<void>;

  // Subscription Management
  createSubscription(data: CreateSubscriptionData): Promise<ProviderSubscription>;
  updateSubscription(id: string, data: UpdateSubscriptionData): Promise<ProviderSubscription>;
  getSubscription(id: string): Promise<ProviderSubscription>;
  cancelSubscription(
    id: string,
    options?: CancelSubscriptionOptions
  ): Promise<ProviderSubscription>;

  // Payment Management
  createPayment(data: CreatePaymentData): Promise<ProviderTransaction>;
  getPayment(id: string): Promise<ProviderTransaction>;
  refundPayment(id: string, data?: RefundData): Promise<ProviderRefund>;

  // Plan Management
  createPlan(data: any): Promise<any>;
  updatePlan(id: string, data: any): Promise<any>;
  getPlan(id: string): Promise<any>;
  deletePlan(id: string): Promise<void>;

  // Webhook Management
  verifyWebhook(payload: string, signature: string, secret: string): boolean;
  parseWebhookEvent(payload: any): PaymentWebhookEvent;

  // Health Check
  healthCheck(): Promise<boolean>;
}

/**
 * Payment Provider Configuration Interface
 */
export interface PaymentProviderConfig {
  providerId: string;
  apiKey: string;
  apiSecret: string;
  webhookSecret?: string;
  environment: 'sandbox' | 'production';
  supportedCurrencies: string[];
  supportedRegions: string[];
  metadata?: Record<string, any>;
}

/**
 * Payment Event Types
 */
export enum PaymentEventType {
  // Customer Events
  CUSTOMER_CREATED = 'customer.created',
  CUSTOMER_UPDATED = 'customer.updated',
  CUSTOMER_DELETED = 'customer.deleted',

  // Subscription Events
  SUBSCRIPTION_CREATED = 'subscription.created',
  SUBSCRIPTION_ACTIVATED = 'subscription.activated',
  SUBSCRIPTION_UPDATED = 'subscription.updated',
  SUBSCRIPTION_CANCELED = 'subscription.canceled',
  SUBSCRIPTION_EXPIRED = 'subscription.expired',
  SUBSCRIPTION_TRIAL_ENDED = 'subscription.trial_ended',

  // Payment Events
  PAYMENT_CREATED = 'payment.created',
  PAYMENT_SUCCEEDED = 'payment.succeeded',
  PAYMENT_FAILED = 'payment.failed',
  PAYMENT_REFUNDED = 'payment.refunded',
  PAYMENT_DISPUTED = 'payment.disputed',

  // Invoice Events
  INVOICE_CREATED = 'invoice.created',
  INVOICE_PAID = 'invoice.paid',
  INVOICE_FAILED = 'invoice.failed',
  INVOICE_OVERDUE = 'invoice.overdue',

  // Plan Events
  PLAN_CREATED = 'plan.created',
  PLAN_UPDATED = 'plan.updated',
  PLAN_DELETED = 'plan.deleted',
}

/**
 * Payment Provider Factory Interface
 */
export interface IPaymentProviderFactory {
  createProvider(providerId: string, config: PaymentProviderConfig): IPaymentProvider;
  getSupportedProviders(): string[];
  isProviderSupported(providerId: string): boolean;
}

/**
 * Central Payment Manager Interface
 */
export interface ICentralPaymentManager {
  // Provider Management
  registerProvider(providerId: string, provider: IPaymentProvider): void;
  getProvider(organizationId: string, providerId?: string): Promise<IPaymentProvider>;
  getProviderForOrganization(organizationId: string): Promise<IPaymentProvider>;

  // Configuration Management
  setOrganizationProvider(organizationId: string, providerId: string, config: any): Promise<void>;
  getOrganizationProviders(organizationId: string): Promise<any[]>;

  // Unified Operations
  createSubscription(organizationId: string, data: CreateSubscriptionData): Promise<any>;
  updateSubscription(subscriptionId: string, data: UpdateSubscriptionData): Promise<any>;
  cancelSubscription(subscriptionId: string, options?: CancelSubscriptionOptions): Promise<any>;

  // Event Processing
  processWebhookEvent(providerId: string, event: any): Promise<void>;
  publishPaymentEvent(event: PaymentWebhookEvent): Promise<void>;

  // Analytics and Reporting
  getPaymentAnalytics(organizationId: string, filters?: any): Promise<any>;
  getProviderPerformance(providerId: string, filters?: any): Promise<any>;
}

/**
 * Error Types
 */
export class PaymentProviderError extends Error {
  constructor(
    message: string,
    public readonly providerId: string,
    public readonly errorCode?: string,
    public readonly originalError?: any,
  ) {
    super(message);
    this.name = 'PaymentProviderError';
  }
}

export class PaymentConfigurationError extends Error {
  constructor(
    message: string,
    public readonly providerId: string,
  ) {
    super(message);
    this.name = 'PaymentConfigurationError';
  }
}

export class PaymentWebhookError extends Error {
  constructor(
    message: string,
    public readonly providerId: string,
    public readonly webhookData?: any,
  ) {
    super(message);
    this.name = 'PaymentWebhookError';
  }
}

/**
 * Utility Types
 */
export type PaymentResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
  providerId: string;
};

export type PaymentEventHandler = (event: PaymentWebhookEvent) => Promise<void>;

export type PaymentProviderStatus = 'active' | 'inactive' | 'error' | 'maintenance';

export interface PaymentProviderHealth {
  providerId: string;
  status: PaymentProviderStatus;
  lastChecked: Date;
  responseTime?: number;
  error?: string;
}
