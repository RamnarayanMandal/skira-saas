# Enterprise Payment System Documentation

## Overview

The Enterprise Payment System provides a centralized, multi-provider payment solution for the Skira backend application. It allows organizations to seamlessly integrate and switch between multiple payment providers while maintaining a unified API interface.

## Architecture Components

### 1. Payment Provider Abstraction (`IPaymentProvider`)
- **Purpose**: Unified interface for all payment providers
- **Location**: `src/types/payment.types.ts`
- **Supported Operations**: Customers, Subscriptions, Payments, Plans, Webhooks, Health checks

### 2. Payment Provider Factory (`PaymentProviderFactory`)
- **Purpose**: Centralized provider instantiation and management
- **Location**: `src/services/payment/payment-provider.factory.ts`
- **Features**: Provider registration, capability validation, configuration management

### 3. Central Payment Manager (`CentralPaymentManager`)
- **Purpose**: Orchestrates payment operations across multiple providers
- **Location**: `src/services/payment/central-payment.manager.ts`
- **Features**: Event-driven architecture, analytics, provider health monitoring

### 4. Enterprise Payment Service (`EnterprisePaymentService`)
- **Purpose**: Bridge between legacy system and new centralized payment architecture
- **Location**: `src/services/enterprise-payment.service.ts`
- **Features**: Migration utilities, backward compatibility, organization setup

### 5. Enterprise Payment Controller (`EnterprisePaymentController`)
- **Purpose**: HTTP API endpoints for enterprise payment operations
- **Location**: `src/controllers/enterprise-payment.controller.ts`
- **Features**: CRUD operations, analytics, health checks, webhook processing

## Database Schema

### Core Models

#### PaymentProvider
```prisma
model PaymentProvider {
  id            String   @id @default(uuid())
  name          String   @unique // 'razorpay', 'stripe', 'paypal'
  displayName   String   // 'Razorpay', 'Stripe', 'PayPal'
  isActive      Boolean  @default(true)
  supportedRegions String[] // ['IN'], ['US', 'CA', 'GB']
  supportedCurrencies String[] // ['INR'], ['USD', 'CAD', 'GBP']
  capabilities  Json     // Supported features like subscriptions, refunds
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

#### OrganizationPaymentConfig
```prisma
model OrganizationPaymentConfig {
  id             String   @id @default(uuid())
  organizationId String
  providerId     String
  config         Json     // Encrypted provider-specific configuration
  isPrimary      Boolean  @default(false)
  isActive       Boolean  @default(true)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}
```

#### PaymentSubscription
```prisma
model PaymentSubscription {
  id                 String   @id @default(uuid())
  externalId         String   // Provider's subscription ID
  providerId         String
  organizationId     String
  userId             String
  customerId         String   // PaymentCustomer ID
  planId             String
  status             SubscriptionStatus
  currentPeriodStart DateTime?
  currentPeriodEnd   DateTime?
  cancelAtPeriodEnd  Boolean  @default(false)
  cancelledAt        DateTime?
  metadata           Json?
  notes              Json?
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
}
```

## API Endpoints

### Base URL: `/api/enterprise/payments`

#### 1. Configuration Management

**GET /config**
- Get organization payment configuration
- Returns: List of configured providers

**POST /setup**
- Setup payment provider for organization
- Body: `{ provider, config }`
- Currently supports: Razorpay

#### 2. Subscription Management

**POST /subscriptions**
- Create enterprise subscription
- Body: `{ planId, customerData }`

**PUT /subscriptions/:id**
- Update subscription
- Body: `{ planId?, metadata?, notes? }`

**POST /subscriptions/:id/cancel**
- Cancel subscription
- Body: `{ cancelAtPeriodEnd?, reason? }`

#### 3. Migration

**POST /migrate/:subscriptionId**
- Migrate existing subscription to centralized system

#### 4. Analytics & Monitoring

**GET /analytics**
- Get payment analytics
- Query: `{ startDate?, endDate?, provider? }`

**GET /health**
- Health check for all payment providers

**GET /providers**
- Get supported payment providers

#### 5. Webhooks

**POST /webhook/:provider**
- Unified webhook endpoint for all providers
- Public endpoint (no authentication required)

## Provider Implementations

### 1. Razorpay Provider (`RazorpayProvider`)
- **Status**: ✅ Fully Implemented
- **Location**: `src/services/payment/providers/razorpay.provider.ts`
- **Features**: Complete integration with Razorpay SDK
- **Supported Operations**: All IPaymentProvider methods

### 2. Stripe Provider (`StripeProvider`)
- **Status**: 🚧 Placeholder
- **Location**: `src/services/payment/providers/stripe.provider.ts`
- **Features**: Placeholder implementation ready for development

### 3. PayPal Provider (`PayPalProvider`)
- **Status**: 🚧 Placeholder
- **Location**: `src/services/payment/providers/paypal.provider.ts`
- **Features**: Placeholder implementation ready for development

## Usage Examples

### 1. Setup Organization Payment Provider

```typescript
// Setup Razorpay for an organization
await enterprisePaymentService.setupOrganizationPayments(organizationId, {
  keyId: 'rzp_test_...',
  keySecret: 'your_key_secret',
  webhookSecret: 'your_webhook_secret'
});
```

### 2. Create Subscription

```typescript
// Create subscription using centralized system
const subscription = await enterprisePaymentService.createSubscription(
  organizationId,
  userId,
  planId,
  {
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+919876543210'
  }
);
```

### 3. Migrate Existing Subscription

```typescript
// Migrate legacy subscription to centralized system
const migratedSubscription = await enterprisePaymentService.migrateSubscription(
  'existing_subscription_id',
  organizationId
);
```

### 4. Process Webhook

```typescript
// Process webhook from any provider
await enterprisePaymentService.processWebhook(
  'razorpay',
  webhookSignature,
  webhookPayload,
  rawBody
);
```

## Security Features

### 1. Configuration Encryption
- All provider configurations are encrypted before storage
- Sensitive keys are never logged or exposed in responses

### 2. Webhook Signature Verification
- All webhook payloads are verified using provider-specific signatures
- Prevents unauthorized webhook processing

### 3. Organization Isolation
- Each organization has isolated payment configurations
- Cross-organization access is prevented

### 4. Audit Trail
- All payment events are logged with timestamps
- Complete transaction history is maintained

## Migration Strategy

### From Legacy Razorpay Integration

1. **Phase 1**: Setup centralized payment providers
2. **Phase 2**: Migrate existing subscriptions using migration utilities
3. **Phase 3**: Update webhook endpoints to use centralized processing
4. **Phase 4**: Deprecate legacy payment endpoints

### Database Migration

```bash
# Generate Prisma client with new models
bun run prisma generate

