# Centralized Payment System Architecture

## 🎯 Overview

Enterprise-ready centralized payment system that supports multiple payment providers with a unified interface. The system is designed to be decoupled, scalable, and easily extensible for new payment providers.

## 🏗️ Architecture Principles

### 1. **Provider Abstraction Layer**
- Unified interface for all payment providers
- Strategy pattern for provider-specific implementations
- Factory pattern for provider instantiation
- Configuration-driven provider selection

### 2. **Event-Driven Architecture**
- Payment events published to event bus
- Webhook standardization across providers
- Asynchronous payment processing
- Event sourcing for payment history

### 3. **Enterprise Database Design**
- Provider-agnostic payment models
- Complete audit trail
- Idempotency support
- Comprehensive transaction tracking

### 4. **Multi-Tenant Support**
- Organization-level payment configurations
- Provider selection per organization
- Custom pricing and features
- Isolated payment contexts

## 📊 Database Schema Design

### Core Payment Models

```prisma
// Payment Providers Management
model PaymentProvider {
  id                String                    @id @default(cuid())
  name              String                    @unique // 'razorpay', 'stripe', 'paypal'
  displayName       String                    // 'Razorpay', 'Stripe', 'PayPal'
  isActive          Boolean                   @default(true)
  supportedRegions  String[]                  @default([])
  supportedCurrencies String[]                @default([])
  configuration     Json                      @default("{}")
  webhookEndpoint   String?                   
  createdAt         DateTime                  @default(now())
  updatedAt         DateTime                  @updatedAt
  
  // Relations
  organizationConfigs OrganizationPaymentConfig[]
  transactions        PaymentTransaction[]
  
  @@map("payment_providers")
}

// Organization-specific payment configurations
model OrganizationPaymentConfig {
  id               String                    @id @default(cuid())
  organizationId   String                    
  providerId       String                    
  isPrimary        Boolean                   @default(false)
  isActive         Boolean                   @default(true)
  configuration    Json                      @default("{}")
  credentials      Json                      @default("{}") // Encrypted
  webhookSecret    String?                   // Encrypted
  createdAt        DateTime                  @default(now())
  updatedAt        DateTime                  @updatedAt
  
  // Relations
  organization     Organization              @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  provider         PaymentProvider           @relation(fields: [providerId], references: [id], onDelete: Cascade)
  
  @@unique([organizationId, providerId])
  @@index([organizationId])
  @@index([providerId])
  @@map("organization_payment_configs")
}

// Unified customer model across providers
model PaymentCustomer {
  id                String                    @id @default(cuid())
  userId            String                    
  organizationId    String?                   
  providerId        String                    
  providerCustomerId String                   // Provider-specific customer ID
  email             String?                   
  name              String?                   
  phone             String?                   
  metadata          Json                      @default("{}")
  createdAt         DateTime                  @default(now())
  updatedAt         DateTime                  @updatedAt
  
  // Relations
  user              User                      @relation(fields: [userId], references: [id], onDelete: Cascade)
  organization      Organization?             @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  provider          PaymentProvider           @relation(fields: [providerId], references: [id], onDelete: Cascade)
  subscriptions     PaymentSubscription[]
  transactions      PaymentTransaction[]
  
  @@unique([userId, providerId])
  @@unique([providerCustomerId, providerId])
  @@index([userId])
  @@index([organizationId])
  @@index([providerId])
  @@map("payment_customers")
}

// Unified subscription model
model PaymentSubscription {
  id                    String                    @id @default(cuid())
  customerId            String                    
  planId                String                    
  providerId            String                    
  providerSubscriptionId String                   // Provider-specific subscription ID
  status                PaymentSubscriptionStatus @default(PENDING)
  currentPeriodStart    DateTime?                 
  currentPeriodEnd      DateTime?                 
  trialStart           DateTime?                 
  trialEnd             DateTime?                 
  cancelAtPeriodEnd    Boolean                   @default(false)
  canceledAt           DateTime?                 
  metadata             Json                      @default("{}")
  createdAt            DateTime                  @default(now())
  updatedAt            DateTime                  @updatedAt
  
  // Relations
  customer             PaymentCustomer           @relation(fields: [customerId], references: [id], onDelete: Cascade)
  plan                 Plan                      @relation(fields: [planId], references: [id], onDelete: Cascade)
  provider             PaymentProvider           @relation(fields: [providerId], references: [id], onDelete: Cascade)
  transactions         PaymentTransaction[]
  events              PaymentEvent[]
  
  @@unique([providerSubscriptionId, providerId])
  @@index([customerId])
  @@index([planId])
  @@index([providerId])
  @@index([status])
  @@map("payment_subscriptions")
}

// Unified transaction model
model PaymentTransaction {
  id                  String                    @id @default(cuid())
  subscriptionId      String?                   
  customerId          String                    
  providerId          String                    
  providerTransactionId String?                 // Provider-specific transaction ID
  type                PaymentTransactionType    
  status              PaymentTransactionStatus  @default(PENDING)
  amount              Decimal                   @db.Decimal(12, 2)
  currency            String                    @default("INR")
  description         String?                   
  invoiceUrl          String?                   
  receiptUrl          String?                   
  failureReason       String?                   
  metadata            Json                      @default("{}")
  processedAt         DateTime?                 
  createdAt           DateTime                  @default(now())
  updatedAt           DateTime                  @updatedAt
  
  // Relations
  subscription        PaymentSubscription?      @relation(fields: [subscriptionId], references: [id], onDelete: SetNull)
  customer            PaymentCustomer           @relation(fields: [customerId], references: [id], onDelete: Cascade)
  provider            PaymentProvider           @relation(fields: [providerId], references: [id], onDelete: Cascade)
  events              PaymentEvent[]
  refunds             PaymentRefund[]
  
  @@unique([providerTransactionId, providerId])
  @@index([subscriptionId])
  @@index([customerId])
  @@index([providerId])
  @@index([status])
  @@index([type])
  @@index([createdAt])
  @@map("payment_transactions")
}

// Payment events for audit and debugging
model PaymentEvent {
  id               String                    @id @default(cuid())
  transactionId    String?                   
  subscriptionId   String?                   
  providerId       String                    
  eventType        String                    // 'payment.success', 'subscription.activated', etc.
  eventData        Json                      @default("{}")
  webhookId        String?                   // Provider webhook ID
  isProcessed      Boolean                   @default(false)
  processedAt      DateTime?                 
  errorMessage     String?                   
  retryCount       Int                       @default(0)
  createdAt        DateTime                  @default(now())
  
  // Relations
  transaction      PaymentTransaction?       @relation(fields: [transactionId], references: [id], onDelete: SetNull)
  subscription     PaymentSubscription?      @relation(fields: [subscriptionId], references: [id], onDelete: SetNull)
  provider         PaymentProvider           @relation(fields: [providerId], references: [id], onDelete: Cascade)
  
  @@index([transactionId])
  @@index([subscriptionId])
  @@index([providerId])
  @@index([eventType])
  @@index([isProcessed])
  @@index([createdAt])
  @@map("payment_events")
}

// Refund tracking
model PaymentRefund {
  id                String                    @id @default(cuid())
  transactionId     String                    
  providerId        String                    
  providerRefundId  String?                   // Provider-specific refund ID
  amount            Decimal                   @db.Decimal(12, 2)
  currency          String                    @default("INR")
  reason            String?                   
  status            PaymentRefundStatus       @default(PENDING)
  processedAt       DateTime?                 
  metadata          Json                      @default("{}")
  createdAt         DateTime                  @default(now())
  updatedAt         DateTime                  @updatedAt
  
  // Relations
  transaction       PaymentTransaction        @relation(fields: [transactionId], references: [id], onDelete: Cascade)
  provider          PaymentProvider           @relation(fields: [providerId], references: [id], onDelete: Cascade)
  
  @@unique([providerRefundId, providerId])
  @@index([transactionId])
  @@index([providerId])
  @@index([status])
  @@map("payment_refunds")
}

// Enhanced Plan model with provider integration
model Plan {
  id                    String                    @id @default(cuid())
  name                  String                    @unique
  displayName           String                    
  description           String?                   
  price                 Decimal                   @db.Decimal(10, 2)
  currency              String                    @default("INR")
  interval              PlanInterval              @default(MONTHLY)
  intervalCount         Int                       @default(1)
  apiLimit              Int                       
  features              Json                      @default("[]")
  isActive              Boolean                   @default(true)
  metadata              Json                      @default("{}")
  createdAt             DateTime                  @default(now())
  updatedAt             DateTime                  @updatedAt
  
  // Relations
  providerPlans         PlanProviderMapping[]
  subscriptions         PaymentSubscription[]
  
  @@map("plans")
}

// Plan to provider mapping
model PlanProviderMapping {
  id                String                    @id @default(cuid())
  planId            String                    
  providerId        String                    
  providerPlanId    String                    // Provider-specific plan ID
  isActive          Boolean                   @default(true)
  configuration     Json                      @default("{}")
  createdAt         DateTime                  @default(now())
  updatedAt         DateTime                  @updatedAt
  
  // Relations
  plan              Plan                      @relation(fields: [planId], references: [id], onDelete: Cascade)
  provider          PaymentProvider           @relation(fields: [providerId], references: [id], onDelete: Cascade)
  
  @@unique([planId, providerId])
  @@unique([providerPlanId, providerId])
  @@index([planId])
  @@index([providerId])
  @@map("plan_provider_mappings")
}
```

