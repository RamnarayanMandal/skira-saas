# Skira Enterprise Backend API Specification v2.0

## Overview

This document outlines the complete API specification for the Skira Enterprise Backend system. The frontend application expects these endpoints to be implemented according to the specifications below.

---

## Table of Contents

1. [Authentication & Authorization](#authentication--authorization)
2. [API Key Management](#api-key-management)
3. [User Management](#user-management)
4. [Organization Management](#organization-management)
5. [Webhook Management](#webhook-management)
6. [Analytics & Usage](#analytics--usage)
7. [Workflow Management](#workflow-management)
8. [Security Features](#security-features)
9. [Common Data Types](#common-data-types)
10. [Error Handling](#error-handling)

---

## Base Configuration

### Base URL

```
Production: https://api.skira.com/v1
Development: http://localhost:3000/api/v1
```

### Authentication

All API requests must include an Authorization header:

```
Authorization: Bearer <api_key>
```

### Response Format

All responses follow this standard format:

```json
{
  "success": boolean,
  "data": object | array | null,
  "error": string | null,
  "metadata": {
    "timestamp": "ISO_8601_string",
    "requestId": "uuid",
    "version": "v1.0.0"
  }
}
```

---

## 1. Authentication & Authorization

### 1.1 User Authentication

#### POST `/auth/login`

Authenticate user with email and password.

**Request:**

```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "ADMIN",
      "organizationId": "org_456",
      "permissions": ["READ", "WRITE", "ADMIN"],
      "lastLogin": "2024-01-15T10:00:00Z",
      "createdAt": "2024-01-01T00:00:00Z"
    },
    "token": "jwt_token_here",
    "expiresIn": 3600
  }
}
```

#### POST `/auth/logout`

Logout current user session.

**Request:** Empty body
**Response:**

```json
{
  "success": true,
  "data": {
    "message": "Successfully logged out"
  }
}
```

#### GET `/auth/me`

Get current authenticated user information.

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "ADMIN",
    "organizationId": "org_456",
    "permissions": ["READ", "WRITE", "ADMIN"],
    "preferences": {
      "theme": "dark",
      "notifications": true
    }
  }
}
```

---

## 2. API Key Management

### 2.1 Get API Keys

#### GET `/api-keys`

Retrieve list of API keys for the authenticated user's organization.

**Query Parameters:**

- `environment` (optional): Filter by environment (DEVELOPMENT, STAGING, PRODUCTION, TESTING)
- `status` (optional): Filter by status (ACTIVE, REVOKED, EXPIRED)
- `limit` (optional): Number of results (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "key_123",
      "name": "Production API Key",
      "keyPreview": "sk_live_abc123...xyz789",
      "environment": "PRODUCTION",
      "permissions": ["READ", "WRITE"],
      "status": "ACTIVE",
      "usage": {
        "totalRequests": 15420,
        "lastUsed": "2024-01-15T10:00:00Z",
        "monthlyLimit": 100000,
        "currentMonthUsage": 15420
      },
      "createdAt": "2024-01-01T00:00:00Z",
      "expiresAt": "2024-12-31T23:59:59Z",
      "createdBy": "user_123"
    }
  ],
  "metadata": {
    "total": 5,
    "limit": 50,
    "offset": 0
  }
}
```

### 2.2 Create API Key

#### POST `/api-keys`

Create a new API key.

**Request:**

```json
{
  "name": "New Production Key",
  "environment": "PRODUCTION",
  "permissions": ["READ", "WRITE"],
  "expiresAt": "2024-12-31T23:59:59Z"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "key_124",
    "name": "New Production Key",
    "key": "sk_live_actual_full_key_here_123456789",
    "keyPreview": "sk_live_abc123...xyz789",
    "environment": "PRODUCTION",
    "permissions": ["READ", "WRITE"],
    "status": "ACTIVE",
    "usage": {
      "totalRequests": 0,
      "lastUsed": null,
      "monthlyLimit": 100000,
      "currentMonthUsage": 0
    },
    "createdAt": "2024-01-15T10:00:00Z",
    "expiresAt": "2024-12-31T23:59:59Z",
    "createdBy": "user_123"
  }
}
```

### 2.3 Revoke API Key

#### DELETE `/api-keys/{keyId}`

Revoke an existing API key.

**Response:**

```json
{
  "success": true,
  "data": {
    "message": "API key revoked successfully",
    "revokedAt": "2024-01-15T10:00:00Z"
  }
}
```

### 2.4 Regenerate API Key

#### POST `/api-keys/{keyId}/regenerate`

Regenerate an existing API key.

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "key_123",
    "key": "sk_live_new_regenerated_key_here_987654321",
    "keyPreview": "sk_live_def456...abc123",
    "regeneratedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

## 3. User Management

### 3.1 Get Users

#### GET `/users`

Get list of users in the organization.

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "user_123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "ADMIN",
      "status": "ACTIVE",
      "permissions": ["READ", "WRITE", "ADMIN"],
      "lastLogin": "2024-01-15T10:00:00Z",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### 3.2 Invite User

#### POST `/users/invite`

Invite a new user to the organization.

**Request:**

```json
{
  "email": "newuser@example.com",
  "role": "MEMBER",
  "permissions": ["READ"]
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "inviteId": "invite_123",
    "email": "newuser@example.com",
    "role": "MEMBER",
    "status": "PENDING",
    "expiresAt": "2024-01-22T10:00:00Z"
  }
}
```

---

## 4. Organization Management

### 4.1 Get Organization

#### GET `/organization`

Get current organization details.

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "org_456",
    "name": "Acme Corporation",
    "slug": "acme-corp",
    "plan": "ENTERPRISE",
    "settings": {
      "apiKeyLimit": 50,
      "monthlyRequestLimit": 1000000,
      "webhookLimit": 20,
      "userLimit": 100
    },
    "billing": {
      "currentPeriodStart": "2024-01-01T00:00:00Z",
      "currentPeriodEnd": "2024-01-31T23:59:59Z",
      "status": "ACTIVE"
    },
    "createdAt": "2023-01-01T00:00:00Z"
  }
}
```

### 4.2 Update Organization

#### PUT `/organization`

Update organization settings.

**Request:**

```json
{
  "name": "Acme Corporation Updated",
  "settings": {
    "apiKeyLimit": 75
  }
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "org_456",
    "name": "Acme Corporation Updated",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

## 5. Webhook Management

### 5.1 Get Webhooks

#### GET `/webhooks`

Get list of configured webhooks.

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "webhook_789",
      "name": "Payment Notifications",
      "url": "https://api.example.com/webhooks/payments",
      "events": ["payment.completed", "payment.failed"],
      "status": "ACTIVE",
      "secret": "whsec_1234567890abcdef",
      "deliveryAttempts": {
        "total": 1250,
        "successful": 1248,
        "failed": 2
      },
      "lastDelivery": {
        "timestamp": "2024-01-15T09:45:00Z",
        "status": "SUCCESS",
        "responseCode": 200
      },
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### 5.2 Create Webhook

#### POST `/webhooks`

Create a new webhook.

**Request:**

```json
{
  "name": "Order Updates",
  "url": "https://api.example.com/webhooks/orders",
  "events": ["order.created", "order.updated", "order.cancelled"],
  "secret": "optional_webhook_secret"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "webhook_790",
    "name": "Order Updates",
    "url": "https://api.example.com/webhooks/orders",
    "events": ["order.created", "order.updated", "order.cancelled"],
    "status": "ACTIVE",
    "secret": "whsec_generated_secret_123",
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

### 5.3 Update Webhook

#### PUT `/webhooks/{webhookId}`

Update an existing webhook.

**Request:**

```json
{
  "name": "Updated Order Webhook",
  "url": "https://api.example.com/webhooks/orders-v2",
  "events": ["order.created", "order.updated"]
}
```

### 5.4 Delete Webhook

#### DELETE `/webhooks/{webhookId}`

Delete a webhook.

**Response:**

```json
{
  "success": true,
  "data": {
    "message": "Webhook deleted successfully"
  }
}
```

### 5.5 Test Webhook

#### POST `/webhooks/{webhookId}/test`

Send a test event to the webhook.

**Response:**

```json
{
  "success": true,
  "data": {
    "testEvent": {
      "id": "test_123",
      "type": "webhook.test",
      "timestamp": "2024-01-15T10:00:00Z"
    },
    "delivery": {
      "status": "SUCCESS",
      "responseCode": 200,
      "responseTime": 150
    }
  }
}
```

---

## 6. Analytics & Usage

### 6.1 Get Usage Analytics

#### GET `/analytics/usage`

Get API usage analytics.

**Query Parameters:**

- `period`: TIME_PERIOD (daily, weekly, monthly, yearly)
- `startDate`: ISO date string
- `endDate`: ISO date string
- `apiKeyId` (optional): Specific API key

**Response:**

```json
{
  "success": true,
  "data": {
    "period": "monthly",
    "totalRequests": 125000,
    "totalUsers": 1250,
    "totalRevenue": 2500.0,
    "metrics": [
      {
        "date": "2024-01-01",
        "requests": 4200,
        "users": 42,
        "revenue": 84.0
      }
    ],
    "topEndpoints": [
      {
        "endpoint": "/api/v1/users",
        "method": "GET",
        "count": 15000,
        "percentage": 12.0
      }
    ],
    "errorRates": {
      "total": 0.02,
      "byStatusCode": {
        "400": 0.01,
        "401": 0.005,
        "500": 0.005
      }
    }
  }
}
```

### 6.2 Get Real-time Metrics

#### GET `/analytics/realtime`

Get real-time system metrics.

**Response:**

```json
{
  "success": true,
  "data": {
    "activeConnections": 1250,
    "requestsPerMinute": 850,
    "averageResponseTime": 120,
    "errorRate": 0.01,
    "systemHealth": {
      "api": "HEALTHY",
      "database": "HEALTHY",
      "cache": "HEALTHY"
    },
    "timestamp": "2024-01-15T10:00:00Z"
  }
}
```

---

## 7. Workflow Management

### 7.1 Get Workflows

#### GET `/workflows`

Get list of automation workflows.

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "workflow_123",
      "name": "Payment Processing",
      "description": "Automated payment processing workflow",
      "status": "ACTIVE",
      "trigger": {
        "type": "EVENT",
        "event": "payment.received"
      },
      "actions": [
        {
          "type": "WEBHOOK",
          "config": {
            "url": "https://api.example.com/process-payment",
            "method": "POST"
          }
        }
      ],
      "stats": {
        "totalExecutions": 1500,
        "successfulExecutions": 1495,
        "failedExecutions": 5,
        "lastExecution": "2024-01-15T09:30:00Z"
      },
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### 7.2 Create Workflow

#### POST `/workflows`

Create a new automation workflow.

**Request:**

```json
{
  "name": "User Onboarding",
  "description": "Automated user onboarding process",
  "trigger": {
    "type": "EVENT",
    "event": "user.created"
  },
  "actions": [
    {
      "type": "EMAIL",
      "config": {
        "template": "welcome_email",
        "to": "{{user.email}}"
      }
    }
  ]
}
```

### 7.3 Execute Workflow

#### POST `/workflows/{workflowId}/execute`

Manually execute a workflow.

**Request:**

```json
{
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com"
    }
  }
}
```

---

## 8. Security Features

### 8.1 Security Events

#### GET `/security/events`

Get security events and audit logs.

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "event_123",
      "type": "LOGIN_ATTEMPT",
      "severity": "INFO",
      "user": {
        "id": "user_123",
        "email": "user@example.com"
      },
      "metadata": {
        "ip": "192.168.1.1",
        "userAgent": "Mozilla/5.0...",
        "success": true
      },
      "timestamp": "2024-01-15T10:00:00Z"
    }
  ]
}
```

### 8.2 Rate Limiting Status

#### GET `/security/rate-limits`

Get current rate limiting status.

**Response:**

```json
{
  "success": true,
  "data": {
    "limits": {
      "requestsPerMinute": 1000,
      "requestsPerHour": 10000,
      "requestsPerDay": 100000
    },
    "current": {
      "requestsThisMinute": 45,
      "requestsThisHour": 2500,
      "requestsToday": 15000
    },
    "resetTimes": {
      "minute": "2024-01-15T10:01:00Z",
      "hour": "2024-01-15T11:00:00Z",
      "day": "2024-01-16T00:00:00Z"
    }
  }
}
```

---

## 9. Common Data Types

### Environment Types

- `DEVELOPMENT`
- `STAGING`
- `PRODUCTION`
- `TESTING`

### Permission Types

- `READ` - Read access to resources
- `WRITE` - Write access to resources
- `ADMIN` - Full administrative access

### Status Types

- `ACTIVE` - Resource is active and functional
- `INACTIVE` - Resource is inactive
- `PENDING` - Resource is pending activation
- `REVOKED` - Resource access has been revoked
- `EXPIRED` - Resource has expired

### User Roles

- `ADMIN` - Full system access
- `MEMBER` - Standard user access
- `VIEWER` - Read-only access

---

## 10. Error Handling

### Standard Error Response

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The provided data is invalid",
    "details": {
      "field": "email",
      "reason": "Invalid email format"
    }
  },
  "metadata": {
    "timestamp": "2024-01-15T10:00:00Z",
    "requestId": "req_123456789"
  }
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized (Invalid/missing auth token)
- `403` - Forbidden (Insufficient permissions)
- `404` - Not Found
- `409` - Conflict (Resource already exists)
- `422` - Validation Error
- `429` - Rate Limited
- `500` - Internal Server Error

### Error Codes

- `VALIDATION_ERROR` - Request validation failed
- `AUTHENTICATION_FAILED` - Invalid credentials
- `AUTHORIZATION_FAILED` - Insufficient permissions
- `RESOURCE_NOT_FOUND` - Requested resource doesn't exist
- `RESOURCE_CONFLICT` - Resource already exists
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `INTERNAL_ERROR` - Server error

---

## Feature Requirements

### Core Features ✅

- [x] User authentication and authorization
- [x] API key management (CRUD operations)
- [x] Organization management
- [x] Webhook management
- [x] Usage analytics and monitoring
- [x] Security event logging
- [x] Rate limiting
- [x] Real-time metrics

### Advanced Features 🚀

- [ ] Workflow automation engine
- [ ] Advanced analytics with custom queries
- [ ] Multi-factor authentication
- [ ] SSO integration (SAML, OAuth)
- [ ] API versioning support
- [ ] Batch operations
- [ ] Export/import functionality
- [ ] Custom webhook retry policies

### Security Features 🔒

- [x] JWT token authentication
- [x] Rate limiting per API key
- [x] Audit logging
- [x] Permission-based access control
- [ ] IP whitelisting
- [ ] API key scoping
- [ ] Request signing validation
- [ ] Data encryption at rest

### Monitoring & Observability 📊

- [x] Request/response logging
- [x] Performance metrics
- [x] Error tracking
- [ ] Distributed tracing
- [ ] Custom alerting
- [ ] Health check endpoints
- [ ] Metrics export (Prometheus)

---

## Implementation Priority

### Phase 1 (Critical) 🎯

1. Authentication endpoints (`/auth/*`)
2. API key management (`/api-keys/*`)
3. Basic user management (`/users/*`)
4. Organization basics (`/organization`)

### Phase 2 (Important) 📈

1. Webhook management (`/webhooks/*`)
2. Usage analytics (`/analytics/*`)
3. Security features (`/security/*`)

### Phase 3 (Enhancement) ⭐

1. Workflow automation (`/workflows/*`)
2. Advanced analytics
3. Real-time features
4. Additional security features

---

## Testing Requirements

### Unit Tests

- All endpoint handlers
- Business logic functions
- Data validation
- Error handling

### Integration Tests

- Full API workflows
- Database operations
- External service integrations
- Authentication flows

### Performance Tests

- Load testing for high traffic
- Rate limiting validation
- Database query optimization
- Memory usage monitoring

---

## Documentation Requirements

### API Documentation

- OpenAPI/Swagger specification
- Interactive API explorer
- Code examples in multiple languages
- Response schema definitions

### Developer Resources

- Getting started guide
- Authentication tutorial
- Webhook setup guide
- Error handling best practices

---

_This specification serves as the contract between frontend and backend teams. All endpoints must be implemented according to these specifications for proper integration._

**Last Updated:** August 3, 2025  
**Version:** 2.0  
**Contact:** <development-team@skira.com>
