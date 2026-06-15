# 🚀 Skira Enterprise Backend - Complete Documentation

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Architecture Overview](#architecture-overview)
- [API Reference](#api-reference)
- [Authentication & Security](#authentication--security)
- [Database Schema](#database-schema)
- [Deployment](#deployment)
- [Development Guide](#development-guide)
- [Enterprise Features](#enterprise-features)
- [Troubleshooting](#troubleshooting)

---

## 🚀 Quick Start

### Prerequisites
- **Node.js**: >=18.0.0
- **Bun**: >=1.0.0
- **PostgreSQL**: >=13.0
- **Redis**: >=6.0 (optional, for caching)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd skira_app_backend

# Install dependencies
bun install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Setup database
bun run db:generate
bun run db:migrate
bun run seed:all

# Start development server
bun run dev
```

### Quick Commands

```bash
# Development
bun run dev                    # Start development server
bun run dev:modular           # Start with modular architecture
bun run setup                 # Complete setup (install + db + seed)

# Database
bun run db:migrate            # Run database migrations
bun run db:studio             # Open Prisma Studio
bun run seed:fresh            # Reset and reseed database

# Testing
bun run test                  # Run all tests
bun run test:coverage         # Run tests with coverage
bun run test:watch            # Run tests in watch mode

# Code Quality
bun run quality:check         # Run all quality checks
bun run quality:fix           # Fix quality issues
bun run type-check            # TypeScript type checking

# Deployment
bun run build                 # Build for production
bun run docker:build          # Build Docker image
```

---

## 🏗️ Architecture Overview

### System Architecture

Skira Backend follows a **modular, multi-tenant architecture** designed for enterprise scalability:

```
┌─────────────────────────────────────────────────────────┐
│                    Client Applications                  │
│  (Web App, Mobile App, Third-party Integrations)       │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                   API Gateway Layer                     │
│  (Rate Limiting, Authentication, Request Routing)      │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                 Application Layer                       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │
│  │   Auth      │ │   User      │ │ Notification│       │
│  │  Module     │ │  Module     │ │   Module    │       │
│  └─────────────┘ └─────────────┘ └─────────────┘       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │
│  │   Payment   │ │   Analytics │ │   Security  │       │
│  │  Module     │ │   Module    │ │   Module    │       │
│  └─────────────┘ └─────────────┘ └─────────────┘       │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                   Data Layer                           │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │
│  │ PostgreSQL  │ │    Redis    │ │   AWS S3    │       │
│  │  (Primary)  │ │  (Cache)    │ │ (Storage)   │       │
│  └─────────────┘ └─────────────┘ └─────────────┘       │
└─────────────────────────────────────────────────────────┘
```

### Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Runtime** | Bun | Fast JavaScript runtime |
| **Framework** | Express.js | Web application framework |
| **Language** | TypeScript | Type-safe JavaScript |
| **Database** | PostgreSQL | Primary database |
| **ORM** | Prisma | Database toolkit |
| **Authentication** | JWT + OAuth | Secure authentication |
| **Validation** | Zod | Runtime type validation |
| **Documentation** | Swagger/OpenAPI | API documentation |
| **Testing** | Jest | Testing framework |
| **Logging** | Pino | Structured logging |
| **Monitoring** | OpenTelemetry | Observability |

### Multi-Tenant Architecture

The system supports **complete multi-tenancy** with organization-based data isolation:

- **Organization Isolation**: All data is scoped to organizations
- **Role-Based Access**: Granular permissions per organization
- **Custom Configurations**: Organization-specific settings
- **Usage Tracking**: Per-organization analytics and billing

---

## 🔌 API Reference

### Base URL
- **Development**: `http://localhost:3000/api`
- **Staging**: `https://staging-api.skira.com/api`
- **Production**: `https://api.skira.com/api`

### Authentication

All API requests require authentication via one of these methods:

#### 1. JWT Token (Recommended)
```http
Authorization: Bearer <jwt_token>
```

#### 2. API Key
```http
X-API-Key: <api_key>
```

#### 3. OAuth Token
```http
Authorization: Bearer <oauth_token>
```

### Common Response Format

```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation successful",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "email",
      "issue": "Invalid email format"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Core Endpoints

#### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/verify-otp` - OTP verification
- `POST /auth/refresh` - Token refresh
- `POST /auth/logout` - User logout

#### Users
- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update user profile
- `GET /users/devices` - Get user devices
- `DELETE /users/devices/:id` - Remove device

#### Organizations
- `GET /organizations` - List organizations
- `POST /organizations` - Create organization
- `GET /organizations/:id` - Get organization details
- `PUT /organizations/:id` - Update organization
- `DELETE /organizations/:id` - Delete organization

#### API Keys
- `GET /api-keys` - List API keys
- `POST /api-keys` - Create API key
- `PUT /api-keys/:id` - Update API key
- `DELETE /api-keys/:id` - Delete API key
- `GET /api-keys/:id/usage` - Get API key usage

#### Notifications
- `POST /notifications/send` - Send notification
- `GET /notifications` - List notifications
- `GET /notifications/:id` - Get notification details
- `PUT /notifications/:id/status` - Update notification status

#### Payments
- `POST /payments/create-session` - Create payment session
- `GET /payments/sessions/:id` - Get payment session
- `POST /payments/webhook` - Payment webhook
- `GET /payments/transactions` - List transactions

### Rate Limiting

API endpoints are rate-limited to prevent abuse:

- **Authentication endpoints**: 5 requests per minute
- **General API endpoints**: 100 requests per minute
- **File upload endpoints**: 10 requests per minute

Rate limit headers are included in responses:
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

---

## 🔐 Authentication & Security

### Authentication Methods

#### 1. Mobile OTP Authentication (Primary)
- **Purpose**: Passwordless authentication for Indian mobile numbers
- **Flow**: Mobile number → OTP → JWT token
- **Provider**: MSG91 SMS service
- **Security**: Rate-limited, time-limited OTPs

#### 2. OAuth Authentication
- **Providers**: Google, Facebook, Apple, GitHub
- **Flow**: OAuth provider → JWT token
- **Security**: Secure token exchange

#### 3. API Key Authentication
- **Purpose**: Service-to-service communication
- **Security**: Scoped permissions, usage tracking
- **Management**: Organization-level API key management

### Security Features

#### Data Protection
- **Encryption**: All sensitive data encrypted at rest
- **Hashing**: Passwords and OTPs hashed with bcrypt
- **TLS**: All communications encrypted in transit

#### Access Control
- **RBAC**: Role-based access control
- **Organization Isolation**: Complete data separation
- **API Key Scoping**: Granular permission control

#### Threat Protection
- **Rate Limiting**: Prevents brute force attacks
- **IP Filtering**: Organization-level IP whitelisting
- **Device Tracking**: Suspicious activity detection
- **Audit Logging**: Complete activity trail

### Security Headers

The API automatically includes security headers:
```http
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
```

---

## 🗄️ Database Schema

### Core Models

#### User Management
```prisma
model User {
  id                String   @id @default(cuid())
  email             String?  @unique
  phone             String?  @unique
  name              String
  avatar            String?
  isActive          Boolean  @default(true)
  emailVerified     Boolean  @default(false)
  phoneVerified     Boolean  @default(false)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  // Relations
  organizations     OrganizationMember[]
  devices          UserDevice[]
  sessions         UserSession[]
  oauthAccounts    OAuthAccount[]
}
```

#### Organization Management
```prisma
model Organization {
  id                String   @id @default(cuid())
  name              String
  slug              String   @unique
  description       String?
  logo              String?
  isActive          Boolean  @default(true)
  subscriptionPlan  String   @default("FREE")
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  // Relations
  members           OrganizationMember[]
  apiKeys           ApiKey[]
  projects          Project[]
  teams             Team[]
}
```

#### API Key Management
```prisma
model ApiKey {
  id                String   @id @default(cuid())
  name              String
  key               String   @unique
  permissions       String[] // JSON array of permissions
  isActive          Boolean  @default(true)
  lastUsedAt        DateTime?
  expiresAt         DateTime?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  // Relations
  organizationId    String
  organization      Organization @relation(fields: [organizationId], references: [id])
  usage             ApiKeyUsage[]
}
```

### Database Migrations

```bash
# Generate migration
bun run db:migrate

# Apply migrations to production
bun run db:migrate:prod

# Reset database (development only)
bun run db:migrate:reset
```

---

## 🚀 Deployment

### Environment Configuration

#### Required Environment Variables
```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/skira"

# Authentication
JWT_SECRET="your-jwt-secret"
JWT_REFRESH_SECRET="your-refresh-secret"

# SMS Service (MSG91)
MSG91_API_KEY="your-msg91-api-key"
MSG91_TEMPLATE_ID="your-template-id"

# Email Service
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# AWS Services
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_REGION="ap-south-1"
AWS_S3_BUCKET="your-bucket-name"

# Payment Providers
RAZORPAY_KEY_ID="your-razorpay-key"
RAZORPAY_KEY_SECRET="your-razorpay-secret"
STRIPE_SECRET_KEY="your-stripe-secret"
```

### Deployment Options

#### 1. Docker Deployment
```bash
# Build image
bun run docker:build

# Run container
bun run docker:run
```

#### 2. AWS App Runner
```bash
# Deploy to App Runner
bun run apprunner:deploy
```

#### 3. Manual Deployment
```bash
# Build application
bun run build

# Start production server
bun run start:prod
```

### Health Checks

Monitor application health:
```bash
# Health check endpoint
curl http://localhost:3000/health

# Expected response
{
  "status": "ok",
  "service": "skira-backend",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0",
  "environment": "production"
}
```

---

## 👨‍💻 Development Guide

### Project Structure
```
src/
├── app.ts                    # Application factory
├── index.ts                  # Entry point
├── config/                   # Configuration
├── controllers/              # Route handlers
├── services/                 # Business logic
├── routes/                   # Route definitions
├── middlewares/              # Express middlewares
├── schemas/                  # Validation schemas
├── types/                    # TypeScript types
├── utils/                    # Utility functions
├── lib/                      # Core libraries
└── modules/                  # Modular architecture
```

### Development Workflow

#### 1. Setup Development Environment
```bash
# Install dependencies
bun install

# Setup database
bun run db:generate
bun run db:migrate
bun run seed:all

# Start development server
bun run dev
```

#### 2. Code Quality Standards
```bash
# Run quality checks
bun run quality:check

# Fix issues automatically
bun run quality:fix

# Type checking
bun run type-check
```

#### 3. Testing
```bash
# Run all tests
bun run test

# Run specific test suites
bun run test:unit
bun run test:integration
bun run test:e2e

# Coverage report
bun run test:coverage
```

#### 4. Database Development
```bash
# Open Prisma Studio
bun run db:studio

# Generate Prisma client
bun run db:generate

# Create migration
bun run db:migrate

# Reset database
bun run db:migrate:reset
```

### Code Standards

#### TypeScript
- **Strict Mode**: Enabled for type safety
- **No Implicit Any**: All types must be explicit
- **Interface First**: Use interfaces over types
- **Proper Error Handling**: Use typed error classes

#### Naming Conventions
- **Files**: kebab-case (`user-service.ts`)
- **Classes**: PascalCase (`UserService`)
- **Functions**: camelCase (`getUserById`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRY_ATTEMPTS`)
- **Interfaces**: PascalCase with `I` prefix (`IUserService`)

#### Error Handling
```typescript
// Use typed error classes
class ValidationError extends Error {
  constructor(message: string, public field: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Proper error handling in controllers
try {
  const result = await userService.createUser(data);
  res.json({ success: true, data: result });
} catch (error) {
  if (error instanceof ValidationError) {
    res.status(400).json({ 
      success: false, 
      error: { code: 'VALIDATION_ERROR', message: error.message }
    });
  } else {
    res.status(500).json({ 
      success: false, 
      error: { code: 'INTERNAL_ERROR', message: 'Internal server error' }
    });
  }
}
```

---

## 🏢 Enterprise Features

### Multi-Tenancy
- **Complete Data Isolation**: Organizations have separate data spaces
- **Custom Configurations**: Organization-specific settings
- **Usage Tracking**: Per-organization analytics
- **Billing Management**: Organization-level billing

### API Management
- **API Key Lifecycle**: Create, manage, and revoke API keys
- **Usage Analytics**: Track API usage and performance
- **Rate Limiting**: Organization-level rate limits
- **Webhook Support**: Real-time event notifications

### Security & Compliance
- **Audit Logging**: Complete activity trail
- **GDPR Compliance**: Data retention and deletion
- **IP Whitelisting**: Network-level security
- **SSO Integration**: Enterprise identity providers

### Payment Processing
- **Multi-Provider Support**: Stripe, Razorpay, PayPal
- **Subscription Management**: Recurring billing
- **Usage-Based Billing**: Pay-per-use pricing
- **Invoice Generation**: Automated billing

### Notification System
- **Multi-Channel**: SMS, Email, Push, In-App
- **Template Management**: Reusable message templates
- **Delivery Tracking**: Complete delivery audit
- **Analytics**: Performance metrics and insights

---

## 🔧 Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check database connection
bun run db:validate

# Reset database
bun run db:migrate:reset

# Check Prisma client
bun run db:generate
```

#### Authentication Issues
- **OTP Not Received**: Check MSG91 configuration
- **JWT Expired**: Refresh token or re-authenticate
- **API Key Invalid**: Verify API key and permissions

#### Performance Issues
- **Slow Queries**: Check database indexes
- **Memory Leaks**: Monitor application memory usage
- **Rate Limiting**: Check API usage limits

### Debug Mode

Enable debug logging:
```bash
# Start with debug logging
bun run dev:verbose

# Check logs
tail -f logs/app.log
```

### Health Monitoring

Monitor application health:
```bash
# Health check
curl http://localhost:3000/health

# Database health
bun run db:validate

# Type checking
bun run type-check
```

### Support

For additional support:
- **Documentation**: Check this guide first
- **Issues**: Create GitHub issue with detailed information
- **Discord**: Join our community for real-time help

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Last Updated**: January 2024  
**Version**: 1.0.0  
**Maintainer**: Skira Development Team
