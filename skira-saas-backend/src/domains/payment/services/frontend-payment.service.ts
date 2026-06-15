/**
 * Frontend Payment Service
 * Handles Razorpay payment integration on the frontend
 */

interface PaymentSessionData {
  sessionId: string;
  order_id: string;
  amount: number;
  currency: string;
  key: string;
  name: string;
  description: string;
  prefill: any;
  notes: any;
  theme: any;
  callback_url?: string;
  cancel_url?: string;
}

interface PaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export class FrontendPaymentService {
  private baseUrl: string;
  private accessToken: string;

  constructor(baseUrl: string = '/api/enterprise/payments', accessToken?: string) {
    this.baseUrl = baseUrl;
    this.accessToken = accessToken || '';
  }

  /**
   * Set access token for authentication
   */
  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  /**
   * Create a checkout session
   */
  async createCheckoutSession(params: {
    planId: string;
    organizationId: string;
    userId: string;
    customerData?: any;
    successUrl?: string;
    cancelUrl?: string;
  }): Promise<PaymentSessionData> {
    try {
      const response = await fetch(`${this.baseUrl}/checkout/create-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create checkout session');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      throw error;
    }
  }

  /**
   * Initialize Razorpay payment
   */
  async initializeRazorpayPayment(sessionData: PaymentSessionData): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Check if Razorpay is loaded
        if (typeof window === 'undefined' || !(window as any).Razorpay) {
          // Load Razorpay script if not already loaded
          this.loadRazorpayScript()
            .then(() => {
              this.openRazorpayModal(sessionData, resolve, reject);
            })
            .catch(reject);
        } else {
          this.openRazorpayModal(sessionData, resolve, reject);
        }
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Load Razorpay script
   */
  private loadRazorpayScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (document.querySelector('script[src*="razorpay"]')) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Razorpay script'));
      document.head.appendChild(script);
    });
  }

  /**
   * Open Razorpay modal
   */
  private openRazorpayModal(
    sessionData: PaymentSessionData,
    resolve: () => void,
    reject: (error: any) => void,
  ): void {
    const options = {
      key: sessionData.key,
      amount: sessionData.amount,
      currency: sessionData.currency,
      name: sessionData.name,
      description: sessionData.description,
      order_id: sessionData.order_id,
      prefill: sessionData.prefill,
      notes: sessionData.notes,
      theme: sessionData.theme,
      handler: (response: PaymentResponse) => {
        this.handlePaymentSuccess(response, sessionData.sessionId).then(resolve).catch(reject);
      },
      modal: {
        ondismiss: () => {
          reject(new Error('Payment cancelled by user'));
        },
      },
      // Use callback URLs for better integration
      callback_url: sessionData.callback_url,
      cancel_url: sessionData.cancel_url,
    };

    try {
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Failed to open Razorpay modal:', error);
      reject(error);
    }
  }

  /**
   * Handle payment success
   */
  async handlePaymentSuccess(response: PaymentResponse, sessionId: string): Promise<any> {
    try {
      const result = await fetch(`${this.baseUrl}/success`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
        body: JSON.stringify({
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
          sessionId,
        }),
      });

      if (!result.ok) {
        const errorData = await result.json();
        throw new Error(errorData.message || 'Payment verification failed');
      }

      const data = await result.json();
      return data.data;
    } catch (error) {
      console.error('Error handling payment success:', error);
      throw error;
    }
  }

  /**
   * Verify payment (legacy method)
   */
  async verifyPayment(params: {
    sessionId: string;
    paymentId: string;
    signature: string;
    organizationId: string;
    userId: string;
  }): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/checkout/verify-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Payment verification failed');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error verifying payment:', error);
      throw error;
    }
  }

  /**
   * Get payment health status
   */
  async getPaymentHealth(): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get payment health');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error getting payment health:', error);
      throw error;
    }
  }

  /**
   * Get supported payment providers
   */
  async getSupportedProviders(): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/providers`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get supported providers');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error getting supported providers:', error);
      throw error;
    }
  }
}

// Export a default instance
export const frontendPaymentService = new FrontendPaymentService();
