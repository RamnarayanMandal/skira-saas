import {
  IPaymentProvider,
  IPaymentProviderFactory,
  PaymentProviderConfig,
  PaymentConfigurationError,
} from '../../types/payment.types';
import { RazorpayProvider } from './providers/razorpay.provider';
import { StripeProvider } from './providers/stripe.provider';
import { PayPalProvider } from './providers/paypal.provider';

/**
 * Payment Provider Factory
 * Creates and manages payment provider instances
 */
export class PaymentProviderFactory implements IPaymentProviderFactory {
  private static instance: PaymentProviderFactory;
  private providers: Map<string, new (config: PaymentProviderConfig) => IPaymentProvider> =
    new Map();

  private constructor() {
    this.registerDefaultProviders();
  }

  public static getInstance(): PaymentProviderFactory {
    if (!PaymentProviderFactory.instance) {
      PaymentProviderFactory.instance = new PaymentProviderFactory();
    }
    return PaymentProviderFactory.instance;
  }

  /**
   * Register default payment providers
   */
  private registerDefaultProviders(): void {
    this.providers.set('razorpay', RazorpayProvider);
    this.providers.set('stripe', StripeProvider);
    this.providers.set('paypal', PayPalProvider);
  }

  /**
   * Create a payment provider instance
   */
  public createProvider(providerId: string, config: PaymentProviderConfig): IPaymentProvider {
    const ProviderClass = this.providers.get(providerId.toLowerCase());

    if (!ProviderClass) {
      throw new PaymentConfigurationError(
        `Unsupported payment provider: ${providerId}`,
        providerId,
      );
    }

    try {
      const provider = new ProviderClass(config);
      return provider;
    } catch (error) {
      throw new PaymentConfigurationError(
        `Failed to create ${providerId} provider: ${error instanceof Error ? error.message : 'Unknown error'}`,
        providerId,
      );
    }
  }

  /**
   * Get list of supported providers
   */
  public getSupportedProviders(): string[] {
    return Array.from(this.providers.keys());
  }

  /**
   * Check if provider is supported
   */
  public isProviderSupported(providerId: string): boolean {
    return this.providers.has(providerId.toLowerCase());
  }

  /**
   * Register a custom payment provider
   */
  public registerProvider(providerId: string, providerClass: any): void {
    this.providers.set(providerId.toLowerCase(), providerClass);
  }

  /**
   * Get provider capabilities
   */
  public getProviderCapabilities(providerId: string): any {
    const ProviderClass = this.providers.get(providerId.toLowerCase());
    if (!ProviderClass) {
      throw new PaymentConfigurationError(`Provider not found: ${providerId}`, providerId);
    }

    // Return static capabilities if defined
    return (
      (ProviderClass as any).capabilities || {
        subscriptions: true,
        oneTimePayments: true,
        refunds: true,
        webhooks: true,
        customers: true,
        plans: true,
      }
    );
  }

  /**
   * Validate provider configuration
   */
  public validateProviderConfig(providerId: string, config: PaymentProviderConfig): boolean {
    const ProviderClass = this.providers.get(providerId.toLowerCase());
    if (!ProviderClass) {
      return false;
    }

    // Check if provider has validation method
    if (typeof (ProviderClass as any).validateConfig === 'function') {
      return (ProviderClass as any).validateConfig(config);
    }

    // Basic validation
    return !!(config.apiKey && config.apiSecret);
  }
}

/**
 * Singleton instance export
 */
export const paymentProviderFactory = PaymentProviderFactory.getInstance();
