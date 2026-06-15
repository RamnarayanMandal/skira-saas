# 🔧 Razorpay Payment Integration Fix Guide

## 🚨 Issues Identified

Based on your logs, the main issues are:

1. **Backend returning script URL instead of checkout URL**
2. **Frontend popup blocking**
3. **Manual URL construction instead of proper Razorpay integration**
4. **Missing proper error handling**

## ✅ Solutions Implemented

### 1. Backend Fixes

#### Fixed `createRazorpayCheckoutSession` method:
- Removed incorrect `checkoutUrl` field
- Added proper `callback_url` and `cancel_url` parameters
- Improved error handling

#### Updated Response Structure:
```typescript
{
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
  callback_url: string;
  cancel_url: string;
}
```

### 2. Frontend Service (`frontend-payment.service.ts`)

#### Key Features:
- ✅ Proper Razorpay script loading
- ✅ Modal-based payment (no popup blocking)
- ✅ Comprehensive error handling
- ✅ Promise-based payment flow
- ✅ Automatic script loading if not present

#### Usage:
```typescript
import { frontendPaymentService } from './services/frontend-payment.service';

// Create service instance
const paymentService = new FrontendPaymentService('/api/enterprise/payments', accessToken);

// Create checkout session
const sessionData = await paymentService.createCheckoutSession({
  planId: 'your_plan_id',
  organizationId: 'your_org_id',
  userId: 'your_user_id',
  customerData: {
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890'
  }
});

// Initialize payment
await paymentService.initializeRazorpayPayment(sessionData);
```

### 3. React Component (`PaymentButton.tsx`)

#### Features:
- ✅ Ready-to-use React component
- ✅ Loading states
- ✅ Error handling
- ✅ Success/cancel callbacks
- ✅ Beautiful UI with animations

#### Usage:
```tsx
import { PaymentButton } from './components/PaymentButton';

<PaymentButton
  planId="enterprise_monthly"
  organizationId="cmer60nes0003ut90ltzsf5ij"
  userId="cmeprdbma000lpk012erpxe63"
  customerData={{
    name: "Ramnaryan Mandal",
    email: "ramanrayan847230@gmail.com",
    phone: "+916352396301"
  }}
  accessToken={yourAccessToken}
  onSuccess={(data) => console.log('Payment successful:', data)}
  onError={(error) => console.error('Payment failed:', error)}
  onCancel={() => console.log('Payment cancelled')}
>
  Subscribe to Pro Plan
</PaymentButton>
```

## 🔄 Complete Payment Flow

### 1. Frontend Initiates Payment
```typescript
// User clicks payment button
const handlePayment = async () => {
  try {
    // Step 1: Create checkout session
    const sessionData = await paymentService.createCheckoutSession({
      planId: 'enterprise_monthly',
      organizationId: 'cmer60nes0003ut90ltzsf5ij',
      userId: 'cmeprdbma000lpk012erpxe63',
      customerData: {
        name: 'Ramnaryan Mandal',
        email: 'ramanrayan847230@gmail.com',
        phone: '+916352396301'
      }
    });

    // Step 2: Initialize Razorpay modal
    await paymentService.initializeRazorpayPayment(sessionData);
  } catch (error) {
    console.error('Payment failed:', error);
  }
};
```

