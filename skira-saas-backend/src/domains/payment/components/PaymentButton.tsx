import React, { useState } from 'react';
import { frontendPaymentService } from '../services/frontend-payment.service';

interface PaymentButtonProps {
  planId: string;
  organizationId: string;
  userId: string;
  customerData?: {
    name: string;
    email: string;
    phone?: string;
  };
  accessToken: string;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export const PaymentButton: React.FC<PaymentButtonProps> = ({
  planId,
  organizationId,
  userId,
  customerData,
  accessToken,
  onSuccess,
  onError,
  onCancel,
  className = '',
  children = 'Pay Now'
}) => {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    
    try {
      // Create a new service instance with the access token
      const paymentService = new (frontendPaymentService.constructor as any)(
        '/api/enterprise/payments',
        accessToken
      );

      // Step 1: Create checkout session
      console.log('🔍 Creating checkout session...');
      const sessionData = await paymentService.createCheckoutSession({
        planId,
        organizationId,
        userId,
        customerData,
        successUrl: `${window.location.origin}/payment-return`,
        cancelUrl: `${window.location.origin}/dashboard/billing`,
      });

      console.log('✅ Checkout session created:', sessionData);

      // Step 2: Initialize Razorpay payment
      console.log('🔍 Initializing Razorpay payment...');
      await paymentService.initializeRazorpayPayment(sessionData);
      
      console.log('✅ Payment completed successfully');
      onSuccess?.({ message: 'Payment completed successfully' });

    } catch (error: any) {
      console.error('❌ Payment failed:', error);
      
      if (error.message === 'Payment cancelled by user') {
        onCancel?.();
      } else {
        onError?.(error.message || 'Payment failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className={`payment-button ${className} ${loading ? 'loading' : ''}`}
    >
      {loading ? (
        <>
          <span className="spinner"></span>
          Processing...
        </>
      ) : (
        children
      )}
    </button>
  );
};

// CSS styles for the payment button
const styles = `
  .payment-button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 24px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  }

  .payment-button:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
  }

  .payment-button:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
  }

  .payment-button.loading {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  .spinner {
    width: 16px;
    height: 16px;
    border: 2px solid transparent;
    border-top: 2px solid white;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

export default PaymentButton;