### Enums

```prisma
enum PaymentSubscriptionStatus {
  PENDING
  TRIALING
  ACTIVE
  PAST_DUE
  CANCELED
  UNPAID
  INCOMPLETE
  INCOMPLETE_EXPIRED
  PAUSED
}

enum PaymentTransactionType {
  SUBSCRIPTION_CREATION
  SUBSCRIPTION_RENEWAL
  SUBSCRIPTION_UPGRADE
  SUBSCRIPTION_DOWNGRADE
  ONE_TIME_PAYMENT
  REFUND
  PARTIAL_REFUND
  ADDON_PURCHASE
}

enum PaymentTransactionStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  CANCELED
  REFUNDED
  PARTIALLY_REFUNDED
}

enum PaymentRefundStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  CANCELED
}

enum PlanInterval {
  DAY
  WEEK
  MONTH
  YEAR
}
```

## 🔧 Implementation Architecture

### 1. **Payment Provider Interface**

```typescript
interface IPaymentProvider {
  // Customer Management
  createCustomer(data: CreateCustomerData): Promise<Customer>;
  updateCustomer(id: string, data: UpdateCustomerData): Promise<Customer>;
  deleteCustomer(id: string): Promise<void>;
  
  // Subscription Management
  createSubscription(data: CreateSubscriptionData): Promise<Subscription>;
  updateSubscription(id: string, data: UpdateSubscriptionData): Promise<Subscription>;
  cancelSubscription(id: string, options?: CancelOptions): Promise<Subscription>;
  
  // Transaction Management
  createPayment(data: CreatePaymentData): Promise<Transaction>;
  refundPayment(id: string, amount?: number): Promise<Refund>;
  
  // Webhook Management
  verifyWebhook(payload: string, signature: string, secret: string): boolean;
  parseWebhookEvent(payload: any): PaymentWebhookEvent;
}
```

