# Enterprise Payment System

A comprehensive, centralized payment management system for enterprise applications with support for multiple payment providers including Razorpay, Stripe, and PayPal.

## 🏗️ Architecture Overview

The Enterprise Payment System provides a unified interface for managing payments across multiple providers while maintaining provider-specific configurations and webhook handling.

### Key Features

- **Multi-Provider Support**: Razorpay (fully implemented), Stripe & PayPal (coming soon)
- **Centralized Management**: Single API for all payment operations
- **Subscription Management**: Complete subscription lifecycle management
- **Webhook Processing**: Unified webhook handling for all providers
- **Analytics & Reporting**: Comprehensive payment analytics
- **Security**: Signature verification, audit logging, and secure configurations
- **Health Monitoring**: Real-time provider health checks

## 📁 Directory Structure

```
src/domains/payment/
├── controllers/
│   ├── enterprise-payment.controller.ts    # Main payment controller
│   ├── indian-payment.controller.ts        # Indian payment specific
│   └── razorpay-webhook.controller.ts      # Webhook handling
├── routes/
│   ├── enterprise-payment.routes.ts        # Main payment routes
│   ├── indian-payment.routes.ts            # Indian payment routes
│   └── payment.routes.ts                   # General payment routes
├── services/
│   ├── enterprise-payment.service.ts       # Core payment service
│   ├── razorpay.service.ts                 # Razorpay integration
│   └── providers/
│       └── central-payment.manager.ts      # Provider management
├── types/
│   └── payment.types.ts                    # TypeScript definitions
└── README.md                               # This file
```

## 🚀 Quick Start

### 1. Environment Setup

Add the following environment variables to your `.env` file:

```bash
# Payment Provider Configuration
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=webhook_secret_key

# Stripe Configuration (Coming Soon)
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxx
STRIPE_SECRET_KEY=sk_test_xxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxx

# PayPal Configuration (Coming Soon)
PAYPAL_CLIENT_ID=xxxxxxxx
PAYPAL_CLIENT_SECRET=xxxxxxxx
PAYPAL_WEBHOOK_ID=xxxxxxxx
```

### 2. Database Setup

Run the payment-related migrations:

```bash
bun run prisma:migrate
```

### 3. Initialize Payment Service

```typescript
import { EnterprisePaymentService } from './services/enterprise-payment.service';

const paymentService = await EnterprisePaymentService.getInstance();
```

## 📚 API Documentation

### Base URL: `/api/enterprise/payments`

All endpoints require authentication via Bearer token.

### Core Endpoints

#### 1. Setup Payment Provider
**POST** `/setup`

Configure a payment provider for your organization.

```json
{
  "provider": "razorpay",
  "organizationId": "org_123",
  "config": {
    "keyId": "rzp_test_xxxxxxxx",
    "keySecret": "xxxxxxxxxxxxxxxx",
    "webhookSecret": "webhook_secret_key"
  }
}
```

#### 2. Get Payment Configuration
**GET** `/config`

Retrieve current payment provider configuration.

#### 3. Create Checkout Session
**POST** `/checkout/create-session`

Create a payment checkout session.

```json
{
  "planId": "enterprise_monthly",
  "billingCycle": "monthly",
  "organizationId": "org_123",
  "userId": "user_123",
  "customerData": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+919876543210"
  }
}
```

#### 4. Verify Payment
**POST** `/checkout/verify-payment`

Verify payment after successful checkout.

```json
{
  "sessionId": "sess_1234567890",
  "paymentId": "pay_1234567890",
  "signature": "razorpay_signature",
  "organizationId": "org_123",
  "userId": "user_123"
}
```

#### 5. Handle Payment Success
**POST** `/success`

Handle payment success callback from frontend.

```json
{
  "paymentId": "pay_1234567890",
  "signature": "razorpay_signature",
  "sessionId": "sess_1234567890",
  "organizationId": "org_123",
  "userId": "user_123"
}
```

### Subscription Management

#### 6. Create Subscription
**POST** `/subscriptions`

Create a new subscription.

