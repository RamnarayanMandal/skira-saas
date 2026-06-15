# 📚 Skira Enterprise Backend API Documentation

## 🌟 Overview

The **Skira Enterprise Backend API** is a comprehensive, enterprise-grade authentication and notification system with advanced security features. Built for high-performance applications requiring robust security, multi-channel communication, and real-time monitoring.

## 🚀 Quick Start

### API Base URL
- **Development**: `http://localhost:3000/api/v1`
- **Production**: `https://api.skira.com/v1`
- **Staging**: `https://staging-api.skira.com/v1`

### Interactive Documentation
- **Swagger UI**: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- **API Explorer**: Full interactive testing interface with authentication

## 🔐 Authentication

### JWT Token-Based Authentication

All protected endpoints require a valid JWT access token in the `Authorization` header:

```http
Authorization: Bearer <your-access-token>
```

### Authentication Flow

1. **Generate OTP**: `POST /auth/otp/generate`
   ```json
   {
     "mobileNumber": "+1234567890",
     "fullName": "John Doe"
   }
   ```

2. **Verify OTP**: `POST /auth/otp/verify`
   ```json
   {
     "mobileNumber": "+1234567890",
     "otp": "123456"
   }
   ```

3. **Use Tokens**: Include access token in subsequent requests

### Token Details
- **Access Token**: 15 minutes expiry, used for API requests
- **Refresh Token**: 7 days expiry, used to get new access tokens
- **Token Security**: Cryptographically secure with JTI (JSON Token Identifier)

## 📊 API Endpoints Overview

### 🔑 Authentication (`/auth`)
- `POST /otp/generate` - Generate OTP for mobile verification
- `POST /otp/verify` - Verify OTP and receive tokens
- `GET /health` - Authentication service health check
- `GET /stats` - Authentication statistics (protected)

### 👤 Users (`/users`)
- `GET /me` - Get current user profile
- `PUT /me` - Update user profile
- `GET /health` - User service health check
- `GET /stats` - User account statistics

### 📨 Notifications (`/notifications`)
- `POST /send` - Send notification
- `GET /history` - Get notification history
- `GET /{id}/status` - Get delivery status
- `GET /analytics` - Notification analytics
- `GET /preferences` - User notification preferences
- `PUT /preferences` - Update preferences
- `GET /health` - Notification service health

### 📝 Templates (`/notifications/templates`)
- `POST /` - Create notification template
- `GET /` - Get templates with filtering
- Template types: SMS, EMAIL, PUSH, IN_APP
- Categories: AUTHENTICATION, MARKETING, TRANSACTIONAL, SYSTEM

### 🛡️ Security (`/security`) - Admin Only
- `GET /events` - Security events and incidents
- `GET /analytics` - Security analytics
- `GET /blocked-ips` - Blocked IP addresses
- `POST /block-ip` - Block IP address
- `POST /unblock-ip` - Unblock IP address
- `GET /health` - Security service health

## 🔒 Security Features

### Enterprise-Grade Security
- **🔐 JWT with Token Blacklisting**: Secure token management with revocation
- **🛡️ Multi-layer Rate Limiting**: 5-100 requests/window based on endpoint
- **🚨 Real-time Threat Detection**: Automatic IP blocking and attack prevention
- **📊 Security Monitoring**: Comprehensive audit logs and analytics
- **🔒 Input Validation**: XSS/SQL injection prevention
- **🌐 CORS & CSP**: Secure cross-origin and content policies

### Rate Limits
| Endpoint Type | Limit | Window |
|---------------|-------|--------|
| OTP Generation | 5 requests | 15 minutes |
| OTP Verification | 10 requests | 15 minutes |
| Authentication | 20 requests | 15 minutes |
| General API | 100 requests | 15 minutes |

### Security Headers
- **Helmet.js**: Comprehensive security headers
- **Content Security Policy**: XSS protection
- **Request Fingerprinting**: DDoS protection
- **IP Filtering**: Geographic and behavioral blocking

## 📨 Notification System

