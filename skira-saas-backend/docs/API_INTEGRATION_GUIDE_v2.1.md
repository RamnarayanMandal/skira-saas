# Skira Enterprise API v2.1 - Complete Integration Guide

## 🚀 Overview

The Skira Enterprise API v2.1 provides a comprehensive backend solution for
enterprise applications with advanced payment processing, subscription
management, and multi-tenant architecture. This guide covers the complete API
integration including the new payment and subscription features.

## 📋 What's New in v2.1

### 🆕 Payment & Subscription Features

- **💳 Razorpay Integration**: Secure payment processing for Indian market
- **💰 Subscription Management**: Flexible billing cycles and plan management
- **🧾 Tax Calculations**: GST support and regional tax handling
- **🎫 Coupon System**: Discount codes with usage limits and validation
- **📊 Cost Calculator**: Real-time pricing with taxes and discounts
- **🔔 Payment Webhooks**: Real-time payment status updates

### 🔧 Enhanced Features

- **🏢 Multi-tenant Organizations**: Enhanced role-based access control
- **🔑 Advanced API Keys**: Environment-aware key management
- **📊 Usage Analytics**: Detailed insights and monitoring
- **🛡️ Security Enhancements**: Enterprise-grade security features

## 🏗️ Architecture Overview

```
Frontend Application
       ↓
API Gateway (nginx/cloudflare)
       ↓
Skira Enterprise Backend
       ↓
┌─────────────┬─────────────┬─────────────┐
│   Database  │   Redis     │  External   │
│  (Prisma)   │  (Cache)    │  Services   │
└─────────────┴─────────────┴─────────────┘
                                    ↓
                            ┌─────────────┐
                            │  Razorpay   │
                            │   MSG91     │
                            │   AWS SES   │
                            └─────────────┘
```

## 🔗 API Integration Endpoints

### 🔐 Authentication Flow

#### 1. Generate OTP

```http
POST /api/v1/auth/otp/generate
Content-Type: application/json

{
  "mobileNumber": "+919876543210",
  "fullName": "John Doe",
  "email": "john.doe@example.com"
}
```

#### 2. Verify OTP & Get Tokens

```http
POST /api/v1/auth/otp/verify
Content-Type: application/json

{
  "mobileNumber": "+919876543210",
  "otp": "123456"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "mobile": "+919876543210",
      "fullName": "John Doe",
      "email": "john.doe@example.com"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
      "expiresIn": 900
    }
  }
}
```

### 💳 Payment Integration Flow

#### 1. Calculate Cost with Taxes & Discounts

```http
POST /api/v1/payment/calculate-cost
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "planId": "plan_enterprise_annual",
  "billingCycle": "annual",
  "couponCode": "EARLY20",
  "region": "IN"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "subtotal": 59999,
    "discount": {
      "amount": 11999.8,
      "percentage": 20,
      "couponCode": "EARLY20"
    },
    "taxes": {
      "gst": 8639.85,
      "total": 8639.85
    },
    "total": 56639.05,
    "currency": "INR",
    "breakdown": {
      "basePrice": 59999,
      "discountApplied": 11999.8,
      "taxableAmount": 47999.2,
      "gstRate": 18,
      "finalAmount": 56639.05
    }
  }
}
```

#### 2. Create Payment Session

```http
POST /api/v1/payment/session
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "planId": "plan_enterprise_annual",
  "couponCode": "EARLY20",
  "currency": "INR",
  "billingCycle": "annual"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "sessionId": "pay_session_123456789",
    "razorpayOrderId": "order_razorpay_123456",
    "amount": 56639.05,
    "currency": "INR",
    "plan": {
      "id": "plan_enterprise_annual",
      "name": "Enterprise Annual",
      "features": [
        "Unlimited API Keys",
        "Advanced Analytics",
        "Priority Support"
      ]
    },
    "taxes": {
      "gst": 8639.85,
      "total": 8639.85
    },
    "discount": {
      "couponCode": "EARLY20",
      "amount": 11999.8,
      "percentage": 20
    }
  }
}
```

#### 3. Process Payment (Frontend Integration)

