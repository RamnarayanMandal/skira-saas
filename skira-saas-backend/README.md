# Skira Backend API

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)](https://github.com/skaira-group/skira-saas-backend)
[![Quality Gate](https://img.shields.io/badge/quality%20gate-passing-brightgreen.svg)](https://github.com/skaira-group/skira-saas-backend)
[![Test Coverage](https://img.shields.io/badge/coverage-80%25-brightgreen.svg)](https://github.com/skaira-group/skira-saas-backend)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node.js-bun-orange.svg)](https://bun.sh/)

This repository contains the core backend API for the Skira "Text-to-Action"
engine. It manages business logic, user management, authentication, and data
persistence with a focus on **passwordless mobile-based OTP authentication** for
Indian users and **enterprise-grade centralized notification management**.

## 🔍 Code Quality & Standards

This project implements comprehensive code quality measures across multiple
levels to ensure maintainable, secure, and performant code.

### Quality Gates

#### Pre-commit Quality Checks

All commits are automatically validated through:

- **ESLint**: Code linting and style enforcement
- **TypeScript**: Type checking and compilation validation
- **Prettier**: Code formatting consistency
- **Security Scan**: Automated vulnerability detection

#### Pre-push Quality Gates

Before code reaches the repository:

- **Build Validation**: Ensures successful compilation
- **Test Coverage**: Minimum 80% coverage required
- **Security Audit**: Dependency vulnerability scanning
- **Performance Checks**: Bundle size and build time validation
- **Documentation Validation**: README and API docs completeness

### Running Quality Checks

```bash
# Run all quality gates
npm run quality:all

# Individual quality checks
npm run quality:check      # ESLint, TypeScript, coverage
npm run quality:security   # Security scanning
npm run quality:performance # Performance validation
npm run quality:docs       # Documentation validation

# Quick fixes
npm run quality:fix        # Auto-fix ESLint and formatting issues
```

### Code Standards

#### TypeScript Standards

- **Strict Mode**: Enabled for all projects
- **Explicit Types**: No implicit `any` types allowed
- **Return Types**: All functions must have explicit return types
- **Error Handling**: Comprehensive error handling required

#### Security Standards

- **Input Validation**: All user inputs validated with Zod schemas
- **SQL Injection Prevention**: Parameterized queries only
- **XSS Protection**: Proper sanitization of user content
- **Authentication**: JWT tokens with proper expiration

#### Testing Standards

- **Coverage Requirements**:
  - Statements: 80% minimum
  - Branches: 75% minimum
  - Functions: 90% minimum
- **Test Naming**: Descriptive test names following `describe/it` pattern
- **Mock Usage**: Appropriate mocking for external dependencies

### Development Workflow

1. **Local Development**

   ```bash
   npm run dev              # Start development server
   npm run test:watch       # Run tests in watch mode
   npm run quality:check    # Validate code quality
   ```

2. **Before Committing**

   ```bash
   npm run quality:fix      # Auto-fix issues
   npm run quality:check    # Validate all gates pass
   git add .
   git commit -m "feat: add new feature"
   ```

3. **Code Review Process**
   - Automated checks run on all pull requests
   - Peer review using provided checklist
   - Lead review for architectural changes
   - QA validation for user-facing features

### Documentation Standards

#### API Documentation

- **Swagger/OpenAPI**: Complete API specification required
- **Request/Response Examples**: All endpoints documented
- **Error Responses**: Error codes and messages documented

#### Code Documentation

- **JSDoc Comments**: Public APIs fully documented
- **Inline Comments**: Complex business logic explained
- **README Updates**: Feature documentation updated

### Performance Standards

#### Response Times

- **API Endpoints**: < 500ms average response time
- **Database Queries**: < 100ms average query time
- **Build Time**: < 2 minutes
- **Bundle Size**: < 5MB

#### Monitoring

- **Error Rates**: < 1% error rate
- **Memory Usage**: < 512MB per container
- **CPU Utilization**: < 70% average

## � Documentation

Comprehensive documentation is available in the [`docs/`](./docs/) directory:

- **[📖 Complete Documentation](./docs/README.md)** - Main documentation hub
- **[🏗️ Architecture Guides](./docs/architecture/)** - System design and modular
  architecture
- **[�🔐 Security Documentation](./docs/security/)** - Authentication, security,
  and audit information
- **[📚 Integration Guides](./docs/guides/)** - Step-by-step setup and
  integration instructions
- **[🔌 API Reference](./docs/api/)** - Complete API documentation with examples

## 🌱 Database & Seeds

Database setup and seeding information:

- **[🌱 Database Seeds](./prisma/seeds/README.md)** - Organized seed files for
  development data
- **[📊 Prisma Schema](./prisma/schema.prisma)** - Complete database schema
  definition

## 🔐 Authentication System

This API implements a **secure, passwordless authentication system** designed
specifically for Indian mobile numbers using OTP verification via SMS.

### Key Features

- **Mobile-Only Authentication**: No passwords required - only mobile numbers
  and OTP
- **Indian Mobile Support**: Optimized for +91 mobile numbers with proper
  validation
- **MSG91 Integration**: Professional SMS delivery service for OTP
- **JWT Token Management**: Access and refresh tokens for secure sessions
- **Rate Limiting**: Protection against SMS spam and brute force attacks
- **Secure OTP Storage**: Hashed OTPs with automatic expiration
- **Enhanced Security**: Device tracking, session management, suspicious
  activity detection

## 📨 Centralized Notification System

A comprehensive, enterprise-grade notification management system that handles
all communication channels through a unified interface.

### Notification Features

- **Multi-Channel Support**: SMS, Email, Push Notifications, In-App messages
- **Template Management**: Reusable templates with variable substitution
- **Delivery Tracking**: Complete audit trail of all notification deliveries
- **Analytics & Reporting**: Detailed insights on delivery rates, costs, and
  performance
- **User Preferences**: Granular control over notification preferences
- **Scheduling**: Support for delayed and scheduled notifications
- **Provider Abstraction**: Support for multiple SMS/Email providers (MSG91,
  Twilio, SendGrid, etc.)
- **Cost Tracking**: Monitor and track notification costs across all channels
- **Retry Mechanism**: Automatic retry for failed deliveries
- **Rate Limiting**: Protection against notification spam

### Notification Types

1. **SMS Notifications**
   - OTP verification codes
   - Transaction alerts
   - Marketing messages
   - System notifications

2. **Email Notifications**
   - Welcome emails
   - Receipt confirmations
   - Newsletter updates
   - Account notifications

3. **Push Notifications**
   - Real-time alerts
   - App updates
   - Breaking news
   - Personal messages

4. **In-App Notifications**
   - System messages
   - Feature announcements
   - Activity updates

### Template Categories

- **AUTH**: Authentication-related messages (OTP, password reset)
- **MARKETING**: Promotional and marketing communications
- **TRANSACTIONAL**: Order confirmations, receipts, invoices
- **SYSTEM**: System alerts, maintenance notifications
- **SUPPORT**: Customer support and help desk messages

## Tech Stack

- **Runtime**: Bun
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Validation**: Zod
- **Authentication**: JWT (Mobile OTP)
- **SMS Service**: MSG91
- **Rate Limiting**: Express Rate Limit
- **Logging**: Pino (Structured JSON logging)

## Setup and Installation

1. **Install Bun**: Follow the official instructions at
   [bun.sh](https://bun.sh/).

2. **Clone the repository**:

   ```bash
   git clone <your-repo-url>
   cd skira-backend
   ```

3. **Install dependencies**:

   ```bash
   bun install
   ```

4. **Setup Environment Variables**: Copy the example environment file and fill
   in your details.

   ```bash
   cp .env.example .env
   ```

   **Required Environment Variables**:

   ```bash
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/skira_db"

   # JWT Configuration
   JWT_SECRET="your-super-secret-jwt-key-32-chars-min"
   JWT_REFRESH_SECRET="your-super-secret-refresh-key-32-chars-min"

   # MSG91 SMS Service (Get from https://msg91.com/)
   MSG91_AUTH_KEY="your-msg91-auth-key"
   MSG91_TEMPLATE_ID="your-msg91-template-id"
   MSG91_SENDER_ID="MSGIND"

   # Email Configuration (SMTP)
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_USER="your-email@gmail.com"
   SMTP_PASSWORD="your-app-password"
   SMTP_FROM="Skira <noreply@skira.com>"

   # Push Notification Configuration
   FCM_SERVER_KEY="your-firebase-server-key"

   # Notification System Configuration
   NOTIFICATION_RATE_LIMIT="100"           # Max notifications per hour per user
   NOTIFICATION_RETRY_DELAY="5000"         # Retry delay in milliseconds
   NOTIFICATION_MAX_RETRIES="3"            # Maximum retry attempts

   # Logging Configuration
   LOG_LEVEL="info"                        # trace|debug|info|warn|error|fatal
   SLOW_REQUEST_THRESHOLD="1000"           # Log requests slower than this (ms)

   # Optional: Development settings
   NODE_ENV="development"
   PORT="8080"
   DEBUG="skira:*"
   ```

5. **Run Database Migrations**: This will apply the Prisma schema to your
   database.

   ```bash
   bun run prisma:migrate
   ```

6. **Generate Prisma Client**:
   ```bash
   bun run prisma:generate
   ```

## Available Scripts

- `bun run dev`: Start the server in development mode with live reloading.
- `bun run start`: Start the server in production mode.
- `bun run prisma:studio`: Open Prisma Studio to view and edit your data.
- `bun run prisma:seed`: Seed the database with initial test data.
- `bun run prisma:migrate`: Run database migrations.
- `bun run prisma:generate`: Generate Prisma client.

## 📱 API Endpoints

### Base URL: `/api/v1`

### 🔐 Authentication Endpoints

#### 1. Generate OTP

**POST** `/auth/otp/generate`

Initiate registration or login by sending OTP to mobile number.

**Request Body:**

```json
{
  "mobileNumber": "+919876543210"
}
```

**Response (Success):**

```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "identifier": "+919876543210",
    "expiresIn": 300
  }
}
```

**Response (Error):**

```json
{
  "success": false,
  "message": "Invalid Indian mobile number format"
}
```

#### 2. Verify OTP

**POST** `/auth/otp/verify`

Verify OTP and complete login process.

**Request Body:**

```json
{
  "mobileNumber": "+919876543210",
  "otp": "123456"
}
```

**Response (Success):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "cm1a2b3c4d5e6f7g8h9i0j",
      "mobile": "+919876543210",
      "fullName": null,
      "email": null,
      "isActive": true,
      "authMethod": "OTP",
      "createdAt": "2024-08-02T10:30:00.000Z",
      "updatedAt": "2024-08-02T10:30:00.000Z"
    }
  }
}
```

### 👤 User Endpoints (Protected)

All user endpoints require authentication via
`Authorization: Bearer <access_token>` header.

#### 3. Get Current User Profile

**GET** `/users/me`

**Headers:**

```http
Authorization: Bearer <access_token>
```

**Response:**

```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "id": "cm1a2b3c4d5e6f7g8h9i0j",
    "mobile": "+919876543210",
    "fullName": "John Doe",
    "email": "john@example.com",
    "isActive": true,
    "authMethod": "OTP",
    "createdAt": "2024-08-02T10:30:00.000Z",
    "updatedAt": "2024-08-02T10:30:00.000Z"
  }
}
```

#### 4. Update User Profile

**PUT** `/users/me`

**Headers:**

```http
Authorization: Bearer <access_token>
```

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": "cm1a2b3c4d5e6f7g8h9i0j",
    "mobile": "+919876543210",
    "fullName": "John Doe",
    "email": "john@example.com",
    "isActive": true,
    "authMethod": "OTP",
    "createdAt": "2024-08-02T10:30:00.000Z",
    "updatedAt": "2024-08-02T10:30:00.000Z"
  }
}
```

## 📨 Notification API Endpoints

### Base URL: `/api/v1/notifications`

### 🔧 Template Management

#### 1. Create Notification Template

**POST** `/templates`

Create reusable notification templates for consistent messaging.

**Headers:**

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "otp_verification",
  "type": "SMS",
  "category": "AUTH",
  "content": "Your verification code is {{OTP}}. Valid for {{EXPIRY}} minutes. Do not share with anyone.",
  "variables": ["OTP", "EXPIRY"],
  "subject": null
}
```

**Response:**

```json
{
  "success": true,
  "message": "Template created successfully",
  "data": {
    "id": "template_123",
    "name": "otp_verification",
    "type": "SMS",
    "category": "AUTH",
    "content": "Your verification code is {{OTP}}. Valid for {{EXPIRY}} minutes.",
    "variables": ["OTP", "EXPIRY"],
    "isActive": true,
    "version": 1,
    "createdAt": "2024-08-02T10:30:00.000Z"
  }
}
```

#### 2. Get Templates

**GET** `/templates?type=SMS&category=AUTH&isActive=true`

**Response:**

```json
{
  "success": true,
  "message": "Templates retrieved successfully",
  "data": [
    {
      "id": "template_123",
      "name": "otp_verification",
      "type": "SMS",
      "category": "AUTH",
      "content": "Your verification code is {{OTP}}. Valid for {{EXPIRY}} minutes.",
      "variables": ["OTP", "EXPIRY"],
      "isActive": true,
      "usageCount": 1542
    }
  ]
}
```

### 📤 Sending Notifications

#### 3. Send Notification

**POST** `/send`

Send notifications using templates or custom content.

**Request Body (Using Template):**

```json
{
  "templateName": "otp_verification",
  "type": "SMS",
  "recipient": "+919876543210",
  "variables": {
    "OTP": "123456",
    "EXPIRY": "5"
  },
  "priority": "HIGH",
  "metadata": {
    "userId": "user_123",
    "purpose": "login_verification"
  }
}
```

**Request Body (Custom Content):**

```json
{
  "type": "EMAIL",
  "recipient": "user@example.com",
  "subject": "Welcome to Skira!",
  "content": "Thank you for joining us. Your account is now active.",
  "priority": "NORMAL"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Notification sent successfully",
  "data": {
    "notificationId": "notif_456",
    "status": "SENT",
    "estimatedDelivery": "2024-08-02T10:31:00.000Z"
  }
}
```

### 📊 Tracking & Analytics

#### 4. Get Notification History

**GET** `/history?type=SMS&startDate=2024-08-01&limit=50`

**Response:**

```json
{
  "success": true,
  "message": "History retrieved successfully",
  "data": {
    "notifications": [
      {
        "id": "notif_456",
        "type": "SMS",
        "recipient": "+919876543210",
        "status": "DELIVERED",
        "deliveredAt": "2024-08-02T10:31:15.000Z",
        "template": {
          "name": "otp_verification",
          "category": "AUTH"
        },
        "cost": 0.1,
        "currency": "INR"
      }
    ],
    "pagination": {
      "total": 1,
      "limit": 50,
      "offset": 0
    }
  }
}
```

#### 5. Get Delivery Status

**GET** `/{notificationId}/status`

**Response:**

```json
{
  "success": true,
  "message": "Delivery status retrieved successfully",
  "data": [
    {
      "id": "delivery_789",
      "status": "DELIVERED",
      "provider": "MSG91",
      "providerMessageId": "msg91_123456",
      "deliveredAt": "2024-08-02T10:31:15.000Z",
      "cost": 0.1,
      "currency": "INR"
    }
  ]
}
```

#### 6. Get Analytics

**GET** `/analytics?startDate=2024-08-01&endDate=2024-08-02&type=SMS`

**Response:**

```json
{
  "success": true,
  "message": "Analytics retrieved successfully",
  "data": {
    "totalSent": 1542,
    "statusBreakdown": [
      { "status": "DELIVERED", "_count": { "_all": 1489 } },
      { "status": "FAILED", "_count": { "_all": 23 } },
      { "status": "PENDING", "_count": { "_all": 30 } }
    ],
    "typeBreakdown": [
      { "type": "SMS", "_count": { "_all": 1200 } },
      { "type": "EMAIL", "_count": { "_all": 342 } }
    ],
    "costAnalysis": {
      "totalCost": 154.2,
      "averageCost": 0.1
    }
  }
}
```

### ⚙️ User Preferences

#### 7. Get Notification Preferences

**GET** `/preferences`

**Response:**

```json
{
  "success": true,
  "message": "Preferences retrieved successfully",
  "data": {
    "smsEnabled": true,
    "emailEnabled": true,
    "pushEnabled": false,
    "authNotifications": true,
    "marketingNotifications": false,
    "quietHoursStart": "22:00",
    "quietHoursEnd": "08:00",
    "timezone": "Asia/Kolkata"
  }
}
```

#### 8. Update Notification Preferences

**PUT** `/preferences`

**Request Body:**

```json
{
  "smsEnabled": true,
  "emailEnabled": false,
  "marketingNotifications": false,
  "quietHoursStart": "23:00",
  "quietHoursEnd": "07:00"
}
```

### 📊 Health & Stats Endpoints

#### 5. Authentication Health Check

**GET** `/auth/health`

#### 6. User Service Health Check

**GET** `/users/health`

#### 7. Authentication Statistics (Protected)

**GET** `/auth/stats`

#### 8. User Statistics (Protected)

**GET** `/users/stats`

## 🛡️ Security Features

### Rate Limiting

- **OTP Generation**: 5 requests per 15 minutes per IP
- **OTP Verification**: 10 requests per 15 minutes per IP
- **General API**: 100 requests per 15 minutes per IP

### Mobile Number Validation

- Supports formats: `+919876543210`, `919876543210`, `9876543210`
- Automatically normalizes to `+91` format
- Validates Indian mobile number patterns (starts with 6-9)

### OTP Security

- 6-digit random OTPs
- 5-minute expiration time
- Bcrypt hashing with salt rounds 12
- Single-use only (marked as used after verification)
- Automatic cleanup of expired OTPs

### JWT Token Management

- Short-lived access tokens (15 minutes)
- Long-lived refresh tokens (7 days)
- Secure token generation with strong secrets
- User validation on every protected request

## 🗄️ Database Schema

### Users Table

```sql
CREATE TABLE users (
  id                CUID PRIMARY KEY,
  email             VARCHAR UNIQUE,
  mobile_number     VARCHAR UNIQUE,
  password          VARCHAR,        -- Optional for OTP auth
  full_name         VARCHAR,
  auth_method       ENUM DEFAULT 'OTP',
  is_active         BOOLEAN DEFAULT false,
  created_at        TIMESTAMP DEFAULT NOW(),
  updated_at        TIMESTAMP DEFAULT NOW()
);
```

### OTP Codes Table

```sql
CREATE TABLE otp_codes (
  id              CUID PRIMARY KEY,
  user_id         CUID REFERENCES users(id),
  identifier      VARCHAR NOT NULL,  -- Mobile number
  otp_code_hash   VARCHAR NOT NULL,  -- Hashed OTP
  expires_at      TIMESTAMP NOT NULL,
  is_used         BOOLEAN DEFAULT false,
  created_at      TIMESTAMP DEFAULT NOW()
);
```

### Notification System Tables

#### Notification Templates

```sql
CREATE TABLE notification_templates (
  id                CUID PRIMARY KEY,
  name              VARCHAR NOT NULL,
  type              ENUM('SMS', 'EMAIL', 'PUSH', 'IN_APP'),
  category          ENUM('AUTH', 'MARKETING', 'TRANSACTIONAL', 'SYSTEM', 'SUPPORT'),
  subject           VARCHAR,
  content           TEXT NOT NULL,
  variables         JSON,           -- Array of required variables
  is_active         BOOLEAN DEFAULT true,
  version           INTEGER DEFAULT 1,
  created_by        CUID REFERENCES users(id),
  team_id           CUID REFERENCES teams(id),
  created_at        TIMESTAMP DEFAULT NOW(),
  updated_at        TIMESTAMP DEFAULT NOW()
);
```

#### Notifications

```sql
CREATE TABLE notifications (
  id                CUID PRIMARY KEY,
  template_id       CUID REFERENCES notification_templates(id),
  user_id           CUID REFERENCES users(id),
  team_id           CUID REFERENCES teams(id),
  type              ENUM('SMS', 'EMAIL', 'PUSH', 'IN_APP'),
  channel           VARCHAR NOT NULL,     -- phone, email, device_token
  recipient         VARCHAR NOT NULL,     -- actual destination
  subject           VARCHAR,
  content           TEXT NOT NULL,
  variables         JSON,                 -- Variable values used
  priority          ENUM('LOW', 'NORMAL', 'HIGH', 'URGENT') DEFAULT 'NORMAL',
  scheduled_at      TIMESTAMP,
  expires_at        TIMESTAMP,
  status            ENUM('PENDING', 'PROCESSING', 'SENT', 'DELIVERED', 'FAILED', 'CANCELLED', 'EXPIRED') DEFAULT 'PENDING',
  error_message     TEXT,
  retry_count       INTEGER DEFAULT 0,
  max_retries       INTEGER DEFAULT 3,
  metadata          JSON,
  created_at        TIMESTAMP DEFAULT NOW(),
  updated_at        TIMESTAMP DEFAULT NOW()
);
```

#### Notification Deliveries

```sql
CREATE TABLE notification_deliveries (
  id                    CUID PRIMARY KEY,
  notification_id       CUID REFERENCES notifications(id),
  template_id           CUID REFERENCES notification_templates(id),
  provider              ENUM('MSG91', 'TWILIO', 'SENDGRID', 'NODEMAILER', 'FCM', 'APNS', 'CUSTOM'),
  provider_message_id   VARCHAR,          -- External provider message ID
  provider_response     JSON,             -- Full provider response
  status                ENUM('PENDING', 'SENT', 'DELIVERED', 'FAILED', 'BOUNCED', 'REJECTED', 'CANCELLED') DEFAULT 'PENDING',
  delivered_at          TIMESTAMP,
  read_at               TIMESTAMP,        -- Email opens, SMS delivery confirmation
  clicked_at            TIMESTAMP,        -- Link clicks
  error_code            VARCHAR,
  error_message         TEXT,
  retry_count           INTEGER DEFAULT 0,
  cost                  DECIMAL(10,4),    -- Cost per message
  currency              VARCHAR DEFAULT 'INR',
  metadata              JSON,
  created_at            TIMESTAMP DEFAULT NOW(),
  updated_at            TIMESTAMP DEFAULT NOW()
);
```

#### Notification Preferences

```sql
CREATE TABLE notification_preferences (
  id                           CUID PRIMARY KEY,
  user_id                      CUID UNIQUE REFERENCES users(id),
  sms_enabled                  BOOLEAN DEFAULT true,
  email_enabled                BOOLEAN DEFAULT true,
  push_enabled                 BOOLEAN DEFAULT true,
  auth_notifications           BOOLEAN DEFAULT true,
  marketing_notifications      BOOLEAN DEFAULT false,
  transactional_notifications  BOOLEAN DEFAULT true,
  system_notifications         BOOLEAN DEFAULT true,
  quiet_hours_start            VARCHAR,     -- Format: "22:00"
  quiet_hours_end              VARCHAR,     -- Format: "08:00"
  timezone                     VARCHAR DEFAULT 'Asia/Kolkata',
  preferred_phone              VARCHAR,
  preferred_email              VARCHAR,
  created_at                   TIMESTAMP DEFAULT NOW(),
  updated_at                   TIMESTAMP DEFAULT NOW()
);
```

#### Notification Statistics

```sql
CREATE TABLE notification_statistics (
  id                  CUID PRIMARY KEY,
  date                DATE NOT NULL,
  template_id         CUID REFERENCES notification_templates(id),
  type                ENUM('SMS', 'EMAIL', 'PUSH', 'IN_APP'),
  provider            ENUM('MSG91', 'TWILIO', 'SENDGRID', 'NODEMAILER', 'FCM', 'APNS', 'CUSTOM'),
  total_sent          INTEGER DEFAULT 0,
  total_delivered     INTEGER DEFAULT 0,
  total_failed        INTEGER DEFAULT 0,
  total_read          INTEGER DEFAULT 0,
  total_clicked       INTEGER DEFAULT 0,
  total_cost          DECIMAL(10,4) DEFAULT 0,
  currency            VARCHAR DEFAULT 'INR',
  avg_delivery_time   INTEGER,          -- In seconds
  created_at          TIMESTAMP DEFAULT NOW(),
  updated_at          TIMESTAMP DEFAULT NOW()
);
```

## 📱 MSG91 SMS Integration

### Setup Instructions

1. **Create MSG91 Account**: Sign up at [msg91.com](https://msg91.com/)
2. **Get API Keys**: Obtain your AUTH_KEY from the dashboard
3. **Create Template**: Set up an OTP template and get TEMPLATE_ID
4. **Configure Environment**: Add credentials to `.env` file

### SMS Template Example

```
Your Skira verification code is ##OTP##. Valid for 5 minutes. Do not share with anyone.
```

## 🚀 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Configure production database
- [ ] Set up MSG91 production account
- [ ] Enable SSL/HTTPS
- [ ] Configure proper CORS origins
- [ ] Set up monitoring and logging
- [ ] Enable rate limiting
- [ ] Configure backup strategy

### Environment Variables for Production

```bash
NODE_ENV=production
PORT=8080
DATABASE_URL="postgresql://user:pass@prod-host:5432/skira_prod"
JWT_SECRET="production-jwt-secret-32-chars-minimum"
JWT_REFRESH_SECRET="production-refresh-secret-32-chars-minimum"
MSG91_AUTH_KEY="production-msg91-key"
MSG91_TEMPLATE_ID="production-template-id"
CORS_ORIGIN="https://yourdomain.com"
```

## 🧪 Testing

### Manual Testing with cURL

#### Generate OTP:

```bash
curl -X POST http://localhost:8080/api/v1/auth/otp/generate \
  -H "Content-Type: application/json" \
  -d '{"mobileNumber": "+919876543210"}'
