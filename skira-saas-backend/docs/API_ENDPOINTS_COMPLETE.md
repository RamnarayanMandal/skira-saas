# 📚 Skira Enterprise Backend API - Complete Endpoint Reference

## 🔗 Base URL
- **Production**: `https://devapi.skaira.tech/api/v1`
- **Staging**: `https://staging-api.skaira.tech/api/v1`  
- **Development**: `http://localhost:8080/api/v1`

## 🔐 Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/auth/otp/generate` | Generate OTP for mobile verification | ❌ |
| `POST` | `/auth/otp/verify` | Verify OTP and get JWT tokens | ❌ |
| `POST` | `/auth/refresh` | Refresh access token using refresh token | ❌ |
| `POST` | `/auth/logout` | Logout and invalidate tokens | ✅ |
| `GET` | `/auth/health` | Authentication service health check | ❌ |

## 👤 User Management Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/users/profile` | Get current user profile | ✅ |
| `PATCH` | `/users/profile` | Update user profile information | ✅ |

## 🏢 Organization Management Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/organizations` | List user's organizations | ✅ |
| `POST` | `/organizations` | Create new organization | ✅ |
| `GET` | `/organizations/{id}` | Get organization details | ✅ |
| `PATCH` | `/organizations/{id}` | Update organization | ✅ |
| `PUT` | `/organizations/{id}` | Replace organization (full update) | ✅ |
| `GET` | `/organizations/{id}/members` | List organization members | ✅ |
| `POST` | `/organizations/{id}/members` | Add organization member | ✅ |
| `PATCH` | `/organizations/{id}/members/{userId}` | Update member role | ✅ |
| `DELETE` | `/organizations/{id}/members/{userId}` | Remove organization member | ✅ |
| `PATCH` | `/organizations/{id}/settings` | Update organization settings | ✅ |
| `GET` | `/organizations/{id}/analytics` | Get organization analytics | ✅ |
| `GET` | `/organizations/health` | Organization service health check | ❌ |

## 🔑 API Key Management Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api-keys` | List API keys with filtering | ✅ |
| `POST` | `/api-keys` | Create new API key | ✅ |
| `GET` | `/api-keys/{id}` | Get API key details | ✅ |
| `PATCH` | `/api-keys/{id}` | Update API key | ✅ |
| `DELETE` | `/api-keys/{id}` | Delete API key | ✅ |
| `POST` | `/api-keys/{id}/regenerate` | Regenerate API key value | ✅ |
| `POST` | `/api-keys/{id}/rotate` | Auto-rotate API key | ✅ |
| `GET` | `/api-keys/{id}/usage` | Get API key usage statistics | ✅ |
| `GET` | `/api-keys/{id}/analytics` | Get API key analytics | ✅ |

## 💳 Enterprise Payment Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/enterprise/payments/config` | Get payment configuration | ✅ |
| `POST` | `/enterprise/payments/setup` | Setup payment provider | ✅ |
| `GET` | `/enterprise/payments/providers` | Get supported providers | ✅ |
| `POST` | `/enterprise/payments/subscriptions` | Create subscription | ✅ |
| `PUT` | `/enterprise/payments/subscriptions/{id}` | Update subscription | ✅ |
| `POST` | `/enterprise/payments/subscriptions/{id}/cancel` | Cancel subscription | ✅ |
| `POST` | `/enterprise/payments/migrate/{subscriptionId}` | Migrate subscription | ✅ |
| `GET` | `/enterprise/payments/analytics` | Get payment analytics | ✅ |
| `GET` | `/enterprise/payments/health` | Payment providers health check | ✅ |
| `POST` | `/enterprise/payments/webhook/{provider}` | Unified webhook endpoint | ❌ |

## 📧 Notification Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/notifications` | Send notification | ✅ |
| `GET` | `/notifications` | Get notification history | ✅ |
| `GET` | `/notifications/{id}` | Get notification details | ✅ |
| `DELETE` | `/notifications/{id}` | Cancel scheduled notification | ✅ |

## 📝 SMS Template Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/sms-templates` | List SMS templates | ✅ |
| `POST` | `/sms-templates` | Create SMS template | ✅ |
| `GET` | `/sms-templates/{id}` | Get SMS template | ✅ |
| `PATCH` | `/sms-templates/{id}` | Update SMS template | ✅ |
| `DELETE` | `/sms-templates/{id}` | Delete SMS template | ✅ |
| `POST` | `/sms-templates/send` | Send direct SMS | ✅ |

## 📊 Analytics Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/analytics/usage` | Get usage analytics | ✅ |
| `GET` | `/analytics/metrics/realtime` | Get real-time metrics | ✅ |
| `GET` | `/analytics/api-usage` | Get API usage statistics | ✅ |

## 🔒 Security Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/security/events` | Get security events | ✅ |
| `GET` | `/security/analytics` | Get security analytics | ✅ |
| `GET` | `/security/blocked-ips` | Get blocked IP addresses | ✅ |
| `POST` | `/security/block-ip` | Block IP address | ✅ |
| `POST` | `/security/unblock-ip` | Unblock IP address | ✅ |

