# 🗄️ Database Schema Documentation

## Overview

This document provides comprehensive documentation for the Skira Backend database schema. The database is designed using PostgreSQL with Prisma ORM and follows enterprise-grade patterns for multi-tenant SaaS applications.

## 🏗️ Architecture

### Core Principles

- **Multi-tenant Architecture** - Organization-based data isolation
- **Enterprise Security** - Role-based access control with granular permissions
- **Scalability** - Optimized indexes and efficient relationships
- **Audit Trail** - Comprehensive activity logging
- **API Key Management** - Enterprise-grade API key lifecycle management
- **Notification System** - Multi-channel communication infrastructure

## 📊 Database Models

### 👤 User Management

#### User

Core user entity supporting multiple authentication methods.

**Key Features:**

- Multiple auth methods (OTP, Password, Google)
- Global role system
- Device and session tracking
- Organization memberships

**Authentication Flow:**

```text
User Registration → OTP Verification → User Activation → Organization Invitation
```

#### UserDevice & UserSession

Advanced device fingerprinting and session management for security.

**Security Features:**

- Device fingerprinting for fraud detection
- IP tracking and geo-location
- Trusted device management
- Session expiration and revocation

### 🏢 Organization Management

#### Organization

Multi-tenant organization structure with enterprise features.

**Enterprise Features:**

- **Subscription Management** - Multiple pricing tiers
- **Usage Quotas** - API call limits and tracking
- **IP Whitelisting** - Network-level security
- **SSO Integration** - Enterprise identity providers
- **Webhook Integration** - Real-time event notifications

#### OrganizationMember

Role-based access control with granular permissions.

**Role Hierarchy:**

- **OWNER** - Full organization control
- **ADMIN** - Administrative functions and member management
- **DEVELOPER** - API key creation and project management
- **MEMBER** - Basic organization access
- **BILLING** - Billing and analytics access
- **VIEWER** - Read-only access

#### Project

Environment-based project organization within organizations.

**Project Environments:**

- DEVELOPMENT
- STAGING
- PRODUCTION
- TESTING

### 🔑 API Key Management

#### ApiKey

Enterprise-grade API key management with comprehensive lifecycle tracking.

**Advanced Features:**

- **Environment Isolation** - Keys scoped to specific environments
- **Rate Limiting** - Per-key request limits
- **IP Whitelisting** - Network-level restrictions
- **Scopes & Permissions** - Granular access control
- **Usage Analytics** - Detailed usage tracking
- **Expiration Management** - Automatic key lifecycle

#### ApiKeyUsage

Comprehensive API usage analytics and monitoring.

**Tracking Capabilities:**

- Endpoint-level usage statistics
- Response time monitoring
- Error rate tracking
- Geographic usage patterns
- Cost analysis and billing

### 🔔 Notification System

#### NotificationTemplate

Multi-channel notification template management.

**Supported Channels:**

- **SMS** - Mobile messaging via MSG91/Twilio
- **EMAIL** - Email notifications via SendGrid/Nodemailer
- **PUSH** - Mobile push notifications via FCM/APNS
- **IN_APP** - In-application notifications

#### Notification & NotificationDelivery

Comprehensive notification lifecycle management.

**Delivery Tracking:**

- Provider-specific delivery confirmation
- Read receipts and click tracking
- Retry logic with exponential backoff
- Cost tracking per message
- Delivery analytics and reporting

### 💰 Billing & Subscriptions

#### BillingRecord

Enterprise billing management with detailed usage tracking.

**Billing Features:**

- **Usage-based Billing** - API call-based pricing
- **Multiple Currencies** - Global currency support
- **Invoice Generation** - Automated invoice creation
- **Payment Tracking** - Payment status management

### 🔍 Audit & Compliance

#### AuditLog

Comprehensive audit trail for compliance and security monitoring.

**Audit Capabilities:**

- **Action Tracking** - All CRUD operations logged
- **User Attribution** - Complete user activity trails
- **Resource Tracking** - Changes to all resources
- **Security Events** - Login attempts, permission changes
- **Compliance Reporting** - SOC2/GDPR compliance support

### 🎣 Webhook Management

#### Webhook & WebhookDelivery

Enterprise webhook management with delivery guarantees.

**Webhook Features:**

- **Event Subscriptions** - Configurable event types
- **Signature Verification** - HMAC-based security
- **Retry Policies** - Configurable retry logic
- **Delivery Tracking** - Complete delivery audit trail