### 2. **Payment Service Factory**

```typescript
class PaymentServiceFactory {
  static create(provider: string, config: any): IPaymentProvider {
    switch (provider) {
      case 'razorpay':
        return new RazorpayProvider(config);
      case 'stripe':
        return new StripeProvider(config);
      case 'paypal':
        return new PayPalProvider(config);
      default:
        throw new Error(`Unsupported payment provider: ${provider}`);
    }
  }
}
```

### 3. **Central Payment Manager**

```typescript
class CentralPaymentManager {
  // Organization-based provider selection
  async getProviderForOrganization(orgId: string): Promise<IPaymentProvider>;
  
  // Unified subscription operations
  async createSubscription(orgId: string, data: any): Promise<PaymentSubscription>;
  async updateSubscription(subscriptionId: string, data: any): Promise<PaymentSubscription>;
  async cancelSubscription(subscriptionId: string, options?: any): Promise<PaymentSubscription>;
  
  // Event processing
  async processWebhookEvent(providerId: string, event: any): Promise<void>;
  
  // Transaction management
  async processTransaction(data: any): Promise<PaymentTransaction>;
}
```

## 🚀 Key Benefits

### 1. **Multi-Provider Support**
- Easy integration of new payment providers
- Failover capabilities between providers
- Region-specific provider selection
- Cost optimization through provider comparison

### 2. **Enterprise Features**
- Complete audit trail
- Idempotency support
- Webhook standardization
- Event-driven architecture
- Multi-tenant isolation

### 3. **Scalability**
- Provider-agnostic data models
- Horizontal scaling support
- Asynchronous processing
- Event sourcing capabilities

### 4. **Security**
- Encrypted credential storage
- Webhook signature verification
- PCI compliance ready
- Secure API design

### 5. **Monitoring & Analytics**
- Payment success rates
- Provider performance metrics
- Transaction analytics
- Revenue tracking
- Churn analysis

## 📈 Migration Strategy

### Phase 1: Core Infrastructure
1. Implement new database schema
2. Create payment provider interfaces
3. Migrate Razorpay to new architecture
4. Update existing subscription flows

### Phase 2: Provider Expansion
1. Add Stripe integration
2. Add PayPal integration
3. Implement provider selection logic
4. Add failover mechanisms

### Phase 3: Enterprise Features
1. Advanced analytics
2. Multi-currency support
3. Tax calculation integration
4. Revenue recognition
5. Dunning management

## 🔒 Security Considerations

### 1. **Credential Management**
- Environment-based configuration
- Encrypted database storage
- Rotation capabilities
- Access logging

### 2. **Webhook Security**
- Signature verification
- IP whitelisting
- Rate limiting
- Replay attack prevention

### 3. **Data Privacy**
- PII encryption
- Data retention policies
- GDPR compliance
- Audit logging

## 📊 Performance Metrics

### 1. **System Metrics**
- Payment success rate: >99%
- Webhook processing time: <500ms
- Transaction lookup time: <100ms
- Provider failover time: <5s

### 2. **Business Metrics**
- Monthly recurring revenue (MRR)
- Customer lifetime value (CLV)
- Churn rate
- Average revenue per user (ARPU)

This architecture provides a robust, scalable, and enterprise-ready payment system that can grow with your business needs while maintaining high performance and security standards.