### 2. Backend Creates Session
```typescript
// POST /api/enterprise/payments/checkout/create-session
{
  "planId": "enterprise_monthly",
  "organizationId": "cmer60nes0003ut90ltzsf5ij",
  "userId": "cmeprdbma000lpk012erpxe63",
  "customerData": {
    "name": "Ramnaryan Mandal",
    "email": "ramanrayan847230@gmail.com",
    "phone": "+916352396301"
  }
}

// Response
{
  "success": true,
  "data": {
    "sessionId": "sess_1756274840342_r4g42kakd",
    "order_id": "order_RAFohYRQK7wjWp",
    "amount": 117900,
    "currency": "INR",
    "key": "rzp_test_Jj8TOygQC4jRIC",
    "name": "Skira Enterprise",
    "description": "Pro Subscription",
    "prefill": {
      "name": "Ramnaryan Mandal",
      "email": "ramanrayan847230@gmail.com",
      "contact": "+916352396301"
    },
    "notes": {
      "organizationId": "cmer60nes0003ut90ltzsf5ij",
      "userId": "cmeprdbma000lpk012erpxe63",
      "sessionId": "sess_1756274840342_r4g42kakd"
    },
    "theme": {
      "color": "#3399cc"
    },
    "callback_url": "http://localhost:5173/payment-return",
    "cancel_url": "http://localhost:5173/dashboard/billing"
  }
}
```

### 3. Razorpay Modal Opens
- ✅ No popup blocking (uses modal)
- ✅ Proper integration with Razorpay SDK
- ✅ Automatic script loading

### 4. Payment Success Handling
```typescript
// Frontend handles payment success
const handlePaymentSuccess = async (response, sessionId) => {
  try {
    const result = await paymentService.handlePaymentSuccess(response, sessionId);
    console.log('Payment verified:', result);
    // Redirect to success page
  } catch (error) {
    console.error('Payment verification failed:', error);
  }
};
```

## 🛠️ Environment Variables

Make sure these are set in your `.env` file:

```env
# Razorpay Configuration
RAZORPAY_KEY_ID=rzp_test_Jj8TOygQC4jRIC
RAZORPAY_KEY_SECRET=your_razorpay_secret_key
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

# Frontend URL (for callback URLs)
FRONTEND_URL=http://localhost:5173
```

## 🧪 Testing

### 1. Test Card Details (Razorpay Test Mode)
```
Card Number: 4111 1111 1111 1111
Expiry: Any future date
CVV: Any 3 digits
Name: Any name
```

### 2. Test UPI
```
UPI ID: success@razorpay
```

### 3. Test Net Banking
```
Bank: Any test bank
```

## 🚀 Quick Start

1. **Install the new service:**
```bash
# The files are already created in your project
```

2. **Use the PaymentButton component:**
```tsx
import { PaymentButton } from './src/domains/payment/components/PaymentButton';

function App() {
  return (
    <PaymentButton
      planId="enterprise_monthly"
      organizationId="cmer60nes0003ut90ltzsf5ij"
      userId="cmeprdbma000lpk012erpxe63"
      customerData={{
        name: "Ramnaryan Mandal",
        email: "ramanrayan847230@gmail.com",
        phone: "+916352396301"
      }}
      accessToken={localStorage.getItem('accessToken')}
      onSuccess={(data) => {
        console.log('Payment successful!', data);
        // Redirect to success page
      }}
      onError={(error) => {
        console.error('Payment failed:', error);
        // Show error message
      }}
    >
      Subscribe Now - ₹1,179/month
    </PaymentButton>
  );
}
```

3. **Test the integration:**
- Click the payment button
- Razorpay modal should open (no popup blocking)
- Complete payment with test card
- Verify success handling

## 🔍 Debugging

### Check Console Logs:
```javascript
// You should see these logs:
🔍 Creating checkout session...
✅ Checkout session created: { sessionId: "...", order_id: "..." }
🔍 Initializing Razorpay payment...
✅ Payment completed successfully
```

### Common Issues:

1. **"Razorpay is not defined"**
   - Solution: The service automatically loads the Razorpay script

2. **"Popup blocked"**
   - Solution: Using modal instead of popup (already fixed)

3. **"Invalid key"**
   - Check `RAZORPAY_KEY_ID` in environment variables

4. **"Payment verification failed"**
   - Check `RAZORPAY_KEY_SECRET` in environment variables

## 📞 Support

If you still face issues:

1. Check browser console for errors
2. Verify environment variables
3. Test with the provided test cards
4. Ensure your backend is running on the correct port

The integration should now work smoothly without popup blocking issues!

