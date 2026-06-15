/**
 * Frontend Payment Service
 * Handles Razorpay payment integration on the frontend
 * Follows the same pattern as other services in the codebase
 */

import { apiService } from './api/apiService';
import { API_ENDPOINTS } from './api/apiConfig';
import { useAuthStore } from '../store/authStore';

// Global type declaration for Razorpay
declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}

// Types for API requests and responses
export interface PaymentSessionData {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  sessionId: string;
  organizationId?: string;
  userId?: string;
  name?: string;
  description?: string;
  callback_url?: string;
  cancel_url?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, unknown>;
  theme?: Record<string, unknown>;
}

export interface PaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface CreateCheckoutSessionRequest {
  planId: string;
  organizationId: string;
  userId: string;
  customerData?: Record<string, unknown>;
  successUrl?: string;
  cancelUrl?: string;
  billingCycle?: string;
}

export interface PaymentSuccessRequest {
  sessionId: string;
  paymentId: string;
  signature: string;
  organizationId: string;
  userId: string;
}

export interface PaymentVerificationRequest {
  sessionId: string;
  paymentId: string;
  signature: string;
  organizationId: string;
  userId: string;
}

export interface PaymentHealthResponse {
  status: string;
  timestamp: string;
  version: string;
  providers: string[];
}

export interface PaymentProvider {
  id: string;
  name: string;
  isActive: boolean;
  config: Record<string, unknown>;
}

// types/payments.ts
export interface PaymentSuccessRequest {
  paymentId: string;
  signature: string;
  sessionId: string;
  organizationId: string;
  userId: string;
}

export interface PaymentSuccessResponse {
  razorpay_payment_id: string;
  razorpay_signature: string;
  razorpay_order_id: string;
}

export interface PaymentVerificationResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Remove duplicate declaration - already declared above

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name?: string;
  description?: string;
  order_id: string;
  handler: (response: PaymentSuccessResponse) => void;
  modal?: {
    ondismiss?: () => void;
    confirm_close?: boolean;
    escape?: boolean;
    handleback?: boolean;
  };
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
    hide_topbar?: boolean;
    backdrop_close?: boolean;
  };
  callback_url?: string;
  cancel_url?: string;
}

/**
 * Create a checkout session using the standard API service
 */
export const createCheckoutSession = async (
  params: CreateCheckoutSessionRequest
): Promise<{
  success: boolean;
  data?: PaymentSessionData;
  error?: string;
}> => {
  try {
    console.log('🔍 Making API request to create checkout session');
    console.log('📡 Request params:', params);

    const response = await apiService.post<PaymentSessionData>(
      API_ENDPOINTS.PAYMENTS.SESSION,
      params
    );

    console.log('📡 Raw API response:', response);

    if (!response.success || !response.data) {
      console.log('❌ API response indicates failure:', response);
      throw new Error(response.message || 'Failed to create checkout session');
    }

    console.log('✅ API response successful, data:', response.data);

    // Debug: Log the session data structure
    console.log('🔍 Session data structure:', {
      key: response.data.key,
      amount: response.data.amount,
      currency: response.data.currency,
      name: response.data.name,
      description: response.data.description,
      order_id: response.data.order_id,
      prefill: response.data.prefill,
      notes: response.data.notes,
      theme: response.data.theme,
      callback_url: response.data.callback_url,
      cancel_url: response.data.cancel_url,
    });

    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Failed to create checkout session:', error);
    return { success: false, error: 'Failed to create checkout session' };
  }
};

/**
 * Verify payment using the standard API service
 */
export const verifyPayment = async (
  params: PaymentVerificationRequest
): Promise<{
  success: boolean;
  data?: unknown;
  error?: string;
}> => {
  try {
    const response = await apiService.post<unknown>(API_ENDPOINTS.PAYMENTS.VERIFY, params);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to verify payment');
    }

    return { success: true, data: response.data };
  } catch (error) {
    console.error('Failed to verify payment:', error);
    return { success: false, error: 'Failed to verify payment' };
  }
};

/**
 * Handle payment success using the standard API service
 */
