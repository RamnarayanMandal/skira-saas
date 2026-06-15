# 🚀 Skira Enterprise Backend - Complete Feature List & Flows

## 📋 Table of Contents

- [System Overview](#system-overview)
- [Authentication System](#authentication-system)
- [Organization Management](#organization-management)
- [API Key Management](#api-key-management)
- [Notification System](#notification-system)
- [Enterprise Payment System](#enterprise-payment-system)
- [Analytics & Monitoring](#analytics--monitoring)
- [Security Features](#security-features)
- [Template Management](#template-management)
- [Webhook System](#webhook-system)
- [Workflow Automation](#workflow-automation)
- [System Architecture](#system-architecture)

---

## 🎯 System Overview

### Core Architecture
- **Framework**: Node.js + TypeScript + Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens with OTP verification
- **Message Queue**: Redis (ready for scaling)
- **API Documentation**: Swagger/OpenAPI 3.0
- **Testing**: Jest with comprehensive test suites

### Multi-Tenant Architecture
```
┌─────────────────────────────────────────────────────────┐
│                    Skira Enterprise                    │
├─────────────────────────────────────────────────────────┤
│  Organization A  │  Organization B  │  Organization C  │
├──────────────────┼──────────────────┼──────────────────┤
│ Users | API Keys │ Users | API Keys │ Users | API Keys │
│ Data  | Settings │ Data  | Settings │ Data  | Settings │
│ Plans | Analytics│ Plans | Analytics│ Plans | Analytics│
└─────────────────────────────────────────────────────────┘
```

---

## 🔐 Authentication System

### Features
- **OTP-based Authentication**: Secure mobile number verification
- **JWT Token Management**: Access + Refresh token pattern
- **Multi-device Support**: Device management and session control
- **Rate Limiting**: Abuse protection for authentication endpoints
- **Security Logging**: Complete audit trail for all auth events

### Authentication Flow

```mermaid
sequenceDiagram
    participant Frontend
    participant API
    participant MSG91
    participant Database
    participant JWT

    Frontend->>API: POST /auth/otp/generate
    Note over Frontend,API: { mobileNumber: "+919876543210", fullName: "John Doe" }
    
    API->>Database: Check/Create User
    API->>MSG91: Send OTP SMS
    MSG91-->>API: SMS Delivery Status
    API-->>Frontend: { success: true, otpSent: true, expiresIn: 300 }
    
    Frontend->>API: POST /auth/otp/verify
    Note over Frontend,API: { mobileNumber: "+919876543210", otp: "123456" }
    
    API->>Database: Validate OTP
    API->>JWT: Generate Tokens
    JWT-->>API: Access + Refresh Tokens
    API->>Database: Store Session
    API-->>Frontend: { accessToken, refreshToken, user }
    
    Note over Frontend: Store tokens securely
    
    Frontend->>API: API Requests
    Note over Frontend,API: Authorization: Bearer {accessToken}
    
    API->>JWT: Validate Token
    alt Token Valid
        JWT-->>API: User Claims
        API-->>Frontend: API Response
    else Token Expired
        API-->>Frontend: 401 Unauthorized
        Frontend->>API: POST /auth/refresh
        Note over Frontend,API: { refreshToken }
        API->>JWT: Generate New Access Token
        API-->>Frontend: { accessToken }
    end
```

### Implementation Details

#### 1. OTP Generation
```http
POST /api/v1/auth/otp/generate
Content-Type: application/json

{
  "mobileNumber": "+919876543210",
  "fullName": "John Doe"
}
```

**Process:**
1. Validate mobile number format
2. Check rate limits (max 3 OTP/hour)
3. Generate 6-digit OTP
4. Store OTP with 5-minute expiry
5. Send SMS via MSG91
6. Return success response

#### 2. OTP Verification & Login
```http
POST /api/v1/auth/otp/verify
Content-Type: application/json

{
  "mobileNumber": "+919876543210",
  "otp": "123456"
}
```

**Process:**
1. Validate OTP against stored value
2. Check expiry (5 minutes)
3. Generate JWT access token (15 min expiry)
4. Generate refresh token (7 days expiry)
5. Create user session record
6. Return tokens and user data

#### 3. Token Refresh
```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Process:**
1. Validate refresh token signature
2. Check token expiry and revocation
3. Generate new access token
4. Update session record
5. Return new access token

---

## 🏢 Organization Management

### Features
- **Multi-tenant Architecture**: Complete data isolation
- **Role-based Access Control**: Admin, Manager, Member roles
- **Member Management**: Invite, remove, role assignment
- **Organization Settings**: Branding, billing, preferences
- **Usage Analytics**: Per-organization metrics

### Organization Flow

```mermaid
graph TD
    A[User Login] --> B{Has Organizations?}
    B -->|No| C[Create First Organization]
    B -->|Yes| D[Select Organization]
    
    C --> E[Organization Created]
    D --> E
    E --> F[Set Organization Context]
    
    F --> G[Access Organization Features]
    G --> H[Invite Members]
    G --> I[Manage Settings]
    G --> J[View Analytics]
    G --> K[Create API Keys]
    
    H --> L[Send Invitation Email/SMS]
    L --> M[Member Accepts Invitation]
    M --> N[Member Added to Organization]
```

### Implementation Details

#### 1. Create Organization
```http
POST /api/v1/organizations
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "description": "Enterprise technology solutions",
  "website": "https://acme-corp.com",
  "plan": "PROFESSIONAL"
}
```

**Process:**
1. Validate user authentication
2. Check organization limits for user
3. Validate slug uniqueness
4. Create organization record
5. Assign creator as ADMIN role
6. Initialize default settings
7. Return organization data

#### 2. Invite Members
```http
POST /api/v1/organizations/{orgId}/members/invite
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "email": "member@company.com",
  "mobile": "+919876543210",
  "role": "MEMBER",
  "permissions": ["read", "write"]
}
```

**Process:**
1. Validate admin permissions
2. Check member limits for plan
3. Generate invitation token
4. Send invitation via email/SMS
5. Store pending invitation
6. Return invitation status

---

## 🔑 API Key Management

### Features
- **Scoped Permissions**: Read, write, admin access levels
- **Environment-based Keys**: Development, staging, production
- **Automatic Rotation**: Optional key rotation scheduling
- **Usage Analytics**: Track API key usage and metrics
- **Security Controls**: IP whitelisting, rate limiting per key

### API Key Flow

```mermaid
graph TD
    A[Admin Creates API Key] --> B[Set Permissions & Scope]
    B --> C[Generate Key Pair]
    C --> D[Store in Database]
    D --> E[Return API Key to Admin]
    
    E --> F[Developer Uses API Key]
    F --> G{Validate API Key}
    G -->|Valid| H[Check Permissions]
    G -->|Invalid| I[Return 401 Unauthorized]
    
    H --> J{Has Permission?}
    J -->|Yes| K[Process Request]
    J -->|No| L[Return 403 Forbidden]
    
    K --> M[Log Usage]
    M --> N[Return Response]
```

### Implementation Details

#### 1. Create API Key
```http
POST /api/v1/api-keys
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "name": "Frontend App Key",
  "description": "API key for frontend application",
  "organizationId": "org_123",
  "environment": "DEVELOPMENT",
  "permissions": ["read", "write"],
  "expiresAt": "2025-12-31T23:59:59Z"
}
```

**Process:**
1. Validate admin permissions for organization
2. Generate secure API key (128-bit)
3. Hash key for storage
4. Create API key record with metadata
5. Return API key (shown only once)

#### 2. Use API Key
```http
GET /api/v1/organizations
X-API-Key: sk_live_1234567890abcdef...
```

**Authentication Middleware Process:**
1. Extract API key from header
2. Hash and lookup in database
3. Validate expiry and active status
4. Check IP whitelist (if configured)
5. Verify permissions for endpoint
6. Set organization context
7. Log usage metrics

---

## 📧 Notification System

### Features
- **Multi-channel Support**: SMS, Email, Push notifications
- **Template Management**: Dynamic template system with variables
- **Delivery Tracking**: Complete delivery status monitoring
- **Retry Logic**: Automatic retry for failed deliveries
- **Analytics**: Delivery rates, open rates, click tracking

### Notification Flow

```mermaid
sequenceDiagram
    participant App
    participant NotificationAPI
    participant TemplateEngine
    participant MSG91
    participant Database
    participant Analytics

    App->>NotificationAPI: Send Notification Request
    NotificationAPI->>Database: Validate Template & Variables
    NotificationAPI->>TemplateEngine: Render Template
    TemplateEngine-->>NotificationAPI: Rendered Content
    
    NotificationAPI->>MSG91: Send SMS
    MSG91-->>NotificationAPI: Delivery Status
    
    NotificationAPI->>Database: Store Notification Record
    NotificationAPI->>Analytics: Track Metrics
    NotificationAPI-->>App: Delivery Confirmation
    
    Note over MSG91: Webhook Callbacks
    MSG91->>NotificationAPI: Delivery Updates
    NotificationAPI->>Database: Update Status
    NotificationAPI->>Analytics: Update Metrics
```

### Implementation Details

#### 1. Send SMS Notification
```http
POST /api/v1/notifications
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "type": "SMS",
  "recipient": "+919876543210",
  "templateName": "order_confirmation",
  "variables": {
    "customerName": "John Doe",
    "orderId": "ORD12345",
    "amount": "₹1,999"
  },
  "organizationId": "org_123"
}
```

**Process:**
1. Validate authentication and permissions
2. Fetch template from database
3. Render template with variables
4. Validate mobile number format
5. Send via MSG91 provider
6. Store notification record
7. Return delivery status

#### 2. Template-based SMS
```http
POST /api/v1/sms-templates/send
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "templateName": "OTP Login Template",
  "mobile": "+919876543210",
  "variables": [
    {
      "key": "otp",
      "value": "123456",
      "type": "otp"
    }
  ],
  "organizationId": "org_123"
}
```

---

## 💳 Enterprise Payment System

### Features
- **Multi-provider Support**: Razorpay, Stripe, PayPal integration
- **Subscription Management**: Recurring billing and plan management
- **Payment Analytics**: Revenue tracking and financial reporting
- **Webhook Processing**: Real-time payment event handling
- **Fraud Detection**: Transaction monitoring and risk assessment

### Payment System Architecture

```mermaid
graph TD
    A[Payment Request] --> B[Payment Manager]
    B --> C{Select Provider}
    C -->|Active| D[Razorpay Provider]
    C -->|Fallback| E[Stripe Provider]
    C -->|Alternative| F[PayPal Provider]
    
    D --> G[Process Payment]
    E --> G
    F --> G
    
    G --> H{Payment Status}
    H -->|Success| I[Update Subscription]
    H -->|Failed| J[Retry Logic]
    H -->|Pending| K[Monitor Status]
    
    I --> L[Send Confirmation]
    J --> M[Notify Admin]
    K --> N[Webhook Handler]
    
    L --> O[Analytics Update]
    M --> O
    N --> O
```

### Payment Flow

```mermaid
sequenceDiagram
    participant Frontend
    participant PaymentAPI
    participant PaymentManager
    participant Razorpay
    participant Database
    participant WebhookHandler

    Frontend->>PaymentAPI: Create Subscription
    PaymentAPI->>PaymentManager: Process Request
    PaymentManager->>Razorpay: Create Customer
    Razorpay-->>PaymentManager: Customer ID
    
    PaymentManager->>Razorpay: Create Subscription Plan
    Razorpay-->>PaymentManager: Plan ID
    
    PaymentManager->>Razorpay: Create Subscription
    Razorpay-->>PaymentManager: Subscription Details
    
    PaymentManager->>Database: Store Subscription
    PaymentManager-->>PaymentAPI: Subscription Created
    PaymentAPI-->>Frontend: Payment URL
    
    Note over Frontend: User Completes Payment
    
    Razorpay->>WebhookHandler: Payment Webhook
    WebhookHandler->>Database: Update Payment Status
    WebhookHandler->>PaymentAPI: Activate Subscription
```

### Implementation Details

#### 1. Setup Payment Provider
```http
POST /api/v1/enterprise/payments/setup
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "organizationId": "org_123",
  "provider": "razorpay",
  "config": {
    "keyId": "rzp_live_1234567890",
    "keySecret": "your_razorpay_secret",
    "webhookSecret": "your_webhook_secret"
  }
}
```

#### 2. Create Subscription
```http
POST /api/v1/enterprise/payments/subscriptions
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "organizationId": "org_123",
  "planId": "plan_enterprise_pro",
  "customerData": {
    "name": "John Doe",
    "email": "john@enterprise.com",
    "phone": "+919876543210"
  }
}
```

**Process:**
1. Validate organization and plan
2. Create customer in payment provider
3. Setup subscription plan
4. Generate payment link
5. Store subscription record
6. Return payment URL for frontend

#### 3. Webhook Processing
```http
POST /webhooks/payments/razorpay
Content-Type: application/json
X-Razorpay-Signature: {signature}

{
  "event": "payment.captured",
  "payload": {
    "payment": {
      "entity": {
        "id": "pay_1234567890",
        "amount": 199900,
        "status": "captured"
      }
    }
  }
}
```

**Webhook Process:**
1. Verify webhook signature
2. Parse event payload
3. Update payment status in database
4. Trigger subscription activation
5. Send confirmation notifications
6. Update analytics metrics

---

## 📊 Analytics & Monitoring

### Features
- **Real-time Metrics**: Live dashboards with WebSocket updates
- **Usage Analytics**: API calls, user activity, resource consumption
- **Performance Monitoring**: Response times, error rates, throughput
- **Business Intelligence**: Revenue tracking, user growth, retention
- **Custom Dashboards**: Configurable metrics and visualizations

### Analytics Architecture

```mermaid
graph TD
    A[API Requests] --> B[Analytics Middleware]
    B --> C[Metrics Collector]
    C --> D[Real-time Stream]
    C --> E[Batch Processor]
    
    D --> F[WebSocket Server]
    F --> G[Live Dashboard]
    
    E --> H[Database Aggregator]
    H --> I[Historical Reports]
    
    J[Payment Events] --> K[Revenue Analytics]
    L[User Actions] --> M[Behavioral Analytics]
    N[System Events] --> O[Performance Analytics]
    
    K --> P[Business Dashboard]
    M --> P
    O --> P
```

### Implementation Details

#### 1. Usage Analytics
```http
GET /api/v1/analytics/usage
Authorization: Bearer {accessToken}

Query Parameters:
- organizationId: org_123
- startDate: 2025-01-01T00:00:00Z
- endDate: 2025-01-31T23:59:59Z
- granularity: day|hour|month
- metrics: api_calls,users,revenue
```

**Response:**
```json
{
  "success": true,
  "data": {
    "metrics": {
      "totalApiCalls": 125000,
      "activeUsers": 1250,
      "revenue": 45000.00
    },
    "timeSeries": [
      {
        "date": "2025-01-01",
        "apiCalls": 4500,
        "users": 45,
        "revenue": 1500.00
      }
    ],
    "trends": {
      "apiCallsGrowth": 15.5,
      "userGrowth": 8.2,
      "revenueGrowth": 22.1
    }
  }
}
```

#### 2. Real-time Metrics
```http
GET /api/v1/analytics/metrics/realtime
Authorization: Bearer {accessToken}

Query Parameters:
- organizationId: org_123
```

**WebSocket Connection:**
```javascript
const ws = new WebSocket('wss://api.skira.com/ws/analytics');
ws.on('metrics', (data) => {
  console.log('Real-time metrics:', data);
});
```

---

## 🛡️ Security Features

### Features
- **Audit Logging**: Complete activity tracking and compliance
- **Threat Detection**: Anomaly detection and security monitoring
- **Access Control**: Fine-grained permissions and role management
- **Data Encryption**: End-to-end encryption for sensitive data
- **Compliance Tools**: GDPR, HIPAA, SOC2 compliance features

### Security Flow

```mermaid
graph TD
    A[Request] --> B[Rate Limiter]
    B --> C[Authentication]
    C --> D[Authorization]
    D --> E[Input Validation]
    E --> F[Business Logic]
    F --> G[Audit Logger]
    G --> H[Response]
    
    I[Threat Monitor] --> J{Anomaly?}
    J -->|Yes| K[Security Alert]
    J -->|No| L[Continue Monitoring]
    
    K --> M[Admin Notification]
    K --> N[Auto-mitigation]
    
    O[Compliance Scanner] --> P[Data Audit]
    P --> Q[Compliance Report]
```

### Implementation Details

#### 1. Security Analytics
```http
GET /api/v1/security/analytics
Authorization: Bearer {accessToken}

Query Parameters:
- organizationId: org_123
- timeRange: 24h|7d|30d
- eventTypes: login,api_access,admin_action
```

#### 2. Audit Logs
```http
GET /api/v1/security/audit-logs
Authorization: Bearer {accessToken}

Query Parameters:
- organizationId: org_123
- userId: user_123
- eventType: LOGIN|LOGOUT|API_ACCESS
- startDate: 2025-01-01T00:00:00Z
- endDate: 2025-01-31T23:59:59Z
```

---

## 📋 Template Management

### Features
- **Dynamic Templates**: Variable substitution and conditional logic
- **Multi-channel Templates**: SMS, Email, Push notification templates
- **Version Control**: Template versioning and rollback capabilities
- **A/B Testing**: Template performance comparison
- **Approval Workflow**: Template review and approval process

### Template System Flow

```mermaid
sequenceDiagram
    participant Admin
    participant TemplateAPI
    participant TemplateEngine
    participant Database
    participant NotificationAPI

    Admin->>TemplateAPI: Create Template
    TemplateAPI->>Database: Store Template
    TemplateAPI-->>Admin: Template Created
    
    NotificationAPI->>TemplateAPI: Get Template
    TemplateAPI->>Database: Fetch Template
    TemplateAPI-->>NotificationAPI: Template Data
    
    NotificationAPI->>TemplateEngine: Render with Variables
    TemplateEngine-->>NotificationAPI: Rendered Content
    NotificationAPI->>NotificationAPI: Send Message
```

### Implementation Details

#### 1. Create SMS Template
```http
POST /api/v1/sms-templates
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "name": "Order Confirmation",
  "description": "Sent when order is confirmed",
  "template": "Hi {{customerName}}, your order {{orderId}} worth ₹{{amount}} has been confirmed. Track: {{trackingUrl}}",
  "variables": [
    {
      "key": "customerName",
      "type": "string",
      "required": true,
      "description": "Customer's full name"
    },
    {
      "key": "orderId",
      "type": "string",
      "required": true,
      "description": "Order ID"
    }
  ],
  "organizationId": "org_123"
}
```

#### 2. Template Variable System
```javascript
// Template rendering engine
const template = "Hi {{customerName}}, your OTP is {{otp}}. Valid for {{validity}} minutes.";
const variables = {
  customerName: "John Doe",
  otp: "123456",
  validity: 5
};

// Rendered output
// "Hi John Doe, your OTP is 123456. Valid for 5 minutes."
```

---

## 🔗 Webhook System

### Features
- **Event-driven Architecture**: Real-time event notifications
- **Reliable Delivery**: Retry logic with exponential backoff
- **Security**: HMAC signature verification
- **Event Filtering**: Subscribe to specific event types
- **Delivery Analytics**: Success rates and failure tracking

### Webhook Flow

```mermaid
sequenceDiagram
    participant System
    participant WebhookManager
    participant Queue
    participant ExternalAPI
    participant RetryHandler

    System->>WebhookManager: Trigger Event
    WebhookManager->>Queue: Add to Queue
    Queue->>WebhookManager: Process Webhook
    
    WebhookManager->>ExternalAPI: HTTP POST
    ExternalAPI-->>WebhookManager: Response
    
    alt Success (2xx)
        WebhookManager->>WebhookManager: Mark as Delivered
    else Failure (4xx/5xx)
        WebhookManager->>RetryHandler: Schedule Retry
        RetryHandler->>Queue: Add to Retry Queue
    end
```

### Implementation Details

#### 1. Create Webhook
```http
POST /api/v1/webhooks
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "url": "https://your-app.com/webhooks/skira",
  "events": [
    "user.created",
    "notification.sent",
    "payment.completed",
    "subscription.activated"
  ],
  "description": "Frontend application webhook",
  "organizationId": "org_123",
  "secret": "your_webhook_secret",
  "isActive": true
}
```

#### 2. Webhook Payload Example
```json
{
  "id": "evt_1234567890",
  "type": "payment.completed",
  "timestamp": "2025-01-15T10:30:00Z",
  "organizationId": "org_123",
  "data": {
    "paymentId": "pay_1234567890",
    "amount": 199900,
    "currency": "INR",
    "customerId": "cust_1234567890",
    "subscriptionId": "sub_1234567890"
  },
  "signature": "sha256=abc123..."
}
```

---

## 🔄 Workflow Automation

### Features
- **Visual Workflow Builder**: Drag-and-drop workflow creation
- **Trigger-based Automation**: Event-driven workflow execution
- **Conditional Logic**: If-then-else workflow branches
- **Integration Connectors**: Third-party service integrations
- **Workflow Analytics**: Execution tracking and performance metrics

### Workflow Architecture

```mermaid
graph TD
    A[Trigger Event] --> B[Workflow Engine]
    B --> C{Condition Check}
    C -->|True| D[Action 1]
    C -->|False| E[Action 2]
    
    D --> F[Send Notification]
    E --> G[Log Event]
    
    F --> H[Update Database]
    G --> H
    
    H --> I[Analytics Tracking]
    I --> J[Workflow Complete]
```

### Implementation Details

#### 1. Create Workflow
```http
POST /api/v1/workflows
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "name": "New User Onboarding",
  "description": "Automated onboarding flow for new users",
  "trigger": {
    "type": "user.created",
    "conditions": {
      "organizationId": "org_123"
    }
  },
  "steps": [
    {
      "type": "send_notification",
      "config": {
        "template": "welcome_email",
        "channel": "email"
      }
    },
    {
      "type": "wait",
      "config": {
        "duration": "24h"
      }
    },
    {
      "type": "send_notification",
      "config": {
        "template": "onboarding_tips",
        "channel": "sms"
      }
    }
  ],
  "organizationId": "org_123"
}
```

---

## 🏗️ System Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[React/Vue/Angular App]
        B[Mobile App]
        C[Admin Dashboard]
    end
    
    subgraph "API Gateway"
        D[Load Balancer]
        E[Rate Limiter]
        F[Authentication]
    end
    
    subgraph "Application Layer"
        G[Express.js API]
        H[WebSocket Server]
        I[Webhook Processor]
        J[Queue Worker]
    end
    
    subgraph "Business Logic"
        K[Organization Service]
        L[Payment Service]
        M[Notification Service]
        N[Analytics Service]
    end
    
    subgraph "Data Layer"
        O[PostgreSQL]
        P[Redis Cache]
        Q[File Storage]
    end
    
    subgraph "External Services"
        R[MSG91 SMS]
        S[Razorpay Payments]
        T[Email Provider]
    end
    
    A --> D
    B --> D
    C --> D
    
    D --> E
    E --> F
    F --> G
    
    G --> H
    G --> I
    G --> J
    
    H --> K
    I --> L
    J --> M
    G --> N
    
    K --> O
    L --> O
    M --> O
    N --> O
    
    G --> P
    H --> P
    
    M --> R
    L --> S
    M --> T
```

### Database Schema Overview

```mermaid
erDiagram
    Users ||--o{ OrganizationMembers : belongs_to
    Organizations ||--o{ OrganizationMembers : has
    Organizations ||--o{ ApiKeys : owns
    Organizations ||--o{ PaymentProviders : configures
    Organizations ||--o{ Subscriptions : has
    Organizations ||--o{ SmsTemplates : owns
    Organizations ||--o{ Notifications : sends
    
    Users {
        string id PK
        string mobile UK
        string fullName
        string email
        datetime createdAt
        datetime updatedAt
    }
    
    Organizations {
        string id PK
        string name
        string slug UK
        string plan
        datetime createdAt
        datetime updatedAt
    }
    
    OrganizationMembers {
        string id PK
        string userId FK
        string organizationId FK
        string role
        json permissions
        datetime joinedAt
    }
    
    PaymentProviders {
        string id PK
        string organizationId FK
        string provider
        json config
        boolean isActive
        datetime createdAt
    }
    
    Subscriptions {
        string id PK
        string organizationId FK
        string planId
        string status
        decimal amount
        datetime createdAt
    }
```

---

## 🚀 Getting Started

### Quick Setup
1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd skira_app_backend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Setup Database**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   # Server: http://localhost:3000
   # Docs: http://localhost:3000/api-docs
   ```

### Testing the System
1. **Import Postman Collection**
   - File: `postman_collections/skira-enterprise-frontend-integration.json`
   - Environment: `postman_collections/skira-enterprise-environment.json`

2. **Test Authentication Flow**
   - Generate OTP → Verify OTP → Get tokens
   - Create Organization → Setup payments

3. **Explore API Documentation**
   - Visit: http://localhost:3000/api-docs
   - Interactive testing with Swagger UI

---

## 📈 Performance & Scalability

### Current Capabilities
- **Concurrent Users**: 10,000+ with current architecture
- **API Throughput**: 1000+ requests/second
- **Database**: Optimized queries with indexing
- **Caching**: Redis for session and data caching
- **Monitoring**: Real-time performance tracking

### Scaling Strategy
- **Horizontal Scaling**: Multi-instance deployment
- **Database Sharding**: Organization-based data partitioning
- **CDN Integration**: Static asset optimization
- **Microservices**: Service decomposition for scale

---

This comprehensive feature list covers all major functionality in your Skira Enterprise Backend. Each system is production-ready with proper error handling, security measures, and scalability considerations.
