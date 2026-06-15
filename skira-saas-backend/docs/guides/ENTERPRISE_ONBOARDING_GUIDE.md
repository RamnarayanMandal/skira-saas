# Enterprise Onboarding & Authentication System

## Overview

The Enterprise Onboarding & Authentication System provides a comprehensive solution for developer onboarding with integrated user registration, organization management, API key generation, and OAuth 2.0/JWT authentication setup.

## Features

### 🚀 Complete Onboarding Flow
- **User Registration**: OTP-based mobile authentication with profile completion
- **Organization Setup**: Multi-tenant organization creation with enterprise features
- **API Key Management**: Automatic generation of environment-specific API keys
- **Authentication Configuration**: OAuth 2.0/JWT setup with social providers

### 🏢 Enterprise Organization Management
- **Multi-tenant Architecture**: Complete isolation between organizations
- **Role-based Access Control**: Granular permissions and member management
- **Project Organization**: Structured project management within organizations
- **Usage Analytics**: Comprehensive tracking and reporting

### 🔑 API Key Management
- **Environment-specific Keys**: Development, Staging, Production environments
- **Advanced Security**: Rate limiting, IP whitelisting, scope-based permissions
- **Usage Monitoring**: Real-time analytics and quota management
- **Lifecycle Management**: Key rotation, expiration, and revocation

### 🔒 Enhanced Security Features
- **Device Tracking**: Multi-device session management
- **Suspicious Activity Detection**: Advanced security monitoring
- **Session Management**: Comprehensive session lifecycle
- **Audit Logging**: Complete activity tracking

## API Endpoints

### Registration & Setup

#### Complete Registration
```
POST /api/v1/onboarding/register
```

Complete user registration with organization setup:

```json
{
  "mobileNumber": "+1234567890",
  "otp": "123456",
  "fullName": "John Doe",
  "email": "john@company.com",
  "organizationName": "Acme Corp",
  "organizationSlug": "acme-corp",
  "industry": "TECHNOLOGY",
  "teamSize": "11-50",
  "website": "https://acme.com",
  "useCase": "Mobile app backend"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration completed successfully",
  "data": {
    "user": {
      "id": "user_123",
      "mobileNumber": "+1234567890",
      "fullName": "John Doe",
      "email": "john@company.com"
    },
    "tokens": {
      "accessToken": "jwt_access_token",
      "refreshToken": "jwt_refresh_token"
    },
    "organization": {
      "id": "org_456",
      "name": "Acme Corp",
      "slug": "acme-corp"
    },
    "apiKeys": [
      {
        "id": "key_dev_789",
        "name": "DEVELOPMENT Key",
        "environment": "DEVELOPMENT",
        "keyPrefix": "sk_dev_",
        "permissions": ["read", "write"],
        "rateLimit": 10000
      },
      {
        "id": "key_prod_012",
        "name": "PRODUCTION Key", 
        "environment": "PRODUCTION",
        "keyPrefix": "sk_prod_",
        "permissions": ["read"],
        "rateLimit": 1000
      }
    ],
    "onboarding": {
      "welcomeMessage": "Welcome to Acme Corp! Your organization is ready for API development.",
      "quickStart": {
        "steps": [
          "Test your API keys using our interactive API explorer",
          "Review the authentication documentation",
          "Make your first API call"
        ],
        "estimatedTime": "15 minutes"
      }
    }
  }
}
```

#### Get Onboarding Status
```
GET /api/v1/onboarding/status
```

**Response:**
```json
{
  "success": true,
  "message": "Onboarding status retrieved",
  "data": {
    "completion": {
      "percentage": 75,
      "profileComplete": true,
      "hasOrganization": true,
      "hasApiKeys": false
    },
    "nextSteps": [
      "Generate your first API key",
      "Make your first API call",
      "Set up webhooks for real-time updates"
    ],
    "quickStart": {
      "title": "Quick Start Guide",
      "estimatedTime": "10 minutes",
      "steps": [
        {
          "title": "Authenticate",
          "description": "Use your API key in the Authorization header",
          "example": "Authorization: Bearer your_api_key_here"
        }
      ]
    }
  }
}
```

