# Skira Backend API - Quick Reference

## 🎯 **API Endpoints Summary**

### Authentication & Security

```
POST   /auth/login           - User login
POST   /auth/logout          - User logout
GET    /auth/me              - Get current user
GET    /security/events      - Security audit logs
GET    /security/rate-limits - Rate limiting status
```

### API Key Management

```
GET    /api-keys             - List API keys
POST   /api-keys             - Create new API key
DELETE /api-keys/{id}        - Revoke API key
POST   /api-keys/{id}/regenerate - Regenerate API key
```

### User & Organization

```
GET    /users                - List organization users
POST   /users/invite         - Invite new user
GET    /organization         - Get organization details
PUT    /organization         - Update organization
```

### Webhooks

```
GET    /webhooks             - List webhooks
POST   /webhooks             - Create webhook
PUT    /webhooks/{id}        - Update webhook
DELETE /webhooks/{id}        - Delete webhook
POST   /webhooks/{id}/test   - Test webhook
```

### Analytics & Monitoring

```
GET    /analytics/usage      - Usage analytics
GET    /analytics/realtime   - Real-time metrics
```

### Workflow Automation

```
GET    /workflows            - List workflows
POST   /workflows            - Create workflow
POST   /workflows/{id}/execute - Execute workflow
```

---

## 🔑 **Key Features Required**

### ✅ Core Features (Phase 1 - Critical)

- **User Authentication** - JWT-based login/logout
- **API Key Management** - Full CRUD operations
- **Organization Management** - Basic organization handling
- **User Management** - User invitation and management
- **Rate Limiting** - Per-API key rate limiting
- **Security Logging** - Audit trail for all actions

### 📈 Phase 2 (Important)

- **Webhook System** - Event-driven webhooks with retry logic
- **Usage Analytics** - Comprehensive API usage tracking
- **Real-time Metrics** - Live system monitoring
- **Advanced Security** - Enhanced security features

### ⭐ Phase 3 (Enhancement)

- **Workflow Automation** - Custom automation engine
- **Advanced Analytics** - Custom queries and reporting
- **Multi-factor Auth** - Enhanced authentication
- **SSO Integration** - Enterprise authentication

---

## 🏗️ **Data Models**

### User

```typescript
{
  id: string
  email: string
  name: string
  role: "ADMIN" | "MEMBER" | "VIEWER"
  organizationId: string
  permissions: string[]
  lastLogin: string
  createdAt: string
}
```

### API Key

```typescript
{
  id: string
  name: string
  keyPreview: string
  environment: "DEVELOPMENT" | "STAGING" | "PRODUCTION" | "TESTING"
  permissions: string[]
  status: "ACTIVE" | "REVOKED" | "EXPIRED"
  usage: {
    totalRequests: number
    lastUsed: string
    monthlyLimit: number
    currentMonthUsage: number
  }
  createdAt: string
  expiresAt: string
}
```

### Webhook

```typescript
{
  id: string
  name: string
  url: string
  events: string[]
  status: "ACTIVE" | "INACTIVE"
  secret: string
  deliveryAttempts: {
    total: number
    successful: number
    failed: number
  }
  lastDelivery: {
    timestamp: string
    status: string
    responseCode: number
  }
  createdAt: string
}
```

---

## 🔒 **Security Requirements**

### Authentication

- JWT tokens with expiration
- Secure password hashing (bcrypt)
- Session management

### Authorization

- Role-based access control (RBAC)
- Permission-based feature access
- API key scoping

### Data Protection

- Input validation and sanitization
- SQL injection prevention
- XSS protection
- Rate limiting per endpoint

---

## 📊 **Response Standards**

### Success Response

```json
{
  "success": true,
  "data": {
    /* actual data */
  },
  "metadata": {
    "timestamp": "2024-01-15T10:00:00Z",
    "requestId": "uuid",
    "version": "v1.0.0"
  }
}
```

### Error Response

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {
      /* additional context */
    }
  },
  "metadata": {
    "timestamp": "2024-01-15T10:00:00Z",
    "requestId": "uuid"
  }
}
```

---

## 🚀 **Development Priorities**

### Week 1-2: Core Foundation

1. Authentication system
2. Basic API key CRUD
3. User management
4. Database schema

### Week 3-4: Core Features

1. Organization management
2. Permission system
3. Rate limiting
4. Security logging

### Week 5-6: Advanced Features

1. Webhook system
2. Analytics foundation
3. Usage tracking
4. Error handling

### Week 7-8: Polish & Testing

1. Comprehensive testing
2. Performance optimization
3. Documentation
4. Deployment preparation

---

## 📝 **Implementation Notes**

### Database Requirements

- PostgreSQL recommended
- Redis for caching and rate limiting
- Database migrations system
- Connection pooling

### Infrastructure

- Docker containerization
- Environment-based configuration
- Logging and monitoring
- Health check endpoints

### Testing Strategy

- Unit tests for all business logic
- Integration tests for API endpoints
- Load testing for performance
- Security testing for vulnerabilities

---

**📋 For detailed specifications, see: [BACKEND_API_SPECIFICATION.md](./BACKEND_API_SPECIFICATION.md)**

---

_This quick reference provides the essential information needed to start backend development. Refer to the detailed specification for complete request/response schemas and implementation details._
