# Razorpay Payment Integration Guide

## Complete Payment Flow After Successful Payment

### 1. Frontend Payment Success Handler

After a successful Razorpay payment, the frontend needs to handle the success callback and verify the payment with the backend.

```javascript
// paymentService.js
class PaymentService {
  constructor() {
    this.baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';
  }

  /**
   * Handle Razorpay payment success
   * This function should be called after successful payment
   */
  async handlePaymentSuccess(paymentResponse, sessionData) {
    try {
      const { razorpay_payment_id, razorpay_signature, razorpay_order_id } = paymentResponse;
      
      // Verify payment with backend
      const response = await fetch(`${this.baseUrl}/enterprise/payments/success`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`,
        },
        body: JSON.stringify({
          paymentId: razorpay_payment_id,
          signature: razorpay_signature,
          sessionId: sessionData.sessionId,
          organizationId: sessionData.organizationId,
          userId: sessionData.userId,
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Payment verified successfully
        this.handlePaymentSuccessUI(result.data);
        return result.data;
      } else {
        // Payment verification failed
        this.handlePaymentError(result.message);
        throw new Error(result.message);
      }
    } catch (error) {
      console.error('Payment verification failed:', error);
      this.handlePaymentError('Payment verification failed. Please contact support.');
      throw error;
    }
  }

  /**
   * Handle successful payment UI updates
   */
  handlePaymentSuccessUI(data) {
    // Show success message
    this.showSuccessMessage('Payment successful! Your subscription is now active.');
    
    // Update user subscription status
    this.updateUserSubscription(data.subscription);
    
    // Redirect to dashboard or success page
    this.redirectToSuccessPage(data);
    
    // Send analytics event
    this.trackPaymentSuccess(data);
  }

  /**
   * Handle payment error
   */
  handlePaymentError(message) {
    // Show error message
    this.showErrorMessage(message);
    
    // Redirect to payment page for retry
    this.redirectToPaymentPage();
  }

  /**
   * Update user subscription in app state
   */
  updateUserSubscription(subscription) {
    // Update Redux store or context
    store.dispatch({
      type: 'UPDATE_SUBSCRIPTION',
      payload: subscription
    });
    
    // Update local storage
    localStorage.setItem('userSubscription', JSON.stringify(subscription));
  }

  /**
   * Redirect to success page
   */
  redirectToSuccessPage(data) {
    const successUrl = `/payment-success?subscriptionId=${data.subscription.id}&plan=${data.subscription.plan.name}`;
    window.location.href = successUrl;
  }

  /**
   * Track payment success for analytics
   */
  trackPaymentSuccess(data) {
    // Google Analytics
    gtag('event', 'purchase', {
      transaction_id: data.payment.paymentId,
      value: data.payment.amount / 100, // Convert from paise to rupees
      currency: data.payment.currency,
      items: [{
        item_id: data.subscription.planId,
        item_name: data.subscription.plan.name,
        price: data.payment.amount / 100,
        quantity: 1
      }]
    });
  }
}
```

### 2. React Component Integration

```jsx
// PaymentSuccessHandler.jsx
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PaymentService } from '../services/paymentService';

const PaymentSuccessHandler = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successData, setSuccessData] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const paymentService = new PaymentService();

  useEffect(() => {
    handlePaymentSuccess();
  }, []);

  const handlePaymentSuccess = async () => {
    try {
      // Get payment response from URL params or localStorage
      const urlParams = new URLSearchParams(location.search);
      const paymentResponse = {
        razorpay_payment_id: urlParams.get('razorpay_payment_id'),
        razorpay_signature: urlParams.get('razorpay_signature'),
        razorpay_order_id: urlParams.get('razorpay_order_id'),
      };

      // Get session data from localStorage
      const sessionData = JSON.parse(localStorage.getItem('paymentSession'));

      if (!paymentResponse.razorpay_payment_id || !sessionData) {
        throw new Error('Payment data not found');
      }

      // Verify payment with backend
      const result = await paymentService.handlePaymentSuccess(paymentResponse, sessionData);
      
      setSuccessData(result);
      setLoading(false);

      // Clear session data
      localStorage.removeItem('paymentSession');

    } catch (error) {
      console.error('Payment success handling failed:', error);
      setError(error.message);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="payment-success-loading">
        <div className="spinner"></div>
        <p>Verifying your payment...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="payment-error">
        <h2>Payment Verification Failed</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/billing')}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="payment-success">
      <div className="success-icon">✅</div>
      <h1>Payment Successful!</h1>
      <p>Your subscription is now active.</p>
      
      {successData && (
        <div className="subscription-details">
          <h3>Subscription Details</h3>
          <p><strong>Plan:</strong> {successData.subscription.plan.name}</p>
          <p><strong>Status:</strong> {successData.subscription.status}</p>
          <p><strong>Amount:</strong> ₹{successData.payment.amount / 100}</p>
          <p><strong>Payment ID:</strong> {successData.payment.paymentId}</p>
        </div>
      )}

      <div className="next-steps">
        <h3>What's Next?</h3>
        <ul>
          <li>✅ Your subscription is now active</li>
          <li>🚀 You can start using premium features</li>
          <li>📧 Check your email for confirmation</li>
          <li>💳 Billing will occur monthly</li>
        </ul>
      </div>

      <div className="action-buttons">
        <button 
          className="primary-button"
          onClick={() => navigate('/dashboard')}
        >
          Go to Dashboard
        </button>
        <button 
          className="secondary-button"
          onClick={() => navigate('/billing')}
        >
          View Billing
        </button>
      </div>
    </div>
  );
};

