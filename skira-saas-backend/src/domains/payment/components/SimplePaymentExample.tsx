import React, { useState } from 'react';
import { frontendPaymentService } from '../services/frontend-payment.service';

/**
 * Simple Payment Example Component
 * Demonstrates the fixed Razorpay integration
 */
export const SimplePaymentExample: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handlePayment = async () => {
    setLoading(true);
    setMessage('');

    try {
      // Get access token from localStorage or your auth system
      const accessToken = localStorage.getItem('accessToken') || 'your_access_token_here';
      
      // Create a new service instance with the access token
      const paymentService = new (frontendPaymentService.constructor as any)(
        '/api/enterprise/payments',
        accessToken
      );

      console.log('🔍 Creating checkout session...');
      
      // Step 1: Create checkout session
      const sessionData = await paymentService.createCheckoutSession({
        planId: 'enterprise_monthly',
        organizationId: 'cmer60nes0003ut90ltzsf5ij',
        userId: 'cmeprdbma000lpk012erpxe63',
        customerData: {
          name: 'Ramnaryan Mandal',
          email: 'ramanrayan847230@gmail.com',
          phone: '+916352396301'
        },
        successUrl: `${window.location.origin}/payment-return`,
        cancelUrl: `${window.location.origin}/dashboard/billing`
      });

      console.log('✅ Checkout session created:', sessionData);
      setMessage('Checkout session created successfully! Opening payment modal...');

      // Step 2: Initialize Razorpay payment
      console.log('🔍 Initializing Razorpay payment...');
      await paymentService.initializeRazorpayPayment(sessionData);
      
      console.log('✅ Payment completed successfully');
      setMessage('Payment completed successfully!');

    } catch (error: any) {
      console.error('❌ Payment failed:', error);
      
      if (error.message === 'Payment cancelled by user') {
        setMessage('Payment was cancelled by the user.');
      } else {
        setMessage(`Payment failed: ${error.message || 'Unknown error occurred'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto' }}>
      <h2>Razorpay Payment Test</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>Test Details:</h3>
        <ul>
          <li><strong>Plan:</strong> Enterprise Monthly</li>
          <li><strong>Amount:</strong> ₹1,179</li>
          <li><strong>Customer:</strong> Ramnaryan Mandal</li>
          <li><strong>Email:</strong> ramanrayan847230@gmail.com</li>
        </ul>
      </div>

      <button
        onClick={handlePayment}
        disabled={loading}
        style={{
          padding: '12px 24px',
          fontSize: '16px',
          fontWeight: 'bold',
          backgroundColor: loading ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: loading ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        {loading && (
          <div style={{
            width: '16px',
            height: '16px',
            border: '2px solid transparent',
            borderTop: '2px solid white',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
        )}
        {loading ? 'Processing...' : 'Pay ₹1,179'}
      </button>

      {message && (
        <div style={{
          marginTop: '20px',
          padding: '12px',
          borderRadius: '8px',
          backgroundColor: message.includes('success') ? '#d4edda' : '#f8d7da',
          color: message.includes('success') ? '#155724' : '#721c24',
          border: `1px solid ${message.includes('success') ? '#c3e6cb' : '#f5c6cb'}`
        }}>
          {message}
        </div>
      )}

      <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        <h4>Test Card Details:</h4>
        <ul>
          <li><strong>Card Number:</strong> 4111 1111 1111 1111</li>
          <li><strong>Expiry:</strong> Any future date</li>
          <li><strong>CVV:</strong> Any 3 digits</li>
          <li><strong>Name:</strong> Any name</li>
        </ul>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default SimplePaymentExample;