## 🔗 Webhook Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/webhooks` | List webhooks | ✅ |
| `POST` | `/webhooks` | Create webhook | ✅ |
| `GET` | `/webhooks/{id}` | Get webhook details | ✅ |
| `PATCH` | `/webhooks/{id}` | Update webhook | ✅ |
| `DELETE` | `/webhooks/{id}` | Delete webhook | ✅ |
| `POST` | `/webhooks/{id}/test` | Test webhook | ✅ |

## ⚙️ Workflow Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/workflows` | List workflows | ✅ |
| `POST` | `/workflows` | Create workflow | ✅ |
| `GET` | `/workflows/{id}` | Get workflow details | ✅ |
| `PATCH` | `/workflows/{id}` | Update workflow | ✅ |
| `DELETE` | `/workflows/{id}` | Delete workflow | ✅ |
| `POST` | `/workflows/{id}/execute` | Execute workflow | ✅ |

## 💰 Subscriptions (Legacy) Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/subscriptions` | List subscriptions | ✅ |
| `POST` | `/subscriptions` | Create subscription (legacy) | ✅ |
| `GET` | `/subscriptions/{id}` | Get subscription details | ✅ |
| `PATCH` | `/subscriptions/{id}` | Update subscription | ✅ |
| `DELETE` | `/subscriptions/{id}` | Cancel subscription | ✅ |

## 🚀 Onboarding Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/onboarding/status` | Get onboarding status | ✅ |
| `POST` | `/onboarding/complete-step` | Complete onboarding step | ✅ |

## 🔧 System Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/health` | API health check | ❌ |
| `GET` | `/` | API root information | ❌ |
| `GET` | `/api-docs` | Swagger documentation | ❌ |

## 📋 Request Headers

### Required Headers for Authentication
```http
Authorization: Bearer {accessToken}
Content-Type: application/json
```

### Recommended Frontend Headers
```http
X-Client-Version: 1.0.0
X-Device-Fingerprint: {unique-device-id}
X-Request-Id: {uuid}
X-Timestamp: {iso-timestamp}
```

## 🔄 Rate Limits

| Endpoint Category | Rate Limit | Window |
|------------------|------------|---------|
| OTP Generation | 5 requests | 15 minutes |
| OTP Verification | 10 requests | 15 minutes |
| Authentication | 20 requests | 15 minutes |
| General API | 100 requests | 15 minutes |
| Payment Operations | 50 requests | 15 minutes |

## 📝 Response Format

All responses follow this consistent structure:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  },
  "meta": {
    "timestamp": "2025-08-18T12:00:00Z",
    "requestId": "req_12345"
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": {
    "code": "ERROR_CODE",
    "details": "Detailed error information"
  },
  "meta": {
    "timestamp": "2025-08-18T12:00:00Z",
    "requestId": "req_12345"
  }
}
```

## 🔧 Environment Configuration

### Development
```bash
BASE_URL=http://localhost:8080/api/v1
NODE_ENV=development
```

### Staging
```bash
BASE_URL=https://staging-api.skaira.tech/api/v1
NODE_ENV=staging
```

### Production
```bash
BASE_URL=https://devapi.skaira.tech/api/v1
NODE_ENV=production
```

## 📱 Frontend Integration Examples

### JavaScript/TypeScript
```javascript
const API_BASE = 'https://devapi.skaira.tech/api/v1';

// Authentication
const response = await fetch(`${API_BASE}/auth/otp/verify`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Version': '1.0.0',
    'X-Device-Fingerprint': 'unique-device-id',
    'X-Request-Id': crypto.randomUUID(),
    'X-Timestamp': new Date().toISOString()
  },
  body: JSON.stringify({
    mobileNumber: '+919876543210',
    otp: '123456'
  })
});

const { data } = await response.json();
const { accessToken } = data.tokens;

// Authenticated requests
const userProfile = await fetch(`${API_BASE}/users/profile`, {
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  }
});
```

### React Example
```jsx
import { useState, useEffect } from 'react';

function useSkiraAPI() {
  const [token, setToken] = useState(localStorage.getItem('accessToken'));
  
  const api = async (endpoint, options = {}) => {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : undefined,
        'X-Client-Version': '1.0.0',
        'X-Request-Id': crypto.randomUUID(),
        'X-Timestamp': new Date().toISOString(),
        ...options.headers
      },
      ...options
    });
    
    return response.json();
  };
  
  return { api, token, setToken };
}
```

## 🏗️ Total Endpoint Count: **80+ Endpoints**

- **Authentication**: 5 endpoints
- **Users**: 2 endpoints  
- **Organizations**: 11 endpoints
- **API Keys**: 9 endpoints
- **Enterprise Payments**: 10 endpoints
- **Notifications**: 4 endpoints
- **SMS Templates**: 6 endpoints
- **Analytics**: 3 endpoints
- **Security**: 5 endpoints
- **Webhooks**: 6 endpoints
- **Workflows**: 6 endpoints
- **Subscriptions**: 5 endpoints
- **Onboarding**: 2 endpoints
- **System**: 3 endpoints

---

✅ **Complete API Coverage**: All endpoints included in Postman collection with examples, authentication, and test scripts.