```javascript
// Frontend Razorpay Integration
const options = {
  key: 'rzp_test_your_key_id',
  amount: response.data.amount * 100, // Amount in paise
  currency: response.data.currency,
  name: 'Skira Enterprise',
  description: `${response.data.plan.name} Subscription`,
  order_id: response.data.razorpayOrderId,
  handler: function (response) {
    // Payment successful, verify on backend
    verifyPayment({
      razorpayOrderId: response.razorpay_order_id,
      razorpayPaymentId: response.razorpay_payment_id,
      razorpaySignature: response.razorpay_signature,
      sessionId: sessionId,
    });
  },
  prefill: {
    name: 'John Doe',
    email: 'john.doe@example.com',
    contact: '+919876543210',
  },
  theme: {
    color: '#3399cc',
  },
};

const rzp = new Razorpay(options);
rzp.open();
```

#### 4. Verify Payment

```http
POST /api/v1/payment/verify
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "razorpayOrderId": "order_razorpay_123456",
  "razorpayPaymentId": "pay_razorpay_123456",
  "razorpaySignature": "signature_hash_123456",
  "sessionId": "pay_session_123456789"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "paymentId": "payment_123456789",
    "subscriptionId": "sub_123456789",
    "status": "ACTIVE",
    "validUntil": "2025-01-15T12:00:00.000Z",
    "plan": {
      "id": "plan_enterprise_annual",
      "name": "Enterprise Annual",
      "limits": {
        "apiKeys": 50,
        "requestsPerMonth": 100000,
        "organizations": 10
      }
    }
  }
}
```

### 📋 Subscription Management

#### 1. Get Available Plans

```http
GET /api/v1/subscriptions/plans
```

#### 2. Get Current Subscription

```http
GET /api/v1/subscriptions/current
Authorization: Bearer <accessToken>
```

#### 3. Upgrade Subscription

```http
POST /api/v1/subscriptions/upgrade
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "newPlanId": "plan_enterprise_annual",
  "billingCycle": "annual",
  "couponCode": "UPGRADE15"
}
```

#### 4. Cancel Subscription

```http
POST /api/v1/subscriptions/cancel
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "immediate": false,
  "reason": "Switching to different solution",
  "feedback": "Great service, but need different features"
}
```

### 🏢 Organization Management

#### 1. Create Organization

```http
POST /api/v1/organizations
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "name": "Acme Corporation",
  "description": "Leading enterprise software company",
  "website": "https://acme.com",
  "industry": "Technology"
}
```

#### 2. Get Organizations

```http
GET /api/v1/organizations
Authorization: Bearer <accessToken>
```

### 🔑 API Key Management

#### 1. Create API Key

```http
POST /api/v1/api-keys
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "name": "Production API Key",
  "description": "API key for production environment",
  "environment": "production",
  "permissions": ["read", "write"],
  "rateLimit": 1000,
  "ipWhitelist": ["192.168.1.0/24"]
}
```

#### 2. Get API Keys

```http
GET /api/v1/api-keys
Authorization: Bearer <accessToken>
```

## 🔧 Frontend Integration Examples

### React Integration Example

```jsx
import { useState, useEffect } from 'react';

const PaymentCheckout = ({ planId, billingCycle }) => {
  const [loading, setLoading] = useState(false);
  const [paymentSession, setPaymentSession] = useState(null);

  const handlePayment = async () => {
    setLoading(true);

    try {
      // Step 1: Calculate cost
      const costResponse = await fetch('/api/v1/payment/calculate-cost', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          planId,
          billingCycle,
          couponCode: couponCode || undefined,
          region: 'IN',
        }),
      });

      const costData = await costResponse.json();

      // Step 2: Create payment session
      const sessionResponse = await fetch('/api/v1/payment/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          planId,
          billingCycle,
          couponCode: couponCode || undefined,
          currency: 'INR',
        }),
      });

      const sessionData = await sessionResponse.json();
      setPaymentSession(sessionData.data);

      // Step 3: Initialize Razorpay
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: sessionData.data.amount * 100,
        currency: sessionData.data.currency,
        name: 'Skira Enterprise',
        description: `${sessionData.data.plan.name} Subscription`,
        order_id: sessionData.data.razorpayOrderId,
        handler: async response => {
          await verifyPayment(response, sessionData.data.sessionId);
        },
        prefill: {
          name: user.fullName,
          email: user.email,
          contact: user.mobile,
        },
        theme: {
          color: '#3399cc',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Payment initiation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const verifyPayment = async (razorpayResponse, sessionId) => {
    try {
      const verifyResponse = await fetch('/api/v1/payment/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          razorpayOrderId: razorpayResponse.razorpay_order_id,
          razorpayPaymentId: razorpayResponse.razorpay_payment_id,
          razorpaySignature: razorpayResponse.razorpay_signature,
          sessionId,
        }),
      });

      const verifyData = await verifyResponse.json();

      if (verifyData.success) {
        // Payment successful - redirect to success page
        window.location.href = '/payment-success';
      }
    } catch (error) {
      console.error('Payment verification failed:', error);
    }
  };

  return (
    <div className="payment-checkout">
      <button
        onClick={handlePayment}
        disabled={loading}
        className="payment-button"
      >
        {loading ? 'Processing...' : 'Pay Now'}
      </button>
    </div>
  );
};
```

