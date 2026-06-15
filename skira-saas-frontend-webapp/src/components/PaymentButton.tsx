import React, { useState } from 'react';
import { frontendPaymentService } from '../services/frontend-payment.service';
import { useAuthStore } from '@/store/authStore';

interface PaymentButtonProps {
  planId: string;
  organizationId?: string;
  userId?: string;
  customerData?: {
    name: string;
    email: string;
    phone?: string;
  };
  accessToken?: string;
  onSuccess?: (data: Record<string, unknown>) => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
  className?: string;
  children: React.ReactNode;
}

export const PaymentButton: React.FC<PaymentButtonProps> = ({
  planId,
  organizationId,
  userId,
  customerData,
  onSuccess,
  onError,
  onCancel,
  className = '',
  children,
}) => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();

  const handlePayment = async () => {
    // Prevent multiple clicks
    if (loading) {
      console.warn('⚠️ Payment already in progress, ignoring click');
      return;
    }
    
    setLoading(true);
    try {
      // Use authenticated user data if not provided
      const currentUser = user;
      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      const finalOrganizationId = organizationId || currentUser.organizationId;
      const finalUserId = userId || currentUser.id;
      const finalCustomerData = customerData || {
        name: currentUser.name || 'ramnarayan Mand',
        email: currentUser.email || 'ramnarayan847230@gmail.com',
        phone: currentUser.mobileNumber || currentUser.mobile || '6352396301',
      };

      if (!finalOrganizationId) {
        throw new Error('Organization ID not found');
      }

      console.log('🔍 Creating checkout session...');
      console.log('🔍 Using user data:', {
        userId: finalUserId,
        organizationId: finalOrganizationId,
        customerData: finalCustomerData,
        planId: planId,
      });
      
      const sessionData = await frontendPaymentService.createCheckoutSession({
        planId,
        organizationId: finalOrganizationId,
        userId: finalUserId,
        customerData: finalCustomerData,
        successUrl: `${window.location.origin}/payment-success`,
        cancelUrl: `${window.location.origin}/dashboard/billing?canceled=true`,
      });

      if (!sessionData.success || !sessionData.data) {
        throw new Error(sessionData.error || 'Failed to create checkout session');
      }

      console.log('✅ Checkout session created:', sessionData.data);
      
      console.log('🔍 Initializing Razorpay payment...');
      await frontendPaymentService.initializeRazorpayPayment(sessionData.data);
      
      console.log('✅ Payment completed successfully');
      onSuccess?.({ message: 'Payment completed successfully' });
    } catch (error: unknown) {
      console.error('❌ Payment failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Payment failed';
      if (errorMessage === 'Payment cancelled by user') {
        onCancel?.();
      } else if (errorMessage === 'Payment already in progress') {
        // Don't show error for duplicate requests
        console.log('ℹ️ Payment already in progress, ignoring duplicate request');
      } else {
        onError?.(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className={`relative overflow-hidden rounded-lg px-6 py-3 text-white font-medium transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
        </div>
      )}
      <span className={loading ? 'opacity-0' : 'opacity-100'}>
        {children}
      </span>
    </button>
  );
};

export default PaymentButton;