### OAuth 2.0 Setup

#### Configure OAuth Provider
```
POST /api/v1/onboarding/setup-oauth
```

```json
{
  "provider": "google",
  "redirectUrl": "https://myapp.com/auth/callback",
  "scopes": ["openid", "email", "profile"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "OAuth setup completed",
  "data": {
    "provider": "google",
    "config": {
      "authUrl": "https://accounts.google.com/o/oauth2/v2/auth",
      "tokenUrl": "https://oauth2.googleapis.com/token",
      "scopes": ["openid", "email", "profile"],
      "responseType": "code",
      "redirectUrl": "https://myapp.com/auth/callback"
    },
    "integrationGuide": {
      "title": "Google OAuth Integration",
      "steps": [
        "Register your application with Google",
        "Configure redirect URLs",
        "Implement the authorization flow"
      ]
    },
    "testEndpoints": {
      "authorize": "/api/v1/auth/oauth/google/authorize",
      "callback": "/api/v1/auth/oauth/google/callback",
      "userInfo": "/api/v1/auth/oauth/google/user"
    }
  }
}
```

### Integration & Documentation

#### Get Integration Guide
```
GET /api/v1/onboarding/integration-guide?language=javascript&framework=express
```

**Response:**
```json
{
  "success": true,
  "message": "Integration guide generated",
  "data": {
    "authentication": {
      "title": "JavaScript/Node.js Authentication",
      "examples": [
        {
          "title": "Using fetch API",
          "code": "const response = await fetch('/api/v1/endpoint', {\n  headers: {\n    'Authorization': 'Bearer your_api_key',\n    'Content-Type': 'application/json'\n  }\n});"
        }
      ]
    },
    "apiReference": {
      "baseUrl": "/api/v1",
      "authentication": "Bearer token",
      "endpoints": [
        {
          "category": "Authentication",
          "endpoints": [
            "POST /auth/otp/generate - Generate OTP",
            "POST /auth/otp/verify - Verify OTP"
          ]
        }
      ]
    },
    "sdks": {
      "javascript": {
        "name": "JavaScript/Node.js SDK",
        "package": "@your-company/api-sdk",
        "installation": "npm install @your-company/api-sdk"
      }
    }
  }
}
```

#### Create Sample Project
```
POST /api/v1/onboarding/create-sample-project
```

```json
{
  "organizationId": "org_456",
  "projectType": "Web App",
  "technology": "React"
}
```

## Authentication Methods

### 1. OTP-based Authentication
Primary authentication method using mobile OTP:
- Generate OTP: `POST /api/v1/auth/otp/generate`
- Verify OTP: `POST /api/v1/auth/otp/verify`
- Refresh tokens: `POST /api/v1/auth/refresh`

### 2. JWT Token Authentication
All API calls require JWT token in Authorization header:
```
Authorization: Bearer <jwt_access_token>
```

### 3. API Key Authentication
For API access using generated keys:
```
Authorization: Bearer <api_key>
```

### 4. OAuth 2.0 Social Authentication
Supported providers:
- **Google**: OpenID Connect
- **GitHub**: OAuth 2.0
- **Microsoft**: Azure AD
- **Apple**: Sign in with Apple

## Integration Examples

### JavaScript/Node.js

#### Basic API Call
```javascript
const response = await fetch('/api/v1/users/me', {
  headers: {
    'Authorization': 'Bearer your_api_key',
    'Content-Type': 'application/json'
  }
});

const userData = await response.json();
```

#### Express.js Middleware
```javascript
const { ApiClient } = require('@your-company/api-sdk');

const apiClient = new ApiClient({
  apiKey: process.env.API_KEY
});

app.use('/api', async (req, res, next) => {
  try {
    req.apiClient = apiClient;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
});
```

### Python