export default PaymentSuccessHandler;
```

### 3. Razorpay Integration in Checkout

```javascript
// checkout.js
class RazorpayCheckout {
  constructor() {
    this.paymentService = new PaymentService();
  }

  /**
   * Initialize Razorpay checkout
   */
  async initializeCheckout(sessionData) {
    try {
      // Store session data for payment success handling
      localStorage.setItem('paymentSession', JSON.stringify(sessionData));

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
        handler: (response) => {
          this.handlePaymentSuccess(response, sessionData);
        },
        modal: {
          ondismiss: () => {
            this.handlePaymentCancel();
          }
        }
      };

      const rzp = new Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error('Failed to initialize checkout:', error);
      this.handlePaymentError('Failed to initialize payment. Please try again.');
    }
  }

  /**
   * Handle successful payment
   */
  async handlePaymentSuccess(response, sessionData) {
    try {
      // Show loading state
      this.showLoadingState('Processing your payment...');

      // Verify payment with backend
      const result = await this.paymentService.handlePaymentSuccess(response, sessionData);

      // Hide loading state
      this.hideLoadingState();

      // Redirect to success page
      window.location.href = `/payment-success?paymentId=${response.razorpay_payment_id}`;

    } catch (error) {
      this.hideLoadingState();
      this.handlePaymentError('Payment verification failed. Please contact support.');
    }
  }

  /**
   * Handle payment cancellation
   */
  handlePaymentCancel() {
    // Clear session data
    localStorage.removeItem('paymentSession');
    
    // Show cancellation message
    this.showMessage('Payment was cancelled. You can try again anytime.');
    
    // Redirect to billing page
    setTimeout(() => {
      window.location.href = '/billing';
    }, 2000);
  }

  /**
   * Handle payment error
   */
  handlePaymentError(message) {
    // Clear session data
    localStorage.removeItem('paymentSession');
    
    // Show error message
    this.showErrorMessage(message);
    
    // Redirect to billing page after delay
    setTimeout(() => {
      window.location.href = '/billing';
    }, 3000);
  }
}
```

### 4. Backend Webhook Handling

The backend automatically handles webhooks from Razorpay to update subscription status:

```javascript
// Webhook events handled automatically:
// - subscription.activated
// - subscription.charged  
// - subscription.halted
// - subscription.cancelled
// - subscription.completed
// - subscription.updated
```

### 5. Complete Flow Summary

1. **User initiates payment** → Frontend creates checkout session
2. **Razorpay checkout opens** → User completes payment
3. **Payment success callback** → Frontend receives payment response
4. **Payment verification** → Frontend calls `/api/enterprise/payments/success`
5. **Backend verification** → Verifies payment with Razorpay
6. **Subscription creation** → Creates/updates subscription in database
7. **Success response** → Returns subscription details to frontend
8. **UI updates** → Frontend shows success page and updates app state
9. **Webhook processing** → Backend receives webhook from Razorpay (async)

### 6. Error Handling

```javascript
// Common error scenarios and handling:

// 1. Payment verification failed
if (!verificationResult.success) {
  // Show error message
  // Redirect to payment page for retry
  // Log error for debugging
}

// 2. Session expired
if (!sessionData) {
  // Show session expired message
  // Redirect to billing page
  // Clear any stored data
}

// 3. Network errors
catch (error) {
  // Show network error message
  // Provide retry option
  // Log error for debugging
}

// 4. Duplicate payment
if (existingSubscription) {
  // Show already subscribed message
  // Redirect to dashboard
  // Don't create duplicate subscription
}
```

### 7. Testing

```javascript
// Test payment flow with Razorpay test cards:
// - Success: 4111 1111 1111 1111
// - Failure: 4000 0000 0000 0002
// - 3D Secure: 4000 0000 0000 0002

// Test webhook events using Razorpay dashboard
// - Send test webhook events
// - Verify subscription status updates
// - Check database records
```

This complete integration ensures a robust payment flow with proper error handling, user feedback, and backend verification.