```json
{
  "planId": "enterprise_monthly",
  "organizationId": "org_123",
  "userId": "user_123",
  "customerData": {
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### 7. Update Subscription
**PUT** `/subscriptions/:id`

Update subscription details.

```json
{
  "planId": "enterprise_yearly",
  "metadata": {
    "upgrade_reason": "better_pricing"
  }
}
```

#### 8. Cancel Subscription
**POST** `/subscriptions/:id/cancel`

Cancel a subscription.

```json
{
  "cancelAtPeriodEnd": true,
  "reason": "Switching to different plan"
}
```

### Analytics & Monitoring

#### 9. Get Payment Analytics
**GET** `/analytics?startDate=2024-01-01&endDate=2024-01-31`

Retrieve payment analytics and reports.

#### 10. Health Check
**GET** `/health`

Check health status of all payment providers.

#### 11. Get Supported Providers
**GET** `/providers`

Get list of supported payment providers.

### Webhook Handling

#### 12. Unified Webhook
**POST** `/webhook/:provider`

Handle webhooks from payment providers (no authentication required).

**Headers:**
- `x-razorpay-signature` (for Razorpay)
- `stripe-signature` (for Stripe)

## 🔧 Implementation Examples

### Frontend Integration (React/Next.js)

```typescript
// Create checkout session
const createCheckoutSession = async (planId: string) => {
  const response = await fetch('/api/enterprise/payments/checkout/create-session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({
      planId,
      organizationId: 'org_123',
      userId: 'user_123',
      customerData: {
        name: 'John Doe',
        email: 'john@example.com'
      }
    })
  });

  const { data } = await response.json();
  
  // Initialize Razorpay checkout
  const options = {
    key: data.key,
    amount: data.amount,
    currency: data.currency,
    name: data.name,
    description: data.description,
    order_id: data.order_id,
    handler: function (response: any) {
      // Handle payment success
      handlePaymentSuccess(response);
    },
    prefill: data.prefill,
    theme: data.theme
  };

  const rzp = new (window as any).Razorpay(options);
  rzp.open();
};

// Handle payment success
const handlePaymentSuccess = async (response: any) => {
  const result = await fetch('/api/enterprise/payments/success', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify({
      paymentId: response.razorpay_payment_id,
      signature: response.razorpay_signature,
      sessionId: sessionId,
      organizationId: 'org_123',
      userId: 'user_123'
    })
  });

  const { data } = await result.json();
  console.log('Payment successful:', data);
};
```

### Backend Service Usage

```typescript
import { EnterprisePaymentService } from './services/enterprise-payment.service';

class PaymentManager {
  private paymentService: EnterprisePaymentService;

  constructor() {
    this.initializePaymentService();
  }

  private async initializePaymentService() {
    this.paymentService = await EnterprisePaymentService.getInstance();
  }

  async setupOrganizationPayments(organizationId: string, config: any) {
    return await this.paymentService.setupOrganizationPayments(organizationId, config);
  }

  async createSubscription(organizationId: string, userId: string, planId: string) {
    return await this.paymentService.createSubscription(organizationId, userId, planId);
  }

  async getAnalytics(organizationId: string, filters: any) {
    return await this.paymentService.getAnalytics(organizationId, filters);
  }
}
```

## 🛡️ Security Considerations

### 1. Signature Verification

All webhook calls are verified using provider-specific signatures:

```typescript
// Razorpay signature verification
const expectedSignature = crypto
  .createHmac('sha256', webhookSecret)
  .update(`${orderId}|${paymentId}`)
  .digest('hex');

