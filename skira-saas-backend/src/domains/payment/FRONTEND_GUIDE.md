# Enterprise Payment System - Frontend Integration Guide

Quick reference guide for frontend developers integrating with the Enterprise Payment System.

## 🚀 Quick Integration

### 1. Setup Payment Provider

```typescript
// Setup Razorpay for your organization
const setupPaymentProvider = async () => {
  const response = await fetch('/api/enterprise/payments/setup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({
      provider: 'razorpay',
      organizationId: 'your_org_id',
      config: {
        keyId: 'rzp_test_xxxxxxxx',
        keySecret: 'xxxxxxxxxxxxxxxx',
        webhookSecret: 'webhook_secret_key'
      }
    })
  });

  const result = await response.json();
  console.log('Provider setup:', result);
};
```

### 2. Create Checkout Session

```typescript
// Create a payment checkout session
const createCheckoutSession = async (planId: string) => {
  const response = await fetch('/api/enterprise/payments/checkout/create-session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({
      planId,
      billingCycle: 'monthly',
      organizationId: 'your_org_id',
      userId: 'your_user_id',
      customerData: {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+919876543210'
      }
    })
  });

  const { data } = await response.json();
  return data;
};
```

### 3. Initialize Razorpay Checkout

```typescript
// Initialize and open Razorpay checkout
const initializeRazorpayCheckout = (sessionData: any) => {
  const options = {
    key: sessionData.key,
    amount: sessionData.amount,
    currency: sessionData.currency,
    name: sessionData.name,
    description: sessionData.description,
    order_id: sessionData.order_id,
    handler: function (response: any) {
      // Handle payment success
      handlePaymentSuccess(response, sessionData.sessionId);
    },
    prefill: sessionData.prefill,
    theme: sessionData.theme,
    modal: {
      ondismiss: function() {
        console.log('Payment modal closed');
      }
    }
  };

  const rzp = new (window as any).Razorpay(options);
  rzp.open();
};
```

### 4. Handle Payment Success

```typescript
// Handle successful payment
const handlePaymentSuccess = async (response: any, sessionId: string) => {
  try {
    const result = await fetch('/api/enterprise/payments/success', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify({
        paymentId: response.razorpay_payment_id,
        signature: response.razorpay_signature,
        sessionId,
        organizationId: 'your_org_id',
        userId: 'your_user_id'
      })
    });

    const { data } = await result.json();
    
    if (data.isNewSubscription) {
      console.log('New subscription created:', data.subscription);
      // Redirect to success page or show success message
    } else {
      console.log('Existing subscription found:', data.subscription);
    }
  } catch (error) {
    console.error('Payment verification failed:', error);
  }
};
```

## 🔧 React Component Example

```tsx
import React, { useState } from 'react';

interface PaymentProps {
  planId: string;
  organizationId: string;
  userId: string;
  accessToken: string;
}

const PaymentComponent: React.FC<PaymentProps> = ({
  planId,
  organizationId,
  userId,
  accessToken
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      // 1. Create checkout session
      const sessionData = await createCheckoutSession(planId);
      
      // 2. Initialize Razorpay
      initializeRazorpayCheckout(sessionData);
    } catch (err) {
      setError('Failed to create payment session');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-component">
      <button 
        onClick={handlePayment}
        disabled={loading}
        className="payment-button"
      >
        {loading ? 'Processing...' : 'Pay Now'}
      </button>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
    </div>
  );
};

export default PaymentComponent;
```

## 📱 Next.js API Route Example

```typescript
// pages/api/payments/create-session.ts
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { planId, organizationId, userId } = req.body;

    // Forward request to backend
    const response = await fetch(`${process.env.BACKEND_URL}/api/enterprise/payments/checkout/create-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${req.headers.authorization}`
      },
      body: JSON.stringify({
        planId,
        organizationId,
        userId,
        customerData: req.body.customerData
      })
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create payment session' 
    });
  }
}
```

## 🎯 Vue.js Component Example