### Vue.js Integration Example

```vue
<template>
  <div class="payment-checkout">
    <button @click="handlePayment" :disabled="loading" class="payment-button">
      {{ loading ? 'Processing...' : 'Pay Now' }}
    </button>
  </div>
</template>

<script>
export default {
  name: 'PaymentCheckout',
  props: {
    planId: String,
    billingCycle: String,
    couponCode: String,
  },
  data() {
    return {
      loading: false,
      paymentSession: null,
    };
  },
  methods: {
    async handlePayment() {
      this.loading = true;

      try {
        // Create payment session
        const sessionResponse = await this.$api.post('/payment/session', {
          planId: this.planId,
          billingCycle: this.billingCycle,
          couponCode: this.couponCode,
          currency: 'INR',
        });

        const sessionData = sessionResponse.data.data;
        this.paymentSession = sessionData;

        // Initialize Razorpay
        const options = {
          key: process.env.VUE_APP_RAZORPAY_KEY_ID,
          amount: sessionData.amount * 100,
          currency: sessionData.currency,
          name: 'Skira Enterprise',
          description: `${sessionData.plan.name} Subscription`,
          order_id: sessionData.razorpayOrderId,
          handler: response => {
            this.verifyPayment(response, sessionData.sessionId);
          },
          prefill: {
            name: this.$store.getters.user.fullName,
            email: this.$store.getters.user.email,
            contact: this.$store.getters.user.mobile,
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (error) {
        this.$toast.error('Payment initiation failed');
        console.error(error);
      } finally {
        this.loading = false;
      }
    },

    async verifyPayment(razorpayResponse, sessionId) {
      try {
        const verifyResponse = await this.$api.post('/payment/verify', {
          razorpayOrderId: razorpayResponse.razorpay_order_id,
          razorpayPaymentId: razorpayResponse.razorpay_payment_id,
          razorpaySignature: razorpayResponse.razorpay_signature,
          sessionId,
        });

        if (verifyResponse.data.success) {
          this.$router.push('/payment-success');
        }
      } catch (error) {
        this.$toast.error('Payment verification failed');
      }
    },
  },
};
</script>
```

## 🔐 Security Implementation

### JWT Token Management

```javascript
// Token storage and management
class TokenManager {
  static setTokens(accessToken, refreshToken) {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  }

  static getAccessToken() {
    return localStorage.getItem('accessToken');
  }

  static async refreshAccessToken() {
    const refreshToken = localStorage.getItem('refreshToken');

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch('/api/v1/auth/refresh', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    const data = await response.json();

    if (data.success) {
      this.setTokens(data.data.accessToken, refreshToken);
      return data.data.accessToken;
    }

    throw new Error('Token refresh failed');
  }

  static clearTokens() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
}
```

### API Request Interceptor

```javascript
// Axios interceptor for automatic token management
axios.interceptors.request.use(
  config => {
    const token = TokenManager.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  response => {
    return response;
  },
  async error => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const newToken = await TokenManager.refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axios(originalRequest);
      } catch (refreshError) {
        TokenManager.clearTokens();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
```

## 📊 Error Handling

