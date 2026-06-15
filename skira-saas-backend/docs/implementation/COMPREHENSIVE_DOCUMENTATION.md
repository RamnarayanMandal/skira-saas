# 🚀 Skira SaaS Backend - Comprehensive Documentation

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Quick Start Guide](#quick-start-guide)
3. [API Documentation](#api-documentation)
4. [Authentication System](#authentication-system)
5. [Subscription & Payment System](#subscription--payment-system)
6. [Frontend Integration](#frontend-integration)
7. [Database Schema](#database-schema)
8. [Deployment Guide](#deployment-guide)
9. [Troubleshooting](#troubleshooting)

---

## 🎯 Project Overview

**Skira SaaS Backend** is a comprehensive, enterprise-grade backend API for the Skira "Text-to-Action" engine. It provides:

- **🔐 Passwordless Mobile Authentication** - OTP-based login for Indian users
- **💳 Subscription & Payment Management** - Razorpay integration with enterprise features
- **📨 Centralized Notification System** - Multi-channel communication (SMS, Email, Push)
- **🏢 Organization Management** - Multi-tenant architecture
- **🔑 API Key Management** - Secure API access control
- **📊 Analytics & Monitoring** - Real-time insights and reporting

### Tech Stack
- **Runtime**: Bun
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with OTP verification
- **Payment**: Razorpay integration
- **SMS**: MSG91 integration
- **Validation**: Zod
- **Logging**: Pino

---

## ⚡ Quick Start Guide

### 1. Prerequisites
```bash
# Install Bun
curl -fsSL https://bun.sh/install | bash

# Install PostgreSQL
# Ubuntu/Debian
sudo apt-get install postgresql postgresql-contrib

# macOS
brew install postgresql
```

### 2. Clone & Setup
```bash
git clone <repository-url>
cd skira-saas-backend
bun install
```

### 3. Environment Configuration
```bash
cp .env.example .env
```

**Required Environment Variables:**
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/skira_db"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-32-chars-min"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-32-chars-min"

# MSG91 SMS Service
MSG91_AUTH_KEY="your-msg91-auth-key"
MSG91_TEMPLATE_ID="your-msg91-template-id"
MSG91_SENDER_ID="MSGIND"

# Razorpay Payment
RAZORPAY_KEY_ID="your_razorpay_key_id"
RAZORPAY_KEY_SECRET="your_razorpay_key_secret"
RAZORPAY_WEBHOOK_SECRET="your_webhook_secret"

# Email Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
SMTP_FROM="Skira <noreply@skira.com>"

# Application
NODE_ENV="development"
PORT="3000"
```

### 4. Database Setup
```bash
# Run migrations
bun run prisma:migrate

# Generate Prisma client
bun run prisma:generate

# Seed database
bun run prisma:seed
```

### 5. Start Development Server
```bash
bun run dev
```

**Access Points:**
- **API**: http://localhost:3000/api/v1
- **Swagger Docs**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health

---

## 📚 API Documentation

### Base URL
- **Development**: `http://localhost:3000/api/v1`
- **Production**: `https://api.skira.com/v1`

### Authentication
All protected endpoints require JWT token in header:
```http
Authorization: Bearer <your-access-token>
```

---

## 🔐 Authentication System

### Authentication Flow

#### 1. Generate OTP
```http
POST /auth/otp/generate
Content-Type: application/json

{
  "mobileNumber": "+919876543210",
  "fullName": "John Doe"
}
```

**Response:**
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

#### 2. Verify OTP
```http
POST /auth/otp/verify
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
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "user_123",
      "mobile": "+919876543210",
      "fullName": "John Doe",
      "isActive": true
    }
  }
}
```

#### 3. Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "your_refresh_token_here"
}
```

### Security Features
- **Rate Limiting**: 5 OTP requests per 15 minutes per IP
- **OTP Expiry**: 5 minutes with automatic cleanup
- **Token Security**: JWT with 15-minute access tokens, 7-day refresh tokens
- **Mobile Validation**: Indian mobile number format validation

---

## 💳 Subscription & Payment System

### Available Plans
```http
GET /subscriptions/plans
```

**Response:**
```json
{
  "success": true,
  "data": {
    "plans": [
      {
        "id": "plan_free",
        "name": "Free",
        "price": 0,
        "currency": "INR",
        "apiLimit": 1000,
        "features": ["1,000 API calls per month", "Basic analytics"]
      },
      {
        "id": "plan_pro",
        "name": "Pro",
        "price": 99900,
        "currency": "INR",
        "apiLimit": 50000,
        "features": ["50,000 API calls per month", "Advanced analytics"]
      }
    ]
  }
}
```

### Create Subscription
```http
POST /subscriptions/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "planId": "plan_pro"
}
```

### Get Subscription Status
```http
GET /subscriptions/status
Authorization: Bearer <token>
```

### Enterprise Payment Checkout
```http
POST /enterprise/payments/checkout/create-session
Authorization: Bearer <token>
Content-Type: application/json

{
  "planId": "plan_pro",
  "billingCycle": "monthly",
  "couponCode": "WELCOME20",
  "customerData": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+919876543210"
  },
  "successUrl": "https://yourdomain.com/success",
  "cancelUrl": "https://yourdomain.com/cancel"
}
```

### Verify Payment
```http
POST /enterprise/payments/checkout/verify-payment
Authorization: Bearer <token>
Content-Type: application/json

{
  "sessionId": "sess_123456789",
  "paymentId": "pay_razorpay123",
  "signature": "razorpay_signature_here"
}
```

---

## 🎨 Frontend Integration

### Razorpay Payment UI Integration

#### 1. Include Razorpay Script
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

#### 2. React Component Example
```jsx
import React, { useState } from 'react';

const PaymentCheckout = ({ planId, billingCycle = 'monthly' }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      // Step 1: Create checkout session
      const sessionResponse = await fetch('/api/v1/enterprise/payments/checkout/create-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({
          planId,
          billingCycle,
          customerData: {
            name: 'John Doe',
            email: 'john@example.com',
            phone: '+919876543210'
          },
          successUrl: `${window.location.origin}/payment-success`,
          cancelUrl: `${window.location.origin}/payment-cancel`
        })
      });

      const sessionData = await sessionResponse.json();

      if (!sessionData.success) {
        throw new Error(sessionData.message);
      }

      // Step 2: Initialize Razorpay
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: sessionData.data.amount,
        currency: sessionData.data.currency,
        name: 'Skira Enterprise',
        description: `${sessionData.data.plan.name} Subscription`,
        order_id: sessionData.data.razorpayOrderId,
        handler: async function (response) {
          await verifyPayment(response, sessionData.data.sessionId);
        },
        prefill: {
          name: 'John Doe',
          email: 'john@example.com',
          contact: '+919876543210'
        },
        notes: {
          sessionId: sessionData.data.sessionId
        },
        theme: {
          color: '#3399cc'
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyPayment = async (razorpayResponse, sessionId) => {
    try {
      const verifyResponse = await fetch('/api/v1/enterprise/payments/checkout/verify-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({
          sessionId,
          paymentId: razorpayResponse.razorpay_payment_id,
          signature: razorpayResponse.razorpay_signature
        })
      });

      const verifyData = await verifyResponse.json();

      if (verifyData.success) {
        window.location.href = '/payment-success';
      } else {
        setError('Payment verification failed');
      }
    } catch (error) {
      setError('Payment verification failed');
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
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
    </div>
  );
};

export default PaymentCheckout;
```

#### 3. Vue.js Component Example
```vue
<template>
  <div class="payment-checkout">
    <button 
      @click="handlePayment" 
      :disabled="loading"
      class="payment-button"
    >
      {{ loading ? 'Processing...' : 'Pay Now' }}
    </button>
    
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'PaymentCheckout',
  props: {
    planId: {
      type: String,
      required: true
    },
    billingCycle: {
      type: String,
      default: 'monthly'
    }
  },
  data() {
    return {
      loading: false,
      error: null
    };
  },
  methods: {
    async handlePayment() {
      this.loading = true;
      this.error = null;

      try {
        const sessionResponse = await this.$api.post('/enterprise/payments/checkout/create-session', {
          planId: this.planId,
          billingCycle: this.billingCycle,
          customerData: {
            name: 'John Doe',
            email: 'john@example.com',
            phone: '+919876543210'
          },
          successUrl: `${window.location.origin}/payment-success`,
          cancelUrl: `${window.location.origin}/payment-cancel`
        });

        const sessionData = sessionResponse.data;

        const options = {
          key: process.env.VUE_APP_RAZORPAY_KEY_ID,
          amount: sessionData.data.amount,
          currency: sessionData.data.currency,
          name: 'Skira Enterprise',
          description: `${sessionData.data.plan.name} Subscription`,
          order_id: sessionData.data.razorpayOrderId,
          handler: response => {
            this.verifyPayment(response, sessionData.data.sessionId);
          },
          prefill: {
            name: 'John Doe',
            email: 'john@example.com',
            contact: '+919876543210'
          },
          theme: {
            color: '#3399cc'
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();

      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },

    async verifyPayment(razorpayResponse, sessionId) {
      try {
        const verifyResponse = await this.$api.post('/enterprise/payments/checkout/verify-payment', {
          sessionId,
          paymentId: razorpayResponse.razorpay_payment_id,
          signature: razorpayResponse.razorpay_signature
        });

        if (verifyResponse.data.success) {
          this.$router.push('/payment-success');
        } else {
          this.error = 'Payment verification failed';
        }
      } catch (error) {
        this.error = 'Payment verification failed';
      }
    }
  }
};
</script>
```

### Complete Payment Flow
```mermaid
graph TD
    A[User selects plan] --> B[Frontend: Create checkout session]
    B --> C[POST /enterprise/payments/checkout/create-session]
    C --> D[Backend: Create Razorpay order]
    D --> E[Return session data to frontend]
    E --> F[Frontend: Initialize Razorpay checkout]
    F --> G[User completes payment]
    G --> H[Razorpay callback with payment data]
    H --> I[POST /enterprise/payments/checkout/verify-payment]
    I --> J[Backend: Verify signature & activate subscription]
    J --> K[Return success/failure]
    K --> L[Redirect to success/failure page]
```

---

## 🗄️ Database Schema

### Core Tables

#### Users
```sql
CREATE TABLE users (
  id                CUID PRIMARY KEY,
  email             VARCHAR UNIQUE,
  mobile_number     VARCHAR UNIQUE,
  full_name         VARCHAR,
  auth_method       ENUM DEFAULT 'OTP',
  is_active         BOOLEAN DEFAULT false,
  created_at        TIMESTAMP DEFAULT NOW(),
  updated_at        TIMESTAMP DEFAULT NOW()
);
```

#### Subscriptions
```sql
CREATE TABLE subscriptions (
  id                      CUID PRIMARY KEY,
  user_id                 CUID REFERENCES users(id),
  plan_id                 CUID REFERENCES plans(id),
  status                  ENUM('TRIALING', 'ACTIVE', 'INACTIVE', 'CANCELED'),
  current_period_end      TIMESTAMP,
  razorpay_subscription_id VARCHAR UNIQUE,
  razorpay_customer_id    VARCHAR,
  cancel_at_period_end    BOOLEAN DEFAULT false,
  trial_end               TIMESTAMP,
  metadata                JSON,
  created_at              TIMESTAMP DEFAULT NOW(),
  updated_at              TIMESTAMP DEFAULT NOW()
);
```

#### Plans
```sql
CREATE TABLE plans (
  id                CUID PRIMARY KEY,
  name              VARCHAR NOT NULL,
  price             INTEGER NOT NULL,
  currency          VARCHAR DEFAULT 'INR',
  api_limit         INTEGER NOT NULL,
  razorpay_plan_id  VARCHAR UNIQUE,
  description       TEXT,
  features          TEXT[],
  is_active         BOOLEAN DEFAULT true,
  created_at        TIMESTAMP DEFAULT NOW(),
  updated_at        TIMESTAMP DEFAULT NOW()
);
```

#### Payment Providers
```sql
CREATE TABLE payment_providers (
  id                CUID PRIMARY KEY,
  name              VARCHAR UNIQUE,
  display_name      VARCHAR,
  is_active         BOOLEAN DEFAULT true,
  supported_regions TEXT[],
  supported_currencies TEXT[],
  capabilities      JSON,
  created_at        TIMESTAMP DEFAULT NOW(),
  updated_at        TIMESTAMP DEFAULT NOW()
);
```

---

## 🚀 Deployment Guide

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Configure production database
- [ ] Set up MSG91 production account
- [ ] Configure Razorpay production keys
- [ ] Enable SSL/HTTPS
- [ ] Configure proper CORS origins
- [ ] Set up monitoring and logging
- [ ] Enable rate limiting
- [ ] Configure backup strategy

### Docker Deployment
```bash
# Build image
docker build -t skira-backend .

# Run container
docker run -d \
  --name skira-backend \
  -p 3000:3000 \
  --env-file .env \
  skira-backend
```

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3000
DATABASE_URL="postgresql://user:pass@prod-host:5432/skira_prod"
JWT_SECRET="production-jwt-secret-32-chars-minimum"
JWT_REFRESH_SECRET="production-refresh-secret-32-chars-minimum"
MSG91_AUTH_KEY="production-msg91-key"
MSG91_TEMPLATE_ID="production-template-id"
RAZORPAY_KEY_ID="rzp_live_..."
RAZORPAY_KEY_SECRET="production_razorpay_secret"
RAZORPAY_WEBHOOK_SECRET="production_webhook_secret"
CORS_ORIGIN="https://yourdomain.com"
```

---

## 🔧 Troubleshooting

### Common Issues

#### 1. "MSG91 API Error"
**Solution**: Check your AUTH_KEY and TEMPLATE_ID in environment variables

#### 2. "Invalid Indian mobile number"
**Solution**: Ensure format is +91XXXXXXXXXX

#### 3. "JWT verification failed"
**Solution**: Check JWT_SECRET configuration

#### 4. "Database connection error"
**Solution**: Verify DATABASE_URL and database server status

#### 5. "Rate limit exceeded"
**Solution**: Wait for rate limit window to reset (15 minutes)

### Debug Logs
Enable debug logging:
```env
DEBUG=skira:*
LOG_LEVEL=debug
```

### Health Checks
```bash
# API Health
curl http://localhost:3000/health

# Database Health
curl http://localhost:3000/api/v1/health/database

# SMS Service Health
curl http://localhost:3000/api/v1/health/sms
```

---

## 📞 Support & Resources

### Documentation
- **API Docs**: http://localhost:3000/api-docs
- **Architecture**: `docs/architecture/`
- **Integration Guides**: `docs/guides/`

### Testing
```bash
# Run tests
bun test

# Test specific module
bun test --grep "auth"

# Coverage report
bun test --coverage
```

### Available Scripts
```bash
bun run dev          # Start development server
bun run start        # Start production server
bun run build        # Build for production
bun run test         # Run tests
bun run prisma:studio # Open Prisma Studio
bun run prisma:seed  # Seed database
bun run prisma:migrate # Run migrations
```

---

## 🎯 Key Features Summary

### ✅ Implemented Features
- **Authentication**: OTP-based mobile authentication
- **Subscriptions**: Plan management with Razorpay integration
- **Payments**: Enterprise payment system with multi-provider support
- **Notifications**: Multi-channel notification system
- **API Keys**: Secure API access management
- **Organizations**: Multi-tenant architecture
- **Analytics**: Real-time monitoring and reporting
- **Security**: Enterprise-grade security with rate limiting

### 🔄 Payment Flow
1. User selects plan
2. Create checkout session
3. Initialize Razorpay payment
4. User completes payment
5. Verify payment signature
6. Activate subscription
7. Redirect to success page

### 🛡️ Security Features
- JWT token authentication
- Rate limiting protection
- Input validation and sanitization
- CORS and CSP headers
- Audit logging
- IP blocking capabilities

---

**📅 Last Updated**: January 2025  
**🏷️ Version**: 2.1.0  
**📋 Status**: Production Ready