# Apply database migration
bun run prisma migrate dev --name add_centralized_payment_system
```

## Error Handling

### Payment Provider Errors
```typescript
class PaymentProviderError extends Error {
  constructor(message: string, provider: string, code?: string) {
    super(message);
    this.name = 'PaymentProviderError';
    this.provider = provider;
    this.code = code;
  }
}
```

### Common Error Scenarios
- Provider configuration missing
- Invalid webhook signature
- Subscription not found
- Provider API rate limiting
- Network connectivity issues

## Monitoring & Analytics

### Health Checks
- Provider API availability
- Response time monitoring
- Error rate tracking

### Payment Analytics
- Revenue metrics
- Subscription lifecycle tracking
- Provider performance comparison
- Failed payment analysis

## Future Enhancements

### Planned Features
1. **Multi-Currency Support**: Handle multiple currencies per organization
2. **Payment Method Management**: Save and manage customer payment methods
3. **Dunning Management**: Automated retry logic for failed payments
4. **Revenue Recognition**: Advanced revenue tracking and reporting
5. **Tax Calculation**: Integration with tax calculation services
6. **Invoice Generation**: Automated invoice creation and delivery

### Provider Roadmap
1. **Stripe Integration**: Complete Stripe provider implementation
2. **PayPal Integration**: Complete PayPal provider implementation
3. **Regional Providers**: Add support for regional payment providers
4. **Cryptocurrency**: Support for crypto payment processors

## Best Practices

### Configuration Management
- Store sensitive configuration in environment variables
- Use encrypted storage for provider secrets
- Implement configuration validation

### Error Handling
- Implement circuit breaker pattern for provider APIs
- Use exponential backoff for retries
- Log all errors with correlation IDs

### Performance
- Cache provider configurations
- Implement connection pooling
- Use async/await for all provider operations

### Security
- Validate all webhook signatures
- Implement rate limiting on webhook endpoints
- Use HTTPS for all provider communications

## Troubleshooting

### Common Issues

1. **Provider Configuration Error**
   - Check provider credentials
   - Verify webhook URL configuration
   - Ensure proper permissions

2. **Webhook Processing Failure**
   - Verify webhook signature
   - Check provider webhook settings
   - Review error logs

3. **Subscription Creation Failure**
   - Validate plan exists in provider
   - Check customer data format
   - Verify organization has active provider

### Debug Commands

```bash
# Check provider health
curl GET /api/enterprise/payments/health

# Test webhook endpoint
curl POST /api/enterprise/payments/webhook/razorpay \
  -H "x-razorpay-signature: test_signature" \
  -d '{"event": "test"}'

# Get organization configuration
curl GET /api/enterprise/payments/config \
  -H "Authorization: Bearer <token>"
```

## Support

For technical support or questions regarding the Enterprise Payment System:

1. Check the troubleshooting section above
2. Review error logs in the application
3. Consult provider documentation for specific provider issues
4. Contact the development team for system-related issues

---

*Last Updated: [Current Date]*
*Version: 1.0.0*