```

#### Verify OTP:

```bash
curl -X POST http://localhost:8080/api/v1/auth/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"mobileNumber": "+919876543210", "otp": "123456"}'
```

#### Get User Profile:

```bash
curl -X GET http://localhost:8080/api/v1/users/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 🔧 Troubleshooting

### Common Issues

1. **"MSG91 API Error"**: Check your AUTH_KEY and TEMPLATE_ID
2. **"Invalid Indian mobile number"**: Ensure format is +91XXXXXXXXXX
3. **"JWT verification failed"**: Check JWT_SECRET configuration
4. **"Database connection error"**: Verify DATABASE_URL
5. **"Rate limit exceeded"**: Wait for rate limit window to reset

### Debug Logs

Enable debug logging by setting:

```bash
DEBUG=skira:*
LOG_LEVEL=debug
```

### Logging System

The application uses **Pino** for high-performance structured logging:

- **Development**: Pretty-printed, human-readable logs
- **Production**: Structured JSON logs for log aggregation tools
- **Categories**: auth, user, notification, database, security, api, system,
  external, performance
- **Features**: Request tracing, performance monitoring, security event
  detection

**Log Levels**: `trace` | `debug` | `info` | `warn` | `error` | `fatal`

**Example Log Output**:

```json
{
  "level": "INFO",
  "time": "2025-08-02T10:30:15.123Z",
  "category": "auth",
  "msg": "OTP generated successfully",
  "userId": "user_123",
  "mobile": "+919876543210",
  "requestId": "req-abc123"
}
```