export async function handlePaymentSuccess<T = unknown>(
  params: PaymentSuccessRequest
): Promise<PaymentVerificationResponse<T>> {
  try {
    console.log('🔍 Handling payment success with data:', params);

    const currentUser = useAuthStore.getState().user;
    if (!currentUser?.id || !currentUser?.organizationId) {
      return {
        success: false,
        error: 'User authentication required for payment verification',
      };
    }

    const fullRequest: PaymentSuccessRequest = {
      ...params,
      userId: currentUser.id,
      organizationId: currentUser.organizationId,
    };

    const response = await apiService.post<PaymentVerificationResponse<T>>(
      API_ENDPOINTS.PAYMENTS.SUCCESS,
      fullRequest
    );

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Payment verification failed');
    }

    return { success: true, data: response.data as T };
  } catch (error) {
    console.error('❌ Error verifying payment:', error);
    return { success: false, error: 'Payment verification failed' };
  }
}

/**
 * Get payment health status using the standard API service
 */
export const getPaymentHealth = async (): Promise<{
  success: boolean;
  data?: PaymentHealthResponse;
  error?: string;
}> => {
  try {
    console.log('🔍 Checking payment health');

    const response = await apiService.get<PaymentHealthResponse>(API_ENDPOINTS.PAYMENTS.HEALTH);

    console.log('🔍 Health check response:', response);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Health check failed');
    }

    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Error getting payment health:', error);
    return { success: false, error: 'Health check failed' };
  }
};

/**
 * Get supported payment providers using the standard API service
 */
export const getSupportedProviders = async (): Promise<{
  success: boolean;
  data?: PaymentProvider[];
  error?: string;
}> => {
  try {
    const response = await apiService.get<PaymentProvider[]>(API_ENDPOINTS.PAYMENTS.PROVIDERS);

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to get supported providers');
    }

    return { success: true, data: response.data };
  } catch (error) {
    console.error('Error getting supported providers:', error);
    return { success: false, error: 'Failed to get supported providers' };
  }
};

// Global flag to prevent multiple payment initializations
let isPaymentInProgress = false;

/**
 * Initialize Razorpay payment (frontend-specific logic)
 */