### Multi-Channel Support
- **📱 SMS**: Mobile text messaging with delivery confirmation
- **📧 Email**: HTML/text emails with template support
- **🔔 Push**: Mobile/web push notifications
- **📱 In-App**: Real-time in-application notifications

### Template System
- **Dynamic Variables**: `{{VARIABLE}}` syntax for personalization
- **Category Management**: Organized by purpose (AUTH, MARKETING, etc.)
- **Active/Inactive**: Template lifecycle management
- **Team-based**: Multi-tenant template organization

### Delivery Features
- **Priority Levels**: LOW, NORMAL, HIGH, URGENT
- **Scheduled Delivery**: Future-dated notifications
- **Delivery Tracking**: Real-time status monitoring
- **Analytics**: Comprehensive delivery metrics

## 📊 Response Format

All API responses follow a consistent structure:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data varies by endpoint
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "fieldName",
      "message": "Specific error message"
    }
  ],
  "code": "ERROR_CODE",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## 📈 Analytics & Monitoring

### Real-time Metrics
- **Authentication Success/Failure Rates**
- **Notification Delivery Analytics**
- **Security Event Monitoring**
- **Performance Metrics**

### Security Analytics
- **Threat Detection**: Automatic pattern recognition
- **IP Reputation**: Geographic and behavioral analysis
- **Attack Prevention**: Real-time blocking and mitigation
- **Audit Trails**: Comprehensive security logging

## 🚨 Error Codes

### Authentication Errors
- `INVALID_OTP` - OTP verification failed
- `OTP_EXPIRED` - OTP has expired
- `UNAUTHORIZED` - Invalid or missing token
- `TOKEN_BLACKLISTED` - Token has been revoked

### Rate Limiting Errors
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `IP_BLOCKED` - IP address is blocked

### Validation Errors
- `VALIDATION_ERROR` - Request validation failed
- `INVALID_MOBILE_NUMBER` - Mobile number format invalid

### System Errors
- `INTERNAL_ERROR` - Server error
- `SERVICE_UNAVAILABLE` - Service temporarily unavailable

## 🔧 Testing & Development

### Postman Collection
Import our comprehensive Postman collection for easy API testing:
```bash
# Download collection (when available)
curl -o skira-api.postman_collection.json \
  https://api.skira.com/postman/collection
```

### Example Requests

#### Generate OTP
```bash
curl -X POST http://localhost:3000/api/v1/auth/otp/generate \
  -H "Content-Type: application/json" \
  -d '{
    "mobileNumber": "+1234567890",
    "fullName": "John Doe"
  }'
```

#### Send Notification
```bash
curl -X POST http://localhost:3000/api/v1/notifications/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "templateId": "welcome-sms",
    "type": "SMS",
    "recipients": [{"phone": "+1234567890"}],
    "variables": {"USERNAME": "John"},
    "priority": "HIGH"
  }'
```

## 🚀 Production Deployment

### Environment Variables
```bash
# Database
DATABASE_URL="postgresql://..."

# JWT Configuration
JWT_SECRET="your-secret-key"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# SMS Configuration
SMS_PROVIDER="twilio"
TWILIO_ACCOUNT_SID="your-sid"
TWILIO_AUTH_TOKEN="your-token"

# Email Configuration
EMAIL_PROVIDER="sendgrid"
SENDGRID_API_KEY="your-key"

# Security
TRUST_PROXY=true
CORS_ORIGIN="https://yourdomain.com"
RATE_LIMIT_WINDOW_MS=900000
```

### Health Checks
- **API Health**: `GET /health`
- **Service Health**: `GET /api/v1/{service}/health`
- **System Status**: Monitor all services simultaneously

## 🤝 Support & Contributions

### API Support
- **Documentation**: [Swagger UI](http://localhost:3000/api-docs)
- **Issues**: Report bugs and feature requests
- **Email**: api-support@skira.com

### Security Reporting
For security vulnerabilities, please email: security@skira.com

## 📄 License

MIT License - See LICENSE file for details

---

**🚀 Built with Enterprise Security in Mind**

The Skira Enterprise Backend API provides production-ready authentication and notification services with enterprise-grade security features, comprehensive monitoring, and scalable architecture designed for high-availability applications.