### Standard Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "error": {
    "code": "ERROR_CODE",
    "details": "Detailed error information",
    "field": "fieldName" // For validation errors
  },
  "timestamp": "2024-01-15T12:00:00.000Z",
  "requestId": "req_123456789"
}
```

### Common Error Codes

- `INVALID_OTP`: OTP verification failed
- `TOKEN_EXPIRED`: Access token has expired
- `SUBSCRIPTION_REQUIRED`: Active subscription required
- `PAYMENT_FAILED`: Payment processing failed
- `INVALID_COUPON`: Coupon code is invalid or expired
- `PLAN_NOT_FOUND`: Subscription plan not found
- `INSUFFICIENT_PERMISSIONS`: User lacks required permissions

## 🚀 Deployment Configurations

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/skira_enterprise"

# JWT Configuration
JWT_SECRET="your-jwt-secret-key"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Razorpay Configuration
RAZORPAY_KEY_ID="rzp_test_your_key_id"
RAZORPAY_KEY_SECRET="your_key_secret"
RAZORPAY_WEBHOOK_SECRET="your_webhook_secret"

# MSG91 Configuration
MSG91_API_KEY="your_msg91_api_key"
MSG91_SENDER_ID="SKIRA"
MSG91_TEMPLATE_ID="your_template_id"

# AWS SES Configuration
AWS_ACCESS_KEY_ID="your_aws_access_key"
AWS_SECRET_ACCESS_KEY="your_aws_secret_key"
AWS_REGION="us-east-1"
AWS_SES_FROM_EMAIL="noreply@skira.com"

# Redis Configuration
REDIS_URL="redis://localhost:6379"

# API Configuration
PORT=3000
NODE_ENV="production"
API_VERSION="v1"
```

## 📈 Performance Optimization

### Caching Strategy

```javascript
// Redis caching for frequently accessed data
const cacheStrategies = {
  // Cache subscription plans for 1 hour
  plans: { ttl: 3600 },

  // Cache user sessions for 15 minutes
  userSessions: { ttl: 900 },

  // Cache organization data for 30 minutes
  organizations: { ttl: 1800 },

  // Cache API key permissions for 10 minutes
  apiPermissions: { ttl: 600 },
};
```

### Rate Limiting

```javascript
// Rate limiting configuration
const rateLimits = {
  otp: { windowMs: 15 * 60 * 1000, max: 5 }, // 5 requests per 15 minutes
  auth: { windowMs: 15 * 60 * 1000, max: 20 }, // 20 requests per 15 minutes
  payment: { windowMs: 15 * 60 * 1000, max: 50 }, // 50 requests per 15 minutes
  general: { windowMs: 15 * 60 * 1000, max: 100 }, // 100 requests per 15 minutes
};
```

## 🧪 Testing

### API Testing with Postman

1. Import the collection:
   `Skira-Enterprise-API-Complete-v2.1.postman_collection.json`
2. Import the environment:
   `Skira-Enterprise-Environment-v2.1.postman_environment.json`
3. Set up environment variables (baseUrl, test credentials)
4. Run the collection tests to verify all endpoints

### Unit Testing Example

```javascript
// Jest test example for payment verification
describe('Payment Verification', () => {
  test('should verify valid Razorpay payment', async () => {
    const paymentData = {
      razorpayOrderId: 'order_test_123',
      razorpayPaymentId: 'pay_test_123',
      razorpaySignature: 'valid_signature',
      sessionId: 'session_test_123',
    };

    const response = await request(app)
      .post('/api/v1/payment/verify')
      .set('Authorization', `Bearer ${validToken}`)
      .send(paymentData)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.subscriptionId).toBeDefined();
  });
});
```

## 📞 Support & Resources

### Documentation Links

- [API Reference](https://docs.skira.com/api/v2.1)
- [Authentication Guide](https://docs.skira.com/auth)
- [Payment Integration](https://docs.skira.com/payments)
- [Subscription Management](https://docs.skira.com/subscriptions)

### Support Channels

- **Technical Support**: support@skira.com
- **Developer Forum**: https://community.skira.com
- **Status Page**: https://status.skira.com
- **GitHub Issues**: https://github.com/skira/enterprise-api/issues

### Sample Applications

- [React Integration Example](https://github.com/skira/react-integration-example)
- [Vue.js Integration Example](https://github.com/skira/vue-integration-example)
- [Node.js Backend Example](https://github.com/skira/nodejs-backend-example)

---

**© 2024 Skira Enterprise. All rights reserved.**