#### Using requests
```python
import requests

headers = {
    'Authorization': 'Bearer your_api_key',
    'Content-Type': 'application/json'
}

response = requests.get('/api/v1/users/me', headers=headers)
user_data = response.json()
```

### cURL

#### Basic API Call
```bash
curl -H "Authorization: Bearer your_api_key" \
     -H "Content-Type: application/json" \
     /api/v1/users/me
```

## Security Best Practices

### API Key Security
1. **Never expose API keys in client-side code**
2. **Store API keys in environment variables**
3. **Use different keys for different environments**
4. **Rotate keys regularly**
5. **Restrict key permissions to minimum required**

### Request Security
1. **Validate all input parameters**
2. **Use HTTPS for all API calls**
3. **Implement rate limiting**
4. **Monitor for suspicious activity**

### Authentication Security
1. **Use strong JWT secrets**
2. **Implement token expiration**
3. **Validate tokens on every request**
4. **Implement refresh token rotation**

## Environment-Specific Configuration

### Development Environment
- **Rate Limit**: 10,000 requests/hour
- **Permissions**: Read, Write, Delete
- **IP Restrictions**: None
- **Expiration**: No expiration

### Staging Environment
- **Rate Limit**: 5,000 requests/hour
- **Permissions**: Read, Write
- **IP Restrictions**: Optional
- **Expiration**: 90 days

### Production Environment
- **Rate Limit**: 1,000 requests/hour
- **Permissions**: Read only (default)
- **IP Restrictions**: Recommended
- **Expiration**: 30 days (recommended)

## Error Handling

### Common HTTP Status Codes
- **200**: Success
- **201**: Created
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (invalid/missing authentication)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found
- **429**: Rate Limited
- **500**: Internal Server Error

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "error": "Error type",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Rate Limiting

### Default Limits
- **Development**: 10,000 requests/hour
- **Staging**: 5,000 requests/hour
- **Production**: 1,000 requests/hour

### Rate Limit Headers
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200
```

### Handling Rate Limits
When rate limited (429 status), implement exponential backoff:

```javascript
async function callApiWithRetry(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const response = await fetch(url, options);
    
    if (response.status !== 429) {
      return response;
    }
    
    const retryAfter = response.headers.get('Retry-After');
    const delay = retryAfter ? parseInt(retryAfter) * 1000 : Math.pow(2, i) * 1000;
    
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  
  throw new Error('Max retries exceeded');
}
```

## Monitoring & Analytics

### Available Metrics
1. **API Usage**: Request count, response times, error rates
2. **Authentication**: Login attempts, token usage, failed attempts
3. **Organization**: Member activity, project usage, billing metrics
4. **Security**: Suspicious activities, blocked requests, audit trails

### Accessing Analytics
- **Dashboard**: Web-based analytics dashboard
- **API**: Programmatic access to metrics
- **Webhooks**: Real-time event notifications
- **Reports**: Scheduled reports via email

## Support & Documentation

### Resources
- **API Documentation**: Interactive API explorer
- **SDK Documentation**: Language-specific guides
- **Code Examples**: Sample projects and snippets
- **Video Tutorials**: Step-by-step guides

### Support Channels
- **Documentation**: `/docs`
- **API Explorer**: `/api-explorer`
- **Community Forum**: `/community`
- **Direct Support**: `/support`

### Sample Projects
Available sample projects:
- **Web App**: React/Vue/Angular examples
- **Mobile App**: React Native/Flutter examples
- **Backend Service**: Node.js/Python/Go examples
- **CLI Tool**: Command-line integration examples

## Migration & Upgrade Paths

### From Basic Authentication
1. Generate API keys for your organization
2. Update authentication headers in your applications
3. Test in development environment
4. Deploy to staging for validation
5. Roll out to production

### Adding OAuth 2.0
1. Choose OAuth provider (Google, GitHub, Microsoft, Apple)
2. Register your application with the provider
3. Configure redirect URLs
4. Implement authorization flow
5. Handle callback and token exchange

This comprehensive system provides everything needed for enterprise-level developer onboarding with robust authentication, organization management, and API integration capabilities.
