import React, { useState } from 'react';
import { frontendPaymentService } from '../services/frontend-payment.service';
import { useAuthStore } from '@/store/authStore';

export const SimplePaymentExample: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { user } = useAuthStore();

  const handlePayment = async () => {
    // Prevent multiple clicks
    if (loading) {
      console.warn('⚠️ Payment already in progress, ignoring click');
      return;
    }
    
    setLoading(true);
    setMessage('');
    
    try {
      // Use authenticated user data
      const currentUser = user;
      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      if (!currentUser.organizationId) {
        throw new Error('Organization ID not found');
      }

      console.log('🔍 Creating checkout session...');
      console.log('🔍 Using user data:', {
        userId: currentUser.id,
        organizationId: currentUser.organizationId,
        customerData: {
          name: currentUser.name || '',
          email: currentUser.email || '',
          phone: currentUser.mobileNumber || currentUser.mobile || '',
        },
        planId: 'plan_pro', // Using the correct plan ID
      });
      
      const sessionData = await frontendPaymentService.createCheckoutSession({
        planId: 'plan_pro', // Using the correct plan ID from available plans
        organizationId: currentUser.organizationId,
        userId: currentUser.id,
        customerData: {
          name: currentUser.name || 'Ramnaryan Mandal',
          email: currentUser.email || 'ramanrayan847230@gmail.com',
          phone: currentUser.mobileNumber || currentUser.mobile || '6352396301',
        },
        successUrl: `${window.location.origin}/payment-success`,
        cancelUrl: `${window.location.origin}/dashboard/billing?canceled=true`,
      });

      if (!sessionData.success || !sessionData.data) {
        throw new Error(sessionData.error || 'Failed to create checkout session');
      }

      console.log('✅ Checkout session created:', sessionData.data);
      setMessage('Checkout session created successfully! Opening payment modal...');
      
      console.log('🔍 Initializing Razorpay payment...');
      await frontendPaymentService.initializeRazorpayPayment(sessionData.data);
      
      console.log('✅ Payment completed successfully');
      setMessage('Payment completed successfully!');
    } catch (error: unknown) {
      console.error('❌ Payment failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Payment failed';
      if (errorMessage === 'Payment already in progress') {
        setMessage('Payment already in progress, please wait...');
      } else {
        setMessage(`Payment failed: ${errorMessage}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <button
        onClick={handlePayment}
        disabled={loading}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Processing...' : 'Test Payment - Pro Plan (₹999)'}
      </button>

      {message && (
        <div className={`p-3 rounded-lg text-sm ${
          message.includes('failed') 
            ? 'bg-red-100 text-red-800 border border-red-200' 
            : 'bg-green-100 text-green-800 border border-green-200'
        }`}>
          {message}
        </div>
      )}

      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Test Card Details:</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p><strong>Card Number:</strong> 4111 1111 1111 1111</p>
          <p><strong>Expiry:</strong> Any future date</p>
          <p><strong>CVV:</strong> Any 3 digits</p>
          <p><strong>Name:</strong> Any name</p>
        </div>
      </div>
    </div>
  );
};

export default SimplePaymentExample;