```vue
<template>
  <div class="payment-component">
    <button 
      @click="handlePayment"
      :disabled="loading"
      class="payment-button"
    >
      {{ loading ? 'Processing...' : 'Pay Now' }}
    </button>
    
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'PaymentComponent',
  props: {
    planId: {
      type: String,
      required: true
    },
    organizationId: {
      type: String,
      required: true
    },
    userId: {
      type: String,
      required: true
    },
    accessToken: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      loading: false,
      error: null
    };
  },
  methods: {
    async handlePayment() {
      this.loading = true;
      this.error = null;

      try {
        const sessionData = await this.createCheckoutSession();
        this.initializeRazorpayCheckout(sessionData);
      } catch (err) {
        this.error = 'Failed to create payment session';
        console.error(err);
      } finally {
        this.loading = false;
      }
    },

    async createCheckoutSession() {
      const response = await fetch('/api/enterprise/payments/checkout/create-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.accessToken}`
        },
        body: JSON.stringify({
          planId: this.planId,
          organizationId: this.organizationId,
          userId: this.userId
        })
      });

      const { data } = await response.json();
      return data;
    },

    initializeRazorpayCheckout(sessionData) {
      const options = {
        key: sessionData.key,
        amount: sessionData.amount,
        currency: sessionData.currency,
        name: sessionData.name,
        description: sessionData.description,
        order_id: sessionData.order_id,
        handler: (response) => {
          this.handlePaymentSuccess(response, sessionData.sessionId);
        },
        prefill: sessionData.prefill,
        theme: sessionData.theme
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    },

    async handlePaymentSuccess(response, sessionId) {
      try {
        const result = await fetch('/api/enterprise/payments/success', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.accessToken}`
          },
          body: JSON.stringify({
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
            sessionId,
            organizationId: this.organizationId,
            userId: this.userId
          })
        });

        const { data } = await result.json();
        this.$emit('payment-success', data);
      } catch (error) {
        this.error = 'Payment verification failed';
        console.error(error);
      }
    }
  }
};
</script>
```

## 🔍 Error Handling

```typescript
// Comprehensive error handling
const handlePaymentError = (error: any) => {
  switch (error.code) {
    case 'PAYMENT_FAILED':
      return 'Payment was unsuccessful. Please try again.';
    
    case 'SESSION_EXPIRED':
      return 'Payment session expired. Please create a new session.';
    
    case 'INVALID_SIGNATURE':
      return 'Payment verification failed. Please contact support.';
    
    case 'PROVIDER_NOT_CONFIGURED':
      return 'Payment provider not configured. Please contact administrator.';
    
    default:
      return 'An unexpected error occurred. Please try again.';
  }
};

// Usage in component
try {
  await handlePayment();
} catch (error) {
  const errorMessage = handlePaymentError(error);
  setError(errorMessage);
}
```

## 📊 Payment Status Tracking

```typescript
// Track payment status
const trackPaymentStatus = async (sessionId: string) => {
  const response = await fetch(`/api/enterprise/payments/debug/sessions`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  const { data } = await response.json();
  const session = data.sessions.find((s: any) => s.sessionId === sessionId);
  
  return session?.status || 'unknown';
};

// Poll for payment status
const pollPaymentStatus = async (sessionId: string, maxAttempts = 10) => {
  for (let i = 0; i < maxAttempts; i++) {
    const status = await trackPaymentStatus(sessionId);
    
    if (status === 'completed') {
      return 'success';
    } else if (status === 'failed') {
      return 'failed';
    }
    
    // Wait 2 seconds before next poll
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  return 'timeout';
};
```

## 🎨 Styling Examples

```css
/* Payment button styles */
.payment-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.payment-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.payment-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* Error message styles */
.error-message {
  background: #fee;
  color: #c53030;
  padding: 12px;
  border-radius: 6px;
  margin-top: 12px;
  border: 1px solid #feb2b2;
  font-size: 14px;
}

/* Loading spinner */
.loading-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-radius: 50%;
  border-top-color: transparent;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
```

## 🔧 Configuration

### Environment Variables

```bash
# Frontend environment variables
NEXT_PUBLIC_BACKEND_URL=http://localhost:8080
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
NEXT_PUBLIC_APP_NAME=Skira Enterprise
```

### TypeScript Types

```typescript
// payment.types.ts
export interface PaymentSession {
  sessionId: string;
  order_id: string;
  amount: number;
  currency: string;
  key: string;
  name: string;
  description: string;
  prefill: {
    name?: string;
    email?: string;
    phone?: string;
  };
  theme: {
    color: string;
  };
}

export interface PaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface PaymentSuccessData {
  subscription: {
    id: string;
    status: string;
    planId: string;
  };
  payment: {
    paymentId: string;
    status: string;
    amount: number;
  };
  isNewSubscription: boolean;
}
```

## 🚀 Best Practices

1. **Always verify payments server-side** - Never trust client-side payment data
2. **Handle all error cases** - Provide meaningful error messages to users
3. **Implement proper loading states** - Show loading indicators during payment processing
4. **Use TypeScript** - Define proper types for payment data
5. **Test thoroughly** - Test with both success and failure scenarios
6. **Monitor payments** - Implement logging and monitoring for payment events
7. **Secure token handling** - Never expose sensitive tokens in client-side code
8. **Graceful degradation** - Handle cases where payment providers are unavailable

## 📞 Support

For integration support:
- Check the [main documentation](./README.md)
- Review [API documentation](./docs/api/)
- Contact the backend team for technical issues