## 🔗 Key Relationships

### Organization Hierarchy

```text
Organization
├── OrganizationMembers (Users with Roles)
├── Projects (Environment-based grouping)
├── ApiKeys (Scoped to Organization/Project)
├── Webhooks (Organization-level events)
├── BillingRecords (Usage and payment tracking)
└── AuditLogs (Activity monitoring)
```

### User Data Relationships

```text
User
├── OrganizationMemberships (Multi-tenant access)
├── UserDevices (Security fingerprinting)
├── UserSessions (Authentication tracking)
├── ApiKeys (Created keys)
├── Notifications (Personal notifications)
└── AuditLogs (Activity trail)
```

### Notification Flow

```text
NotificationTemplate
└── Notification (Instance)
    └── NotificationDelivery (Provider delivery)
        └── NotificationStatistics (Analytics)
```

## 📈 Performance Optimizations

### Indexing Strategy

- **Composite Indexes** - Multi-column queries
- **Partial Indexes** - Conditional performance optimization
- **Time-based Indexes** - Efficient date range queries
- **UUID Indexes** - Fast lookup by primary keys

### Query Optimization

- **Relationship Preloading** - Efficient data fetching
- **Pagination Support** - Large dataset handling
- **Caching Layers** - Redis integration points
- **Connection Pooling** - Database connection management

## 🛡️ Security Features

### Data Protection

- **Encryption at Rest** - Sensitive data encryption
- **Hashed Passwords** - bcrypt password security
- **API Key Hashing** - Secure key storage
- **PII Handling** - GDPR-compliant data management

### Access Control

- **Row-Level Security** - Organization data isolation
- **Role-Based Access** - Granular permission system
- **API Rate Limiting** - Abuse prevention
- **IP Whitelisting** - Network-level security

## 🚀 Scalability Considerations

### Horizontal Scaling

- **Tenant Isolation** - Organization-based sharding ready
- **Read Replicas** - Read/write separation support
- **Connection Pooling** - High-concurrency support
- **Async Processing** - Background job integration

### Data Archival

- **Soft Deletes** - Data retention policies
- **Audit Retention** - Compliance-based data lifecycle
- **Usage Analytics** - Historical data aggregation
- **Backup Strategies** - Point-in-time recovery

## 📋 Migration Strategy

### Schema Evolution

- **Prisma Migrations** - Version-controlled schema changes
- **Backward Compatibility** - API version management
- **Data Migration Scripts** - Complex data transformations
- **Rollback Procedures** - Safe deployment practices

### Environment Management

- **Development** - Local development database
- **Staging** - Production-like testing environment
- **Production** - High-availability deployment
- **Testing** - Isolated testing environment

## 🔧 Development Guidelines

### Best Practices

- **Prisma Client** - Type-safe database access
- **Transaction Management** - ACID compliance
- **Error Handling** - Graceful failure management
- **Connection Management** - Resource optimization

### Code Examples

```typescript
// Organization with members
const orgWithMembers = await prisma.organization.findUnique({
  where: { id: organizationId },
  include: {
    members: {
      include: { user: true }
    },
    projects: true,
    apiKeys: {
      where: { status: 'ACTIVE' }
    }
  }
});

// API key usage analytics
const usageStats = await prisma.apiKeyUsage.groupBy({
  by: ['endpoint', 'method'],
  where: {
    apiKeyId: keyId,
    timestamp: {
      gte: startDate,
      lte: endDate
    }
  },
  _count: { id: true },
  _avg: { responseTime: true }
});
```

## 📚 Related Documentation

- **[API Documentation](./api/API_DOCUMENTATION.md)** - Complete API reference
- **[Authentication Guide](./security/AUTHENTICATION_ANALYSIS.md)** - Authentication implementation
- **[Organization Management](./ORGANIZATION_CONTROLLER_DOCUMENTATION_COMPLETE.md)** - Organization API
- **[API Key Management](./API_KEY_MANAGEMENT_COMPLETE.md)** - API key lifecycle
- **[Notification System](./architecture/NOTIFICATION_SYSTEM.md)** - Multi-channel notifications

---

*Database Documentation - Updated: August 3, 2025*
*Schema Version: 1.0*
*Compatibility: PostgreSQL 14+, Prisma 5.x*
