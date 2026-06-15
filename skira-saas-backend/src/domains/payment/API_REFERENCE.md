# Enterprise Payment System - API Reference

Complete API reference for the Enterprise Payment System with detailed request/response schemas and examples.

## 📋 Table of Contents

- [Authentication](#authentication)
- [Base URL](#base-url)
- [Core Endpoints](#core-endpoints)
- [Subscription Management](#subscription-management)
- [Analytics & Monitoring](#analytics--monitoring)
- [Webhook Handling](#webhook-handling)
- [Error Codes](#error-codes)
- [Rate Limits](#rate-limits)

## 🔐 Authentication

All endpoints require authentication via Bearer token in the Authorization header:

```http
Authorization: Bearer <access_token>
```

**Exception:** Webhook endpoints (`/webhook/:provider`) do not require authentication.

## 🌐 Base URL

```
Production: https://api.skira.com/api/enterprise/payments
Development: http://localhost:8080/api/enterprise/payments
```

## 📡 Core Endpoints

### 1. Setup Payment Provider

**POST** `/setup`

Configure a payment provider for your organization.

#### Request Body

```json
{
  "provider": "razorpay" | "stripe" | "paypal",
  "organizationId": "string",
  "config": {
    "keyId": "string",
    "keySecret": "string",
    "webhookSecret": "string" // optional
  }
}
```

#### Response

**Success (200)**
```json
{
  "success": true,
  "message": "razorpay configured successfully for organization"
}
```

**Error (400)**
```json
{
  "success": false,
  "message": "Organization ID required in request body"
}
```

**Error (500)**
```json
{
  "success": false,
  "message": "Provider stripe not yet supported",
  "error": {
    "type": "PaymentProviderError",
    "provider": "stripe",
    "code": "UNSUPPORTED_PROVIDER"
  }
}
```

---

### 2. Get Payment Configuration

**GET** `/config`

Retrieve current payment provider configuration for the authenticated organization.

#### Response

**Success (200)**
```json
{
  "success": true,
  "data": {
    "providers": [
      {
        "providerId": "razorpay",
        "isPrimary": true,
        "config": {
          "keyId": "rzp_test_xxxxxxxx"
        },
        "status": "active"
      }
    ],
    "primaryProvider": {
      "providerId": "razorpay",
      "isPrimary": true,
      "status": "active"
    }
  }
}
```

---

### 3. Create Checkout Session

**POST** `/checkout/create-session`

Create a payment checkout session for subscription or one-time payment.

#### Request Body

```json
{
  "planId": "string",
  "billingCycle": "monthly" | "yearly", // default: "monthly"
  "couponCode": "string", // optional
  "organizationId": "string",
  "userId": "string",
  "customerData": {
    "name": "string",
    "email": "string",
    "phone": "string" // optional
  }, // optional
  "successUrl": "string", // optional
  "cancelUrl": "string" // optional
}
```

#### Response

**Success (200)**
```json
{
  "success": true,
  "message": "Checkout session created successfully",
  "data": {
    "sessionId": "sess_1234567890",
    "order_id": "order_1234567890",
    "checkoutUrl": "https://checkout.razorpay.com/v1/checkout.js",
    "amount": 117900,
    "currency": "INR",
    "key": "rzp_test_xxxxxxxx",
    "name": "Skira Enterprise",
    "description": "Enterprise Plan Subscription",
    "prefill": {
      "name": "John Doe",
      "email": "john@example.com"
    },
    "notes": {
      "organizationId": "org_123",
      "userId": "user_123",
      "sessionId": "sess_1234567890"
    },
    "theme": {
      "color": "#3399cc"
    }
  }
}
```

---

### 4. Verify Payment

**POST** `/checkout/verify-payment`

Verify payment after successful checkout (legacy endpoint).

#### Request Body

```json
{
  "sessionId": "string",
  "paymentId": "string",
  "signature": "string", // optional
  "organizationId": "string",
  "userId": "string"
}
```

#### Response

**Success (200)**
```json
{
  "success": true,
  "message": "Payment verified and subscription created successfully",
  "data": {
    "subscription": {
      "id": "sub_1234567890",
      "userId": "user_123",
      "planId": "enterprise_monthly",
      "status": "ACTIVE",
      "currentPeriodEnd": "2024-02-25T00:00:00.000Z",
      "plan": {
        "id": "enterprise_monthly",
        "name": "Enterprise Plan",
        "price": 999,
        "currency": "INR"
      }
    },
    "payment": {
      "paymentId": "pay_1234567890",
      "status": "captured",
      "amount": 117900,
      "currency": "INR"
    }
  }
}
```

---

### 5. Handle Payment Success

**POST** `/success`

Handle payment success callback from frontend.

#### Request Body

```json
{
  "paymentId": "string",
  "signature": "string",
  "sessionId": "string",
  "organizationId": "string",
  "userId": "string"
}
```

#### Response

**Success (200)**
```json
{
  "success": true,
  "message": "Payment successful and subscription created",
  "data": {
    "subscription": {
      "id": "sub_1234567890",
      "userId": "user_123",
      "planId": "enterprise_monthly",
      "status": "ACTIVE",
      "currentPeriodEnd": "2024-02-25T00:00:00.000Z"
    },
    "payment": {
      "paymentId": "pay_1234567890",
      "status": "captured",
      "amount": 117900,
      "currency": "INR"
    },
    "isNewSubscription": true,
    "nextSteps": [
      "Your subscription is now active",
      "You can start using premium features",
      "Billing will occur monthly",
      "Check your email for confirmation"
    ]
  }
}
```

---

## 📦 Subscription Management

### 6. Create Subscription

**POST** `/subscriptions`

Create a new subscription directly.

#### Request Body

```json
{
  "planId": "string",
  "organizationId": "string",
  "userId": "string",
  "customerData": {
    "name": "string",
    "email": "string",
    "phone": "string", // optional
    "address": {
      "line1": "string", // optional
      "line2": "string", // optional
      "city": "string", // optional
      "state": "string", // optional
      "postal_code": "string", // optional
      "country": "string" // optional
    } // optional
  } // optional
}
```

#### Response

**Success (201)**
```json
{
  "success": true,
  "message": "Subscription created successfully",
  "data": {
    "subscription": {
      "id": "sub_1234567890",
      "userId": "user_123",
      "planId": "enterprise_monthly",
      "status": "ACTIVE",
      "currentPeriodStart": "2024-01-25T00:00:00.000Z",
      "currentPeriodEnd": "2024-02-25T00:00:00.000Z",
      "razorpaySubscriptionId": "sub_rzp_1234567890"
    }
  }
}
```

---

### 7. Update Subscription

**PUT** `/subscriptions/:id`

Update subscription details.

#### Request Body

```json
{
  "planId": "string", // optional
  "metadata": {
    "upgrade_reason": "string"
  }, // optional
  "notes": {
    "admin_note": "string"
  } // optional
}
```

#### Response

**Success (200)**
```json
{
  "success": true,
  "message": "Subscription updated successfully",
  "data": {
    "subscription": {
      "id": "sub_1234567890",
      "planId": "enterprise_yearly",
      "status": "ACTIVE",
      "metadata": {
        "upgrade_reason": "better_pricing"
      }
    }
  }
}
```

---

### 8. Cancel Subscription

**POST** `/subscriptions/:id/cancel`

Cancel a subscription.

#### Request Body

```json
{
  "cancelAtPeriodEnd": true, // default: true
  "reason": "string" // optional
}
```

#### Response

**Success (200)**
```json
{
  "success": true,
  "message": "Subscription will be canceled at period end",
  "data": {
    "subscription": {
      "id": "sub_1234567890",
      "status": "CANCELED",
      "cancelAtPeriodEnd": true,
      "canceledAt": "2024-01-25T12:00:00.000Z"
    }
  }
}
```

---

### 9. Migrate Subscription

**POST** `/migrate/:subscriptionId`

Migrate existing subscription to centralized system.

#### Response

**Success (200)**
```json
{
  "success": true,
  "message": "Subscription migrated successfully",
  "data": {
    "subscription": {
      "id": "sub_1234567890",
      "status": "ACTIVE",
      "migratedAt": "2024-01-25T12:00:00.000Z"
    }
  }
}
```

---

## 📊 Analytics & Monitoring

### 10. Get Payment Analytics

**GET** `/analytics`

Retrieve payment analytics and reports.

#### Query Parameters

- `startDate`: ISO datetime string (optional)
- `endDate`: ISO datetime string (optional)
- `provider`: "razorpay" | "stripe" | "paypal" (optional)

#### Response

**Success (200)**
```json
{
  "success": true,
  "data": {
    "totalRevenue": 50000,
    "totalTransactions": 25,
    "monthlyGrowth": 15.5,
    "providerBreakdown": {
      "razorpay": {
        "revenue": 50000,
        "transactions": 25,
        "successRate": 96.0
      }
    },
    "subscriptionMetrics": {
      "activeSubscriptions": 150,
      "newSubscriptions": 25,
      "canceledSubscriptions": 5,
      "churnRate": 3.3
    },
    "revenueByMonth": [
      {
        "month": "2024-01",
        "revenue": 25000,
        "transactions": 12
      },
      {
        "month": "2024-02",
        "revenue": 25000,
        "transactions": 13
      }
    ]
  }
}
```

---

### 11. Health Check

**GET** `/health`

Check health status of all payment providers.

#### Response

**Success (200)**
```json
{
  "success": true,
  "data": {
    "overallHealth": "healthy",
    "providers": [
      {
        "provider": "razorpay",
        "health": {
          "status": "healthy",
          "responseTime": 150,
          "lastChecked": "2024-01-25T12:00:00.000Z"
        }
      },
      {
        "provider": "stripe",
        "health": {
          "status": "unavailable",
          "responseTime": null,
          "lastChecked": "2024-01-25T12:00:00.000Z",
          "error": "Provider not configured"
        }
      }
    ],
    "timestamp": "2024-01-25T12:00:00.000Z"
  }
}
```

---

### 12. Get Supported Providers

**GET** `/providers`

Get list of supported payment providers.

#### Response

**Success (200)**
```json
{
  "success": true,
  "data": {
    "providers": [
      {
        "id": "razorpay",
        "name": "Razorpay",
        "status": "active",
        "supportedRegions": ["IN"],
        "supportedCurrencies": ["INR"],
        "features": [
          "subscriptions",
          "oneTimePayments",
          "refunds",
          "webhooks",
          "customers",
          "plans"
        ]
      },
      {
        "id": "stripe",
        "name": "Stripe",
        "status": "coming_soon",
        "supportedRegions": ["US", "CA", "GB", "AU", "IN"],
        "supportedCurrencies": ["USD", "CAD", "GBP", "AUD", "INR"],
        "features": [
          "subscriptions",
          "oneTimePayments",
          "refunds",
          "webhooks",
          "customers",
          "plans"
        ]
      },
      {
        "id": "paypal",
        "name": "PayPal",
        "status": "coming_soon",
        "supportedRegions": ["US", "CA", "GB", "AU", "IN"],
        "supportedCurrencies": ["USD", "CAD", "GBP", "AUD", "INR"],
        "features": [
          "subscriptions",
          "oneTimePayments",
          "refunds",
          "webhooks",
          "plans"
        ]
      }
    ]
  }
}
```

---

## 🔗 Webhook Handling

### 13. Unified Webhook

**POST** `/webhook/:provider`

Handle webhooks from payment providers (no authentication required).

#### Headers

- `x-razorpay-signature` (for Razorpay)
- `stripe-signature` (for Stripe)
- `x-paypal-signature` (for PayPal)

#### Request Body (Razorpay Example)

```json
{
  "entity": "event",
  "account_id": "acc_1234567890",
  "event": "payment.captured",
  "contains": ["payment"],
  "payload": {
    "payment": {
      "entity": {
        "id": "pay_1234567890",
        "amount": 117900,
        "currency": "INR",
        "status": "captured"
      }
    }
  }
}
```

#### Response

**Success (200)**
```json
{
  "success": true,
  "message": "Webhook processed successfully"
}
```

---

## 🐛 Debug Endpoints

### 14. Debug Sessions

**GET** `/debug/sessions`

Debug endpoint to check payment sessions.

#### Response

**Success (200)**
```json
{
  "success": true,
  "data": {
    "totalSessions": 5,
    "sessions": [
      {
        "sessionId": "sess_1234567890",
        "status": "created",
        "provider": "razorpay",
        "amount": 117900,
        "currency": "INR",
        "expiresAt": "2024-01-25T12:15:00.000Z",
        "createdAt": "2024-01-25T12:00:00.000Z",
        "orderId": "order_1234567890"
      }
    ]
  }
}
```

---

### 15. Create Test Session

**POST** `/debug/create-test-session`

Debug endpoint to create test session.

#### Request Body

```json
{
  "sessionId": "string",
  "paymentId": "string"
}
```

#### Response

**Success (200)**
```json
{
  "success": true,
  "message": "Test session created successfully",
  "data": {
    "sessionId": "test_session_123",
    "orderId": "order_1234567890",
    "planId": "test_plan_id",
    "amount": 117900,
    "currency": "INR",
    "organizationId": "test_org_id",
    "userId": "test_user_id",
    "provider": "razorpay",
    "status": "created",
    "metadata": {
      "isTestSession": true,
      "paymentId": "pay_1234567890"
    }
  }
}
```

---

## ❌ Error Codes

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Validation error |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Permission denied |
| 404 | Not Found |
| 500 | Internal Server Error |

### Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information (only in development)"
}
```

### Common Error Codes

| Error Code | Description | HTTP Status |
|------------|-------------|-------------|
| `MISSING_ORGANIZATION_ID` | Organization ID is required | 400 |
| `PROVIDER_NOT_CONFIGURED` | Payment provider not set up | 400 |
| `UNSUPPORTED_PROVIDER` | Provider not yet supported | 500 |
| `INVALID_SIGNATURE` | Webhook signature verification failed | 400 |
| `SESSION_EXPIRED` | Payment session has expired | 400 |
| `PAYMENT_VERIFICATION_FAILED` | Payment verification failed | 400 |
| `SUBSCRIPTION_NOT_FOUND` | Subscription not found | 404 |
| `PLAN_NOT_FOUND` | Plan not found | 404 |

---

## ⚡ Rate Limits

### Default Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/setup` | 10 requests | 15 minutes |
| `/checkout/create-session` | 50 requests | 15 minutes |
| `/success` | 100 requests | 15 minutes |
| `/webhook/:provider` | 1000 requests | 15 minutes |
| All other endpoints | 100 requests | 15 minutes |

### Rate Limit Response

```json
{
  "success": false,
  "message": "Rate limit exceeded",
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "retryAfter": 900, // seconds
    "limit": 100,
    "window": 900
  }
}
```

### Rate Limit Headers

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1643123456
Retry-After: 900
```

---

## 📝 Request/Response Examples

### Complete Payment Flow Example

#### 1. Setup Provider

```bash
curl -X POST https://api.skira.com/api/enterprise/payments/setup \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "razorpay",
    "organizationId": "org_123",
    "config": {
      "keyId": "rzp_test_xxxxxxxx",
      "keySecret": "xxxxxxxxxxxxxxxx"
    }
  }'
```

#### 2. Create Checkout Session

```bash
curl -X POST https://api.skira.com/api/enterprise/payments/checkout/create-session \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "planId": "enterprise_monthly",
    "organizationId": "org_123",
    "userId": "user_123",
    "customerData": {
      "name": "John Doe",
      "email": "john@example.com"
    }
  }'
```

#### 3. Handle Payment Success

```bash
curl -X POST https://api.skira.com/api/enterprise/payments/success \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "paymentId": "pay_1234567890",
    "signature": "razorpay_signature",
    "sessionId": "sess_1234567890",
    "organizationId": "org_123",
    "userId": "user_123"
  }'
```

---

## 🔧 SDK Examples

### JavaScript/TypeScript

```typescript
class PaymentAPI {
  private baseUrl: string;
  private token: string;

  constructor(baseUrl: string, token: string) {
    this.baseUrl = baseUrl;
    this.token = token;
  }

  async setupProvider(provider: string, config: any) {
    const response = await fetch(`${this.baseUrl}/setup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify({ provider, config })
    });
    return response.json();
  }

  async createCheckoutSession(params: any) {
    const response = await fetch(`${this.baseUrl}/checkout/create-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify(params)
    });
    return response.json();
  }

  async handlePaymentSuccess(params: any) {
    const response = await fetch(`${this.baseUrl}/success`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify(params)
    });
    return response.json();
  }
}

// Usage
const paymentAPI = new PaymentAPI('https://api.skira.com/api/enterprise/payments', 'YOUR_TOKEN');
```

---

## 📞 Support

For API support and questions:

- **Documentation**: [Main README](./README.md)
- **Frontend Guide**: [Frontend Integration Guide](./FRONTEND_GUIDE.md)
- **Issues**: Create an issue in the repository
- **Email**: api-support@skira.com

---

*Last updated: January 2024*