if (signature !== expectedSignature) {
  throw new Error('Invalid signature');
}
```

### 2. Secure Configuration Storage

Payment provider credentials are stored securely:

- **Development**: Environment variables
- **Production**: AWS Secrets Manager or similar
- **Database**: Encrypted configuration storage

### 3. Audit Logging

All payment operations are logged for audit purposes:

```typescript
logger.info('Payment processed', {
  paymentId,
  amount,
  currency,
  status,
  userId,
  organizationId
});
```

## 📊 Database Schema

### Payment Providers

```sql
CREATE TABLE payment_providers (
  id              CUID PRIMARY KEY,
  organization_id CUID REFERENCES organizations(id),
  provider_id     VARCHAR NOT NULL, -- 'razorpay', 'stripe', 'paypal'
  is_primary      BOOLEAN DEFAULT false,
  config          JSON NOT NULL,    -- Encrypted provider configuration
  status          ENUM('active', 'inactive', 'error') DEFAULT 'active',
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);
```

### Payment Sessions

```sql
CREATE TABLE payment_sessions (
  id              CUID PRIMARY KEY,
  session_id      VARCHAR UNIQUE NOT NULL,
  organization_id CUID REFERENCES organizations(id),
  user_id         CUID REFERENCES users(id),
  plan_id         VARCHAR NOT NULL,
  amount          INTEGER NOT NULL, -- Amount in smallest currency unit
  currency        VARCHAR NOT NULL,
  provider        VARCHAR NOT NULL,
  status          ENUM('created', 'pending', 'completed', 'failed', 'expired'),
  expires_at      TIMESTAMP NOT NULL,
  metadata        JSON,
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);
```

### Subscriptions

```sql
CREATE TABLE subscriptions (
  id                      CUID PRIMARY KEY,
  user_id                 CUID REFERENCES users(id),
  plan_id                 VARCHAR NOT NULL,
  status                  ENUM('active', 'canceled', 'past_due', 'trialing'),
  current_period_start    TIMESTAMP,
  current_period_end      TIMESTAMP,
  razorpay_subscription_id VARCHAR,
  stripe_subscription_id  VARCHAR,
  paypal_subscription_id  VARCHAR,
  metadata                JSON,
  created_at              TIMESTAMP DEFAULT NOW(),
  updated_at              TIMESTAMP DEFAULT NOW()
);
```

## 🧪 Testing

### Unit Tests

```bash
# Run payment service tests
bun test src/domains/payment/services/

# Run controller tests
bun test src/domains/payment/controllers/

# Run integration tests
bun test tests/integration/payment.integration.test.ts
```

### Manual Testing

```bash
# Test payment setup
curl -X POST http://localhost:8080/api/enterprise/payments/setup \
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

# Test checkout session creation
curl -X POST http://localhost:8080/api/enterprise/payments/checkout/create-session \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "planId": "enterprise_monthly",
    "organizationId": "org_123",
    "userId": "user_123"
  }'
```

## 🚀 Deployment

### Production Checklist

- [ ] Configure production payment provider credentials
- [ ] Set up webhook endpoints with proper SSL
- [ ] Configure webhook signature verification
- [ ] Set up monitoring and alerting
- [ ] Enable audit logging
- [ ] Configure backup and recovery
- [ ] Test payment flows in staging environment

### Environment Variables

```bash
# Production Payment Configuration
RAZORPAY_KEY_ID=rzp_live_xxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=production_webhook_secret

# Monitoring
PAYMENT_MONITORING_ENABLED=true
PAYMENT_ALERT_EMAIL=alerts@company.com

# Security
PAYMENT_SIGNATURE_VERIFICATION=true
PAYMENT_AUDIT_LOGGING=true
```

## 🔍 Troubleshooting

### Common Issues

1. **"Provider not configured"**
   - Ensure payment provider is set up via `/setup` endpoint
   - Check organization has primary provider configured

2. **"Invalid signature"**
   - Verify webhook secret configuration
   - Check signature generation logic
   - Ensure proper signature headers

3. **"Payment session expired"**
   - Sessions expire after 15 minutes
   - Create new session for payment

4. **"Provider health check failed"**
   - Check provider API credentials
   - Verify network connectivity
   - Check provider service status

### Debug Mode

Enable debug logging:

```bash
DEBUG=payment:*
LOG_LEVEL=debug
```

### Health Monitoring

```bash
# Check payment system health
curl http://localhost:8080/api/enterprise/payments/health

# Check specific provider
curl "http://localhost:8080/api/enterprise/payments/health?provider=razorpay"
```

## 📈 Analytics & Reporting

### Key Metrics

- **Revenue**: Total payment volume
- **Conversion Rate**: Successful payments vs attempts
- **Provider Performance**: Success rates by provider
- **Subscription Metrics**: Active subscriptions, churn rate
- **Error Analysis**: Failed payment reasons

### Analytics Endpoints

```bash
# Get payment analytics
curl "http://localhost:8080/api/enterprise/payments/analytics?startDate=2024-01-01&endDate=2024-01-31"

# Get provider-specific analytics
curl "http://localhost:8080/api/enterprise/payments/analytics?provider=razorpay"
```

## 🤝 Contributing

1. Follow the existing code structure
2. Add comprehensive tests for new features
3. Update documentation for API changes
4. Follow security best practices
5. Add proper error handling and logging

## 📄 License

This project is part of the Skira SaaS Backend and follows the same licensing terms.

---

For more detailed information, see the [main documentation](./docs/) and [API reference](./docs/api/).
