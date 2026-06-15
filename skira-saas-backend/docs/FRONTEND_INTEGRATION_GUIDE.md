# 🚀 Skira Enterprise Backend - Frontend Integration Guide

Complete integration guide for frontend developers to connect with the Skira Enterprise Backend API.

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Authentication Flow](#authentication-flow)
- [API Documentation](#api-documentation)
- [Postman Collection](#postman-collection)
- [Environment Configuration](#environment-configuration)
- [Key Features](#key-features)
- [Error Handling](#error-handling)
- [Best Practices](#best-practices)
- [Support](#support)

## ⚡ Quick Start

### 1. API Base URL
```
Development: http://localhost:3000
Production: https://your-production-domain.com
```

### 2. Authentication
All API requests require JWT authentication via Bearer token:
```javascript
headers: {
  'Authorization': 'Bearer your_access_token_here',
  'Content-Type': 'application/json'
}
```

### 3. Rate Limiting
- **Standard**: 100 requests/minute per user
- **Enterprise**: 1000 requests/minute per organization

## 🔐 Authentication Flow

### Step 1: Generate OTP
```http
POST /api/v1/auth/otp/generate
Content-Type: application/json

{
  "mobileNumber": "+1234567890",
  "fullName": "John Doe"
}
```

### Step 2: Verify OTP & Get Tokens
```http
POST /api/v1/auth/otp/verify
Content-Type: application/json

{
  "mobileNumber": "+1234567890",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "user_123",
      "mobile": "+1234567890",
      "fullName": "John Doe"
    }
  }
}
```

### Step 3: Refresh Tokens
```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "your_refresh_token_here"
}
```

## 📚 API Documentation

### 🌐 Interactive Documentation
- **Swagger UI**: `http://localhost:3000/api-docs`
- **OpenAPI Spec**: `http://localhost:3000/api-docs.json`

### 🏢 Core Endpoints

#### Organizations
```http
GET    /api/v1/organizations              # List user organizations
POST   /api/v1/organizations              # Create organization
GET    /api/v1/organizations/{id}         # Get organization details
PATCH  /api/v1/organizations/{id}         # Update organization
GET    /api/v1/organizations/{id}/members # List members
```

#### Users
```http
GET    /api/v1/users/profile              # Get user profile
PATCH  /api/v1/users/profile              # Update user profile
```

#### API Keys
```http
GET    /api/v1/api-keys                   # List API keys
POST   /api/v1/api-keys                   # Create API key
DELETE /api/v1/api-keys/{id}              # Revoke API key
```

#### Notifications
```http
POST   /api/v1/notifications              # Send notification
GET    /api/v1/notifications              # Get notification history
```

#### Payments (Enterprise)
```http
GET    /api/v1/enterprise/payments/config       # Get payment config
POST   /api/v1/enterprise/payments/setup        # Setup provider
POST   /api/v1/enterprise/payments/subscriptions # Create subscription
GET    /api/v1/enterprise/payments/analytics    # Payment analytics
GET    /api/v1/enterprise/payments/health       # Provider health
```

#### Analytics
```http
GET    /api/v1/analytics/usage            # Usage analytics
GET    /api/v1/analytics/metrics/realtime # Real-time metrics
```

## 📦 Postman Collection

### Import Collections
1. **Main Collection**: `postman_collections/skira-enterprise-frontend-integration.json`
2. **Environment**: `postman_collections/skira-enterprise-environment.json`

### Collection Features
- ✅ **Auto-authentication**: Tokens automatically stored and used
- ✅ **Environment variables**: Dynamic values for testing
- ✅ **Test scripts**: Automatic validation of responses
- ✅ **Pre-request scripts**: Setup and configuration
- ✅ **Organized folders**: Logical grouping of endpoints

### Quick Import
```bash
# Using Postman CLI
postman collection import postman_collections/skira-enterprise-frontend-integration.json
postman environment import postman_collections/skira-enterprise-environment.json
```

## ⚙️ Environment Configuration

### Required Environment Variables
```json
{
  "baseUrl": "http://localhost:3000",
  "accessToken": "",
  "refreshToken": "",
  "organizationId": "",
  "userId": "",
  "mobileNumber": "+1234567890"
}
```

### Production Configuration
```json
{
  "baseUrl": "https://api.skira-enterprise.com",
  "razorpayKeyId": "rzp_live_...",
  "webhookSecret": "your_production_webhook_secret"
}
```

## 🎯 Key Features

### 🔐 Security
- JWT-based authentication with refresh tokens
- API key management for programmatic access
- Rate limiting and abuse protection
- Comprehensive audit logging

### 🏢 Multi-tenant Architecture
- Organization-based data isolation
- Role-based access control (RBAC)
- Member management and permissions
- Custom branding per organization

### 💳 Enterprise Payments
- Multi-provider support (Razorpay, Stripe, PayPal)
- Subscription management
- Payment analytics and reporting
- Webhook event processing

### 📧 Multi-channel Notifications
- SMS via MSG91 integration
- Email notifications
- Push notifications (coming soon)
- Template management system

### 📊 Analytics & Monitoring
- Real-time usage metrics
- Business intelligence dashboards
- Security monitoring
- Performance analytics

## ❌ Error Handling

### Standard Error Response
```json
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_FAILED",
    "message": "Invalid or expired token",
    "details": {
      "field": "accessToken",
      "reason": "Token has expired"
    }
  },
  "timestamp": "2025-01-27T10:30:00Z",
  "requestId": "req_12345"
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

### Error Categories
```typescript
interface ErrorCodes {
  // Authentication
  AUTHENTICATION_FAILED = "AUTHENTICATION_FAILED"
  TOKEN_EXPIRED = "TOKEN_EXPIRED"
  INVALID_CREDENTIALS = "INVALID_CREDENTIALS"
  
  // Authorization
  INSUFFICIENT_PERMISSIONS = "INSUFFICIENT_PERMISSIONS"
  ORGANIZATION_ACCESS_DENIED = "ORGANIZATION_ACCESS_DENIED"
  
  // Validation
  VALIDATION_ERROR = "VALIDATION_ERROR"
  REQUIRED_FIELD_MISSING = "REQUIRED_FIELD_MISSING"
  INVALID_FORMAT = "INVALID_FORMAT"
  
  // Business Logic
  ORGANIZATION_NOT_FOUND = "ORGANIZATION_NOT_FOUND"
  USER_NOT_FOUND = "USER_NOT_FOUND"
  PAYMENT_PROVIDER_ERROR = "PAYMENT_PROVIDER_ERROR"
  SMS_DELIVERY_FAILED = "SMS_DELIVERY_FAILED"
  
  // System
  RATE_LIMIT_EXCEEDED = "RATE_LIMIT_EXCEEDED"
  SERVICE_UNAVAILABLE = "SERVICE_UNAVAILABLE"
  INTERNAL_ERROR = "INTERNAL_ERROR"
}
```

## 💡 Best Practices

### 1. Token Management
```javascript
// Store tokens securely
localStorage.setItem('accessToken', token);

// Implement automatic refresh
async function refreshTokenIfNeeded() {
  const token = getAccessToken();
  if (isTokenExpiringSoon(token)) {
    await refreshAccessToken();
  }
}

// Handle token expiration
axios.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      await refreshAccessToken();
      return axios.request(error.config);
    }
    return Promise.reject(error);
  }
);
```

### 2. Error Handling
```javascript
// Centralized error handling
function handleAPIError(error) {
  const { response } = error;
  
  switch (response?.data?.error?.code) {
    case 'AUTHENTICATION_FAILED':
      redirectToLogin();
      break;
    case 'RATE_LIMIT_EXCEEDED':
      showRetryAfterMessage(response.headers['retry-after']);
      break;
    default:
      showGenericError(response?.data?.error?.message);
  }
}
```

### 3. Pagination
```javascript
// Handle paginated responses
async function fetchAllOrganizations() {
  let allOrgs = [];
  let page = 1;
  let hasMore = true;
  
  while (hasMore) {
    const response = await api.get(`/organizations?page=${page}&limit=20`);
    allOrgs.push(...response.data.organizations);
    hasMore = response.data.pagination.hasNext;
    page++;
  }
  
  return allOrgs;
}
```

### 4. Real-time Updates
```javascript
// WebSocket connection for real-time updates
const ws = new WebSocket('wss://api.skira.com/ws');

ws.on('notification', (data) => {
  updateUIWithNotification(data);
});

ws.on('payment_status', (data) => {
  updatePaymentStatus(data);
});
```

## 🛠️ Development Setup

### 1. Clone and Setup
```bash
git clone <repository-url>
cd skira_app_backend
npm install
```

### 2. Environment Configuration
```bash
cp .env.example .env
# Configure your environment variables
```

### 3. Database Setup
```bash
npm run db:migrate
npm run db:seed
```

### 4. Start Development Server
```bash
npm run dev
# Server runs on http://localhost:3000
```

### 5. Access Documentation
- **Swagger UI**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health

## 📞 Support

### 🐛 Issue Reporting
- **GitHub Issues**: [Repository Issues](https://github.com/your-org/skira-backend/issues)
- **Bug Template**: Use provided issue templates

### 📖 Documentation
- **API Docs**: http://localhost:3000/api-docs
- **Architecture**: `docs/architecture/`
- **Guides**: `docs/guides/`

### 💬 Community
- **Slack**: #skira-support
- **Email**: support@skira-enterprise.com

### 🔄 Updates
- **Changelog**: `CHANGELOG.md`
- **Migration Guides**: `docs/migrations/`
- **Breaking Changes**: Announced in release notes

---

## 📝 Example Integration

### Complete Frontend Integration Example
```javascript
class SkiraAPI {
  constructor(baseURL = 'http://localhost:3000') {
    this.baseURL = baseURL;
    this.accessToken = localStorage.getItem('accessToken');
    this.refreshToken = localStorage.getItem('refreshToken');
  }

  async authenticate(mobileNumber, fullName) {
    // Step 1: Generate OTP
    const otpResponse = await fetch(`${this.baseURL}/api/v1/auth/otp/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobileNumber, fullName })
    });

    return otpResponse.json();
  }

  async verifyOTP(mobileNumber, otp) {
    // Step 2: Verify OTP and get tokens
    const response = await fetch(`${this.baseURL}/api/v1/auth/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobileNumber, otp })
    });

    const data = await response.json();
    
    if (data.success) {
      this.accessToken = data.data.accessToken;
      this.refreshToken = data.data.refreshToken;
      
      localStorage.setItem('accessToken', this.accessToken);
      localStorage.setItem('refreshToken', this.refreshToken);
    }

    return data;
  }

  async apiCall(endpoint, options = {}) {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (response.status === 401) {
      // Token expired, try to refresh
      await this.refreshAccessToken();
      return this.apiCall(endpoint, options);
    }

    return response.json();
  }

  async refreshAccessToken() {
    const response = await fetch(`${this.baseURL}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: this.refreshToken })
    });

    const data = await response.json();
    
    if (data.success) {
      this.accessToken = data.data.accessToken;
      localStorage.setItem('accessToken', this.accessToken);
    }

    return data;
  }

  // Organization methods
  async getOrganizations() {
    return this.apiCall('/api/v1/organizations');
  }

  async createOrganization(orgData) {
    return this.apiCall('/api/v1/organizations', {
      method: 'POST',
      body: JSON.stringify(orgData)
    });
  }

  // Payment methods
  async createSubscription(subscriptionData) {
    return this.apiCall('/api/v1/enterprise/payments/subscriptions', {
      method: 'POST',
      body: JSON.stringify(subscriptionData)
    });
  }

  // Notification methods
  async sendSMS(recipient, content) {
    return this.apiCall('/api/v1/notifications', {
      method: 'POST',
      body: JSON.stringify({
        type: 'SMS',
        recipient,
        content
      })
    });
  }
}

// Usage
const api = new SkiraAPI();

// Authentication flow
await api.authenticate('+1234567890', 'John Doe');
const result = await api.verifyOTP('+1234567890', '123456');

if (result.success) {
  // Now you can make authenticated API calls
  const orgs = await api.getOrganizations();
  console.log('User organizations:', orgs);
}
```

## 🎉 Ready to Integrate!

Your Skira Enterprise Backend is now fully configured with:

✅ **Complete API Documentation** - Interactive Swagger UI  
✅ **Postman Collection** - Ready-to-use API testing  
✅ **Authentication System** - OTP-based JWT tokens  
✅ **Payment Integration** - Razorpay enterprise features  
✅ **Multi-tenant Architecture** - Organization management  
✅ **Real-time Analytics** - Usage and performance metrics  
✅ **Security Features** - Audit logs and monitoring  

Start building your frontend application with confidence! 🚀
