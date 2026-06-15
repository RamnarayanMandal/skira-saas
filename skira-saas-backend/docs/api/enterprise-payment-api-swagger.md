# Enterprise Payment API - Swagger Documentation

## Overview
The Enterprise Payment API provides comprehensive payment processing capabilities for the Skira SaaS platform. This API supports multiple payment providers (Razorpay, Stripe, PayPal) and offers enterprise-grade subscription management, checkout flows, and payment analytics.

## Base URL
```
http://localhost:3000/api/enterprise/payments
```

## Authentication
Most endpoints require Bearer token authentication:
```
Authorization: Bearer <your-jwt-token>
```

**Note**: Webhook endpoints are public and do not require authentication.

---

## API Endpoints

### 1. Get Payment Configuration
**GET** `/config`

Retrieves the current payment configuration for the organization.

**Response:**
```json
{
  "success": true,
  "message": "Payment configuration retrieved successfully",
  "data": {
    "organizationId": "org_123",
    "providers": [
      {
        "name": "razorpay",
        "status": "ACTIVE",
        "config": {
          "keyId": "rzp_test_****",
          "webhookSecret": "whsec_****"
        },
        "lastVerified": "2024-01-15T10:00:00Z"
      },
      {
        "name": "stripe",
        "status": "INACTIVE",
        "config": null,
        "lastVerified": null
      }
    ],
    "defaultProvider": "razorpay",
    "webhookUrl": "https://api.skira.com/webhooks/payments",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### 2. Setup Payment Provider
**POST** `/setup`

Configures a payment provider for the organization.

**Request Body:**
```json
{
  "provider": "razorpay",
  "organizationId": "org_123",
  "config": {
    "keyId": "rzp_test_your_key_id",
    "keySecret": "your_secret_key",
    "webhookSecret": "whsec_your_webhook_secret"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment provider configured successfully",
  "data": {
    "provider": "razorpay",
    "organizationId": "org_123",
    "status": "ACTIVE",
    "config": {
      "keyId": "rzp_test_****",
      "webhookSecret": "whsec_****"
    },
    "webhookUrl": "https://api.skira.com/webhooks/payments/razorpay",
    "verifiedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### 3. Create Enterprise Subscription
**POST** `/subscriptions`

Creates a new enterprise subscription.

**Request Body:**
```json
{
  "planId": "enterprise_monthly",
  "organizationId": "org_123",
  "userId": "user_456",
  "customerData": {
    "name": "John Doe",
    "email": "john@enterprise.com",
    "phone": "+1234567890",
    "address": {
      "line1": "123 Business St",
      "line2": "Suite 100",
      "city": "New York",
      "state": "NY",
      "postal_code": "10001",
      "country": "US"
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription created successfully",
  "data": {
    "subscriptionId": "sub_enterprise_123",
    "planId": "enterprise_monthly",
    "organizationId": "org_123",
    "userId": "user_456",
    "status": "ACTIVE",
    "billingCycle": "monthly",
    "amount": 99900,
    "currency": "USD",
    "currentPeriodStart": "2024-01-15T00:00:00Z",
    "currentPeriodEnd": "2024-02-15T00:00:00Z",
    "customerData": {
      "name": "John Doe",
      "email": "john@enterprise.com"
    },
    "paymentProvider": "razorpay",
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### 4. Update Subscription
**PUT** `/subscriptions/{id}`

Updates an existing subscription.

**Path Parameters:**
- `id` (string, required): Subscription ID

**Request Body:**
```json
{
  "planId": "enterprise_yearly",
  "metadata": {
    "department": "Engineering",
    "project": "SaaS Platform"
  },
  "notes": {
    "upgrade_reason": "Team expansion",
    "approved_by": "CTO"
  }
}
```

---

### 5. Cancel Subscription
**POST** `/subscriptions/{id}/cancel`

Cancels an active subscription.

**Path Parameters:**
- `id` (string, required): Subscription ID

**Request Body:**
```json
{
  "cancelAtPeriodEnd": true,
  "reason": "Service no longer needed"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription cancelled successfully",
  "data": {
    "subscriptionId": "sub_enterprise_123",
    "status": "CANCELLED",
    "cancelAtPeriodEnd": true,
    "cancelledAt": "2024-01-15T10:00:00Z",
    "currentPeriodEnd": "2024-02-15T00:00:00Z",
    "reason": "Service no longer needed"
  }
}
```

---

### 6. Migrate Subscription
**POST** `/migrate/{subscriptionId}`

Migrates an existing subscription to the centralized system.

**Path Parameters:**
- `subscriptionId` (string, required): Existing subscription ID

**Response:**
```json
{
  "success": true,
  "message": "Subscription migrated successfully",
  "data": {
    "oldSubscriptionId": "legacy_sub_123",
    "newSubscriptionId": "sub_enterprise_456",
    "migrationStatus": "COMPLETED",
    "migratedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### 7. Get Payment Analytics
**GET** `/analytics`

Retrieves payment analytics and insights.

**Query Parameters:**
- `startDate` (string, optional): Start date for analytics (ISO 8601)
- `endDate` (string, optional): End date for analytics (ISO 8601)
- `provider` (string, optional): Filter by payment provider

**Response:**
```json
{
  "success": true,
  "message": "Payment analytics retrieved successfully",
  "data": {
    "period": {
      "startDate": "2024-01-01T00:00:00Z",
      "endDate": "2024-01-31T23:59:59Z"
    },
    "summary": {
      "totalRevenue": 9990000,
      "totalTransactions": 150,
      "successfulTransactions": 148,
      "failedTransactions": 2,
      "successRate": 98.67,
      "averageTransactionValue": 66600
    },
    "byProvider": {
      "razorpay": {
        "revenue": 7500000,
        "transactions": 100,
        "successRate": 99.0
      },
      "stripe": {
        "revenue": 2490000,
        "transactions": 50,
        "successRate": 98.0
      }
    },
    "byPlan": {
      "enterprise_monthly": {
        "revenue": 6000000,
        "subscriptions": 60
      },
      "enterprise_yearly": {
        "revenue": 3990000,
        "subscriptions": 30
      }
    },
    "trends": {
      "daily": [
        {
          "date": "2024-01-15",
          "revenue": 333000,
          "transactions": 5
        }
      ]
    }
  }
}
```

---

## Phase 1 Critical APIs - Payment Checkout Flow

### 8. Create Checkout Session
**POST** `/checkout/create-session`

Creates a payment checkout session for subscription purchase.

**Request Body:**
```json
{
  "planId": "enterprise_monthly",
  "billingCycle": "monthly",
  "couponCode": "WELCOME20",
  "organizationId": "org_123",
  "userId": "user_456",
  "customerData": {
    "name": "John Doe",
    "email": "john@enterprise.com",
    "phone": "+1234567890"
  },
  "successUrl": "https://app.skira.com/payment/success",
  "cancelUrl": "https://app.skira.com/payment/cancel"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Checkout session created successfully",
  "data": {
    "sessionId": "sess_enterprise_123",
    "checkoutUrl": "https://checkout.razorpay.com/v1/checkout.html?prefill[email]=john@enterprise.com",
    "amount": 99900,
    "currency": "USD",
    "planId": "enterprise_monthly",
    "billingCycle": "monthly",
    "discount": {
      "couponCode": "WELCOME20",
      "discountAmount": 19980,
      "finalAmount": 79920
    },
    "expiresAt": "2024-01-15T11:00:00Z"
  }
}
```

---

### 9. Verify Payment
**POST** `/checkout/verify-payment`

Verifies payment after successful checkout completion.

**Request Body:**
```json
{
  "sessionId": "sess_enterprise_123",
  "paymentId": "pay_razorpay_456",
  "signature": "razorpay_signature_hash",
  "organizationId": "org_123",
  "userId": "user_456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment verified successfully",
  "data": {
    "paymentId": "pay_razorpay_456",
    "sessionId": "sess_enterprise_123",
    "subscriptionId": "sub_enterprise_789",
    "status": "SUCCESS",
    "amount": 79920,
    "currency": "USD",
    "verifiedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 10. Handle Payment Success
**POST** `/success`

Handles payment success callback from frontend.

**Request Body:**
```json
{
  "paymentId": "pay_razorpay_456",
  "signature": "razorpay_signature_hash",
  "sessionId": "sess_enterprise_123",
  "organizationId": "org_123",
  "userId": "user_456"
}
```

---

### 11. Get Payment Health
**GET** `/health`

Checks the health status of all configured payment providers.

**Response:**
```json
{
  "success": true,
  "message": "Payment health check completed",
  "data": {
    "overallStatus": "HEALTHY",
    "providers": {
      "razorpay": {
        "status": "HEALTHY",
        "responseTime": 150,
        "lastChecked": "2024-01-15T10:00:00Z",
        "webhookStatus": "ACTIVE"
      },
      "stripe": {
        "status": "INACTIVE",
        "responseTime": null,
        "lastChecked": null,
        "webhookStatus": "INACTIVE"
      }
    },
    "webhookEndpoints": {
      "razorpay": "https://api.skira.com/webhooks/payments/razorpay",
      "stripe": "https://api.skira.com/webhooks/payments/stripe"
    }
  }
}
```

---

### 12. Get Supported Providers
**GET** `/providers`

Retrieves list of supported payment providers.

**Response:**
```json
{
  "success": true,
  "message": "Supported providers retrieved successfully",
  "data": [
    {
      "name": "razorpay",
      "displayName": "Razorpay",
      "description": "Leading payment gateway for India",
      "supportedCurrencies": ["INR", "USD", "EUR"],
      "features": ["subscriptions", "one_time_payments", "refunds"],
      "status": "ACTIVE"
    },
    {
      "name": "stripe",
      "displayName": "Stripe",
      "description": "Global payment processing platform",
      "supportedCurrencies": ["USD", "EUR", "GBP", "CAD"],
      "features": ["subscriptions", "one_time_payments", "refunds"],
      "status": "ACTIVE"
    },
    {
      "name": "paypal",
      "displayName": "PayPal",
      "description": "Global digital payments platform",
      "supportedCurrencies": ["USD", "EUR", "GBP"],
      "features": ["subscriptions", "one_time_payments"],
      "status": "INACTIVE"
    }
  ]
}
```

---

### 13. Debug Sessions
**GET** `/debug/sessions`

Debug endpoint to check payment sessions (development only).

**Response:**
```json
{
  "success": true,
  "message": "Debug sessions retrieved",
  "data": {
    "activeSessions": 5,
    "expiredSessions": 12,
    "sessions": [
      {
        "sessionId": "sess_debug_123",
        "status": "ACTIVE",
        "createdAt": "2024-01-15T09:30:00Z",
        "expiresAt": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

---

### 14. Create Test Session
**POST** `/debug/create-test-session`

Creates a test payment session (development only).

**Response:**
```json
{
  "success": true,
  "message": "Test session created successfully",
  "data": {
    "sessionId": "sess_test_123",
    "checkoutUrl": "https://checkout.razorpay.com/v1/checkout.html?prefill[email]=test@example.com",
    "amount": 100,
    "currency": "INR",
    "expiresAt": "2024-01-15T11:00:00Z"
  }
}
```

---

### 15. Process Webhook
**POST** `/webhook/{provider}`

Unified webhook endpoint for all payment providers.

**Path Parameters:**
- `provider` (string, required): Payment provider name (razorpay, stripe, paypal)

**Request Body:**
```json
{
  "event": "payment.captured",
  "payload": {
    "payment_id": "pay_razorpay_456",
    "amount": 99900,
    "currency": "INR",
    "status": "captured"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Webhook processed successfully",
  "data": {
    "webhookId": "wh_123",
    "provider": "razorpay",
    "event": "payment.captured",
    "processedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

## Data Models

### PaymentProvider Object
```json
{
  "name": "string",
  "status": "ACTIVE | INACTIVE | ERROR",
  "config": {
    "keyId": "string",
    "webhookSecret": "string"
  },
  "lastVerified": "datetime",
  "webhookUrl": "string"
}
```

### Subscription Object
```json
{
  "subscriptionId": "string",
  "planId": "string",
  "organizationId": "string",
  "userId": "string",
  "status": "ACTIVE | CANCELLED | PAST_DUE | UNPAID",
  "billingCycle": "monthly | yearly",
  "amount": "integer",
  "currency": "string",
  "currentPeriodStart": "datetime",
  "currentPeriodEnd": "datetime",
  "customerData": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "address": {
      "line1": "string",
      "line2": "string",
      "city": "string",
      "state": "string",
      "postal_code": "string",
      "country": "string"
    }
  },
  "paymentProvider": "string",
  "createdAt": "datetime",
  "updatedAt": "datetime"
}
```

### CheckoutSession Object
```json
{
  "sessionId": "string",
  "checkoutUrl": "string",
  "amount": "integer",
  "currency": "string",
  "planId": "string",
  "billingCycle": "monthly | yearly",
  "discount": {
    "couponCode": "string",
    "discountAmount": "integer",
    "finalAmount": "integer"
  },
  "expiresAt": "datetime"
}
```

### PaymentAnalytics Object
```json
{
  "period": {
    "startDate": "datetime",
    "endDate": "datetime"
  },
  "summary": {
    "totalRevenue": "integer",
    "totalTransactions": "integer",
    "successfulTransactions": "integer",
    "failedTransactions": "integer",
    "successRate": "number",
    "averageTransactionValue": "integer"
  },
  "byProvider": "object",
  "byPlan": "object",
  "trends": {
    "daily": "array"
  }
}
```

---

## Error Responses

### Standard Error Format
```json
{
  "success": false,
  "message": "Error message describing what went wrong",
  "error": "Detailed error information",
  "code": "ERROR_CODE"
}
```

### Common HTTP Status Codes

- **200** - Success
- **201** - Created
- **400** - Bad Request (Invalid input)
- **401** - Unauthorized (Authentication required)
- **402** - Payment Required (Payment failed)
- **403** - Forbidden (Organization not found or insufficient permissions)
- **404** - Not Found (Subscription/Payment not found)
- **409** - Conflict (Duplicate subscription)
- **422** - Unprocessable Entity (Payment verification failed)
- **500** - Internal Server Error

---

## Examples

### Setting up Razorpay Provider
```bash
curl -X POST http://localhost:3000/api/enterprise/payments/setup \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "razorpay",
    "organizationId": "org_123",
    "config": {
      "keyId": "rzp_test_your_key_id",
      "keySecret": "your_secret_key",
      "webhookSecret": "whsec_your_webhook_secret"
    }
  }'
```

### Creating a Checkout Session
```bash
curl -X POST http://localhost:3000/api/enterprise/payments/checkout/create-session \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "planId": "enterprise_monthly",
    "billingCycle": "monthly",
    "organizationId": "org_123",
    "userId": "user_456",
    "customerData": {
      "name": "John Doe",
      "email": "john@enterprise.com"
    }
  }'
```

### Verifying Payment
```bash
curl -X POST http://localhost:3000/api/enterprise/payments/checkout/verify-payment \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "sess_enterprise_123",
    "paymentId": "pay_razorpay_456",
    "signature": "razorpay_signature_hash",
    "organizationId": "org_123",
    "userId": "user_456"
  }'
```

### Getting Payment Analytics
```bash
curl -X GET "http://localhost:3000/api/enterprise/payments/analytics?startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z&provider=razorpay" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Webhook Events

### Razorpay Webhook Events
- `payment.captured` - Payment successfully captured
- `payment.failed` - Payment failed
- `subscription.activated` - Subscription activated
- `subscription.cancelled` - Subscription cancelled
- `subscription.charged` - Subscription payment charged

### Stripe Webhook Events
- `payment_intent.succeeded` - Payment succeeded
- `payment_intent.payment_failed` - Payment failed
- `customer.subscription.created` - Subscription created
- `customer.subscription.updated` - Subscription updated
- `customer.subscription.deleted` - Subscription deleted

### PayPal Webhook Events
- `PAYMENT.CAPTURE.COMPLETED` - Payment completed
- `PAYMENT.CAPTURE.DENIED` - Payment denied
- `BILLING.SUBSCRIPTION.CREATED` - Subscription created
- `BILLING.SUBSCRIPTION.CANCELLED` - Subscription cancelled

---

## Notes

1. **Authentication**: Most endpoints require a valid JWT token in the Authorization header
2. **Webhooks**: Webhook endpoints are public and do not require authentication
3. **Provider Setup**: Configure payment providers before creating subscriptions
4. **Currency Support**: Different providers support different currencies
5. **Webhook Security**: Always verify webhook signatures for security
6. **Test Mode**: Use test API keys for development and testing
7. **Error Handling**: Always check response status and handle payment failures
8. **Idempotency**: Payment operations are idempotent to prevent duplicate charges

---

## Security Considerations

1. **API Keys**: Store payment provider API keys securely
2. **Webhook Verification**: Always verify webhook signatures
3. **HTTPS**: All API calls must use HTTPS in production
4. **PCI Compliance**: Follow PCI DSS guidelines for payment data
5. **Audit Logging**: Log all payment operations for compliance
6. **Rate Limiting**: Implement rate limiting to prevent abuse

---

## Support

For API support and questions:
- Email: payments-support@skira.com
- Documentation: https://docs.skira.com/payments
- Status Page: https://status.skira.com
- Payment Provider Status:
  - Razorpay: https://status.razorpay.com
  - Stripe: https://status.stripe.com
  - PayPal: https://status.paypal.com