## 🤝 Contributing

We welcome contributions to the Skira Backend API! Please follow these
guidelines:

### Development Setup

1. **Fork the repository** and clone your fork
2. **Install dependencies**: `bun install`
3. **Set up environment**: Copy `.env.example` to `.env` and configure
4. **Run database migrations**: `bun run db:migrate`
5. **Start development server**: `bun run dev`

### Code Standards

- **Follow TypeScript best practices** with strict mode enabled
- **Write comprehensive tests** for new features
- **Maintain test coverage** above 80%
- **Use conventional commits** for commit messages
- **Run quality gates** before submitting PRs: `npm run quality:all`

### Pull Request Process

1. **Create a feature branch** from `main`
2. **Make your changes** following the coding standards
3. **Add tests** for new functionality
4. **Run quality checks**: `npm run quality:all`
5. **Update documentation** if needed
6. **Submit a pull request** with a clear description

### Code Review Checklist

- [ ] Code follows TypeScript best practices
- [ ] Tests are comprehensive and passing
- [ ] Documentation is updated
- [ ] Quality gates pass
- [ ] No security vulnerabilities
- [ ] Performance is acceptable

### Reporting Issues

When reporting issues, please include:

- **Environment details** (OS, Node.js version, etc.)
- **Steps to reproduce** the issue
- **Expected vs actual behavior**
- **Relevant logs** and error messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file
for details.

### MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