export const initializeRazorpayPayment = async (sessionData: PaymentSessionData): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      // Prevent multiple payment initializations
      if (isPaymentInProgress) {
        console.warn('⚠️ Payment already in progress, ignoring duplicate request');
        reject(new Error('Payment already in progress'));
        return;
      }

      isPaymentInProgress = true;
      console.log('🔍 Initializing Razorpay payment...');

      // Reset flag when payment completes (success or failure)
      const resetPaymentFlag = () => {
        isPaymentInProgress = false;
      };

      // Try to open modal first, then fallback to redirect if needed
      const tryOpenModal = () => {
        try {
          if (typeof window === 'undefined' || !window.Razorpay) {
            throw new Error('Razorpay not available');
          }
          openRazorpayModal(
            sessionData,
            () => {
              resetPaymentFlag();
              resolve();
            },
            error => {
              resetPaymentFlag();
              reject(error);
            }
          );
        } catch (error) {
          console.warn('⚠️ Modal failed, trying redirect:', error);
          redirectToCheckout();
        }
      };

      const redirectToCheckout = () => {
        console.log('🔄 Redirecting to Razorpay checkout...');

        // Build checkout URL with proper parameter handling
        const params = new URLSearchParams();
        params.append('key', sessionData.key);
        params.append('amount', sessionData.amount.toString());
        params.append('currency', sessionData.currency);
        if (sessionData.name) params.append('name', sessionData.name);
        if (sessionData.description) params.append('description', sessionData.description);
        params.append('order_id', sessionData.order_id);

        // Add prefill data properly
        if (sessionData.prefill && typeof sessionData.prefill === 'object') {
          if (sessionData.prefill.name) params.append('prefill[name]', sessionData.prefill.name);
          if (sessionData.prefill.email) params.append('prefill[email]', sessionData.prefill.email);
          if (sessionData.prefill.contact)
            params.append('prefill[contact]', sessionData.prefill.contact);
        }

        if (sessionData.notes && typeof sessionData.notes === 'object') {
          try {
            params.append('notes', JSON.stringify(sessionData.notes));
          } catch (error) {
            console.warn('⚠️ Failed to stringify notes data:', error);
          }
        }

        if (sessionData.theme && typeof sessionData.theme === 'object') {
          try {
            params.append('theme', JSON.stringify(sessionData.theme));
          } catch (error) {
            console.warn('⚠️ Failed to stringify theme data:', error);
          }
        }

        if (sessionData.callback_url) {
          params.append('callback_url', sessionData.callback_url);
        }

        if (sessionData.cancel_url) {
          params.append('cancel_url', sessionData.cancel_url);
        }

        const checkoutUrl = `https://checkout.razorpay.com/v1/checkout.html?${params.toString()}`;
        console.log('🔍 Generated checkout URL:', checkoutUrl);

        // Try to open in new window first
        const newWindow = window.open(
          checkoutUrl,
          '_blank',
          'width=500,height=600,scrollbars=yes,resizable=yes'
        );

        if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
          // Popup blocked, redirect in same window
          console.log('⚠️ Popup blocked, redirecting in same window');
          if (
            window.confirm('Popup blocked. Click OK to continue to payment page in this window.')
          ) {
            window.location.href = checkoutUrl;
          } else {
            resetPaymentFlag();
            reject(new Error('Payment cancelled by user'));
          }
        } else {
          // Popup opened successfully
          console.log('✅ Checkout window opened successfully');
          resetPaymentFlag();
          resolve();
        }
      };

      // Check if Razorpay is loaded
      if (typeof window === 'undefined' || !window.Razorpay) {
        console.log('🔍 Razorpay not loaded, loading script...');
        // Load Razorpay script if not already loaded
        loadRazorpayScript()
          .then(() => {
            console.log('✅ Razorpay script loaded, trying modal...');
            tryOpenModal();
          })
          .catch(error => {
            console.error('❌ Failed to load Razorpay script:', error);
            redirectToCheckout();
          });

        // Add a timeout fallback - if script loading takes too long, redirect
        setTimeout(() => {
          if (typeof window === 'undefined' || !window.Razorpay) {
            console.warn('⚠️ Script loading taking too long, falling back to redirect');
            redirectToCheckout();
          }
        }, 300000); // 5 minute timeout
      } else {
        console.log('✅ Razorpay already loaded, trying modal...');
        tryOpenModal();
      }
    } catch (error) {
      console.error('❌ Error in initializeRazorpayPayment:', error);
      isPaymentInProgress = false;
      reject(error);
    }
  });
};

/**
 * Load Razorpay script (private helper)
 */
const loadRazorpayScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check if script is already loaded
    if (document.querySelector('script[src*="razorpay"]')) {
      // Check if Razorpay constructor is available
      if (typeof window !== 'undefined' && window.Razorpay) {
        console.log('✅ Razorpay script already loaded and constructor available');
        resolve();
        return;
      } else {
        console.log('⚠️ Razorpay script loaded but constructor not available, waiting...');
        // Wait for constructor to become available with multiple checks
        let attempts = 0;
        const maxAttempts = 20; // Increased max attempts
        const checkConstructor = () => {
          attempts++;
          if (typeof window !== 'undefined' && window.Razorpay) {
            console.log(`✅ Razorpay constructor available after ${attempts} attempts`);
            resolve();
          } else if (attempts >= maxAttempts) {
            console.error('❌ Razorpay constructor not available after maximum attempts');
            // Try to reload the script as a fallback
            console.log('🔄 Trying to reload Razorpay script...');
            const existingScript = document.querySelector('script[src*="razorpay"]');
            if (existingScript) {
              existingScript.remove();
            }
            // Wait a bit before reloading
            setTimeout(() => {
              loadRazorpayScript().then(resolve).catch(reject);
            }, 500);
          } else {
            setTimeout(checkConstructor, 300); // Increased delay
          }
        };
        checkConstructor();
        return;
      }
    }

    console.log('🔍 Loading Razorpay script...');
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = false; // Changed to synchronous loading
    script.crossOrigin = 'anonymous';

    script.onload = () => {
      console.log('✅ Razorpay script loaded successfully');
      // Wait for the constructor to be available with multiple checks
      let attempts = 0;
      const maxAttempts = 25; // Increased max attempts
      const checkConstructor = () => {
        attempts++;
        if (typeof window !== 'undefined' && window.Razorpay) {
          console.log(`✅ Razorpay constructor available after ${attempts} attempts`);
          resolve();
        } else if (attempts >= maxAttempts) {
          console.error('❌ Razorpay constructor not available after maximum attempts');
          // Try alternative loading method with different approach
          console.log('🔄 Trying alternative script loading method...');
          const alternativeScript = document.createElement('script');
          alternativeScript.src = 'https://checkout.razorpay.com/v1/checkout.js';
          alternativeScript.async = false;
          alternativeScript.onload = () => {
            // Try multiple times with longer delays
            let altAttempts = 0;
            const altMaxAttempts = 10;
            const altCheckConstructor = () => {
              altAttempts++;
              if (typeof window !== 'undefined' && window.Razorpay) {
                console.log(
                  `✅ Razorpay constructor available with alternative method after ${altAttempts} attempts`
                );
                resolve();
              } else if (altAttempts >= altMaxAttempts) {
                reject(new Error('Razorpay constructor not available after alternative loading'));
              } else {
                setTimeout(altCheckConstructor, 500); // Longer delay
              }
            };
            altCheckConstructor();
          };
          alternativeScript.onerror = () => {
            reject(new Error('Failed to load Razorpay script with alternative method'));
          };
          document.head.appendChild(alternativeScript);
        } else {
          setTimeout(checkConstructor, 300); // Increased delay
        }
      };
      checkConstructor();
    };

    script.onerror = () => {
      console.error('❌ Failed to load Razorpay script');
      reject(new Error('Failed to load Razorpay script'));
    };

    document.head.appendChild(script);
  });
};

/**
 * Open Razorpay modal (private helper)
 */
export function openRazorpayModal<T>(
  sessionData: PaymentSessionData,
  resolve: (data: PaymentVerificationResponse<T>) => void,
  reject: (error: Error) => void
): void {
  if (!sessionData.key) return reject(new Error('Razorpay key is required'));
  if (!sessionData.amount || sessionData.amount <= 0)
    return reject(new Error('Valid amount is required'));
  if (!sessionData.order_id) return reject(new Error('Order ID is required'));

  const options: RazorpayOptions = {
    key: sessionData.key,
    amount: sessionData.amount,
    currency: sessionData.currency || 'INR',
    name: sessionData.name || 'Skira Enterprise',
    description: sessionData.description || 'Payment',
    order_id: sessionData.order_id,
    handler: (response: PaymentSuccessResponse) => {
      console.log('✅ Payment response:', response);

      // Get current user data from auth store
      const currentUser = useAuthStore.getState().user;

      handlePaymentSuccess<T>({
        paymentId: response.razorpay_payment_id,
        signature: response.razorpay_signature,
        sessionId: sessionData.sessionId,
        organizationId: currentUser?.organizationId || sessionData.organizationId || '',
        userId: currentUser?.id || sessionData.userId || '',
      })
        .then(result => {
          if (result.success) resolve(result);
          else reject(new Error(result.error || 'Payment verification failed'));
        })
        .catch(err => reject(err as Error));
    },
    modal: {
      ondismiss: () => reject(new Error('Payment cancelled by user')),
      confirm_close: true,
      escape: false,
      handleback: true,
    },
    prefill: sessionData.prefill,
    notes: {
      ...sessionData.notes,
      source: 'Skira Enterprise',
      payment_type: 'subscription',
    },
    theme: sessionData.theme,
    callback_url: sessionData.callback_url,
    cancel_url: sessionData.cancel_url,
  };

  try {
    if (typeof window === 'undefined' || !window.Razorpay) {
      throw new Error('Razorpay constructor not available');
    }
    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (error) {
    reject(error as Error);
  }
}

// Export all functions as a service object (following the pattern)
export const frontendPaymentService = {
  createCheckoutSession,
  verifyPayment,
  handlePaymentSuccess,
  getPaymentHealth,
  getSupportedProviders,
  initializeRazorpayPayment,
};
