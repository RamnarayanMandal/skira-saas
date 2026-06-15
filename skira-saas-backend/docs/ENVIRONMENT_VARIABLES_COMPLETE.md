# Environment Variables Documentation

## Overview

This document provides a comprehensive guide to all environment variables used in the Skira Enterprise Backend application. The application uses environment variables for configuration management, ensuring security, flexibility, and environment-specific settings.

## Quick Start

1. Copy the example file:
   ```bash
   cp env.example .env
   ```

2. Update the values in `.env` according to your environment
3. Restart the application

## Environment Variables by Category

### 1. Basic Application Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | No | `development` | Application environment (development, staging, production, test) |
| `PORT` | No | `8080` | Port on which the application runs |
| `CORS_ORIGIN` | No | `https://devapiaas.skaira.tech` | Allowed CORS origins |
| `APP_URL` | No | `http://localhost:3000` | Application base URL |

### 2. Database Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | **Yes** | - | PostgreSQL connection string |
| `TEST_DATABASE_URL` | No | - | Test database connection string |

**Example DATABASE_URL:**
```
postgresql://username:password@localhost:5432/skira_db
```

### 3. JWT Authentication & Security

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `JWT_SECRET` | **Yes** | - | Secret key for JWT token signing |
| `JWT_EXPIRES_IN` | No | `15m` | Access token expiry time |
| `JWT_REFRESH_SECRET` | **Yes** | - | Secret key for refresh tokens |
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | Refresh token expiry time |
| `JWT_ALGORITHM` | No | `HS256` | JWT signing algorithm |
| `SESSION_SECRET` | No | - | Session encryption secret |
| `BCRYPT_ROUNDS` | No | `12` | Password hashing rounds |

### 4. Google OAuth Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GOOGLE_CLIENT_ID` | **Yes** | - | Google OAuth client ID |

### 5. SMS Service Configuration (MSG91)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MSG91_AUTH_KEY` | **Yes** | - | MSG91 authentication key |
| `MSG91_TEMPLATE_ID` | **Yes** | - | MSG91 template ID for OTP |
| `MSG91_SENDER_ID` | No | `MSGIND` | MSG91 sender ID |
| `MSG91_BASE_URL` | No | `https://api.msg91.com/api/v5` | MSG91 API base URL |

### 6. Email Service Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SMTP_HOST` | No | `email-smtp.ap-south-1.amazonaws.com` | SMTP server host |
| `SMTP_PORT` | No | `587` | SMTP server port |
| `SMTP_SECURE` | No | `false` | Use SSL/TLS for SMTP |
| `SMTP_USER` | **Yes** | - | SMTP username |
| `SMTP_PASS` | **Yes** | - | SMTP password |
| `EMAIL_FROM_NAME` | No | `Skira Enterprise` | Email sender name |
| `EMAIL_FROM_ADDRESS` | No | `noreply@skira.tech` | Email sender address |

#### AWS SES Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `AWS_SES_REGION` | No | `ap-south-1` | AWS SES region |
| `AWS_SES_CONFIGURATION_SET` | No | - | SES configuration set |
| `AWS_SES_SOURCE_ARN` | No | - | SES source ARN |

#### Email Rate Limiting

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `EMAIL_RATE_LIMIT_PER_SECOND` | No | `14` | Emails per second limit |
| `EMAIL_MAX_CONNECTIONS` | No | `5` | Maximum SMTP connections |
| `EMAIL_MAX_MESSAGES` | No | `100` | Maximum messages per connection |

### 7. OTP Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OTP_EXPIRY_MINUTES` | No | `5` | OTP validity in minutes |
| `OTP_LENGTH` | No | `6` | OTP code length |
| `OTP_MAX_ATTEMPTS` | No | `3` | Maximum OTP attempts |
| `OTP_LOCKOUT_DURATION` | No | `30` | Lockout duration in minutes |

### 8. Rate Limiting & Security

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | Rate limit window (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | No | `100` | Max requests per window |
| `RATE_LIMIT_OTP_MAX` | No | `5` | Max OTP requests per window |
| `CONTENT_SECURITY_POLICY` | No | - | CSP header value |
| `ENABLE_HTTPS_ONLY` | No | `true` | Force HTTPS connections |
| `TRUST_PROXY` | No | `false` | Trust proxy headers |
| `BLACKLISTED_IPS` | No | - | Comma-separated blocked IPs |

### 9. API Security

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `API_KEY_HEADER` | No | `X-API-Key` | API key header name |
| `INTERNAL_API_KEY` | No | - | Internal API key |

### 10. Payment Provider Configuration (Razorpay)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `RAZORPAY_KEY_ID` | No | - | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | No | - | Razorpay secret key |
| `RAZORPAY_WEBHOOK_SECRET` | No | - | Razorpay webhook secret |

### 11. AI Service Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `AI_SERVICE_URL` | No | `http://localhost:8001` | AI service endpoint |
| `AI_SERVICE_API_KEY` | No | - | AI service API key |

### 12. Push Notification Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `FCM_SERVER_KEY` | No | - | Firebase Cloud Messaging server key |

### 13. Logging & Monitoring

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `LOG_LEVEL` | No | `info` | Logging level |
| `SLOW_REQUEST_THRESHOLD` | No | `1000` | Slow request threshold (ms) |
| `HOSTNAME` | No | `localhost` | Application hostname |
| `npm_package_version` | No | `1.0.0` | Application version |

### 14. Module-Specific Configuration

#### Auth Module
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ACCESS_TOKEN_EXPIRY` | No | `15m` | Access token expiry |
| `REFRESH_TOKEN_EXPIRY` | No | `7d` | Refresh token expiry |
| `OTP_EXPIRY` | No | `5m` | OTP expiry time |
| `MAX_OTP_ATTEMPTS` | No | `3` | Maximum OTP attempts |

#### Notification Module
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `EMAIL_ENABLED` | No | `true` | Enable email notifications |
| `SMS_ENABLED` | No | `true` | Enable SMS notifications |
| `PUSH_ENABLED` | No | `true` | Enable push notifications |
| `EMAIL_PROVIDER` | No | `sendgrid` | Email provider |
| `SMS_PROVIDER` | No | `twilio` | SMS provider |
| `PUSH_PROVIDER` | No | `firebase` | Push notification provider |

#### Security Module
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `RATE_LIMIT_ENABLED` | No | `true` | Enable rate limiting |
| `IP_FILTERING_ENABLED` | No | `true` | Enable IP filtering |
| `SECURITY_AUDIT_ENABLED` | No | `true` | Enable security auditing |
| `TRUSTED_PROXIES` | No | - | Comma-separated trusted proxy IPs |

#### User Module
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `REGISTRATION_ENABLED` | No | `true` | Enable user registration |
| `PROFILE_UPDATE_ENABLED` | No | `true` | Enable profile updates |
| `DEFAULT_USER_ROLE` | No | `USER` | Default user role |

#### Organization Module
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MULTI_TENANT_ENABLED` | No | `true` | Enable multi-tenancy |
| `ORG_CREATION_ENABLED` | No | `true` | Enable organization creation |
| `MAX_ORG_MEMBERS` | No | `1000` | Maximum members per organization |
| `DEFAULT_ORG_PLAN` | No | `free` | Default organization plan |

#### API Keys Module
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `API_KEY_ENVIRONMENTS_ENABLED` | No | `true` | Enable API key environments |
| `MAX_API_KEYS_PER_USER` | No | `10` | Maximum API keys per user |
| `API_KEY_EXPIRY_ENABLED` | No | `true` | Enable API key expiry |
| `API_KEY_USAGE_TRACKING_ENABLED` | No | `true` | Enable API usage tracking |

### 15. Development & Testing

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `AUTH_ENABLED` | No | `true` | Enable authentication module |
| `NOTIFICATION_ENABLED` | No | `true` | Enable notification module |
| `SECURITY_ENABLED` | No | `true` | Enable security module |
| `USER_ENABLED` | No | `true` | Enable user module |
| `API_KEY` | No | - | Test API key |

### 16. Deployment & Infrastructure

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DOCKER_IMAGE_NAME` | No | `skira-backend` | Docker image name |
| `DOCKER_IMAGE_TAG` | No | `latest` | Docker image tag |
| `AWS_REGION` | No | `ap-south-1` | AWS region |
| `AWS_ACCESS_KEY_ID` | No | - | AWS access key ID |
| `AWS_SECRET_ACCESS_KEY` | No | - | AWS secret access key |

### 17. Monitoring & Analytics

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ENABLE_METRICS` | No | `true` | Enable metrics collection |
| `ENABLE_HEALTH_CHECKS` | No | `true` | Enable health check endpoints |
| `ENABLE_DEBUG_ENDPOINTS` | No | `false` | Enable debug endpoints |

### 18. Enterprise Features

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ENTERPRISE_MODE_ENABLED` | No | `true` | Enable enterprise features |
| `AUDIT_LOGGING_ENABLED` | No | `true` | Enable audit logging |
| `COMPLIANCE_MODE_ENABLED` | No | `false` | Enable compliance mode |

## Environment-Specific Configurations

### Development Environment
```bash
NODE_ENV=development
LOG_LEVEL=debug
ENABLE_DEBUG_ENDPOINTS=true
RATE_LIMIT_ENABLED=false
```

### Staging Environment
```bash
NODE_ENV=staging
LOG_LEVEL=info
ENABLE_DEBUG_ENDPOINTS=true
RATE_LIMIT_ENABLED=false
```

### Production Environment
```bash
NODE_ENV=production
LOG_LEVEL=warn
ENABLE_DEBUG_ENDPOINTS=false
RATE_LIMIT_ENABLED=true
ENABLE_HTTPS_ONLY=true
```

### Test Environment
```bash
NODE_ENV=test
LOG_LEVEL=error
ENABLE_DEBUG_ENDPOINTS=false
RATE_LIMIT_ENABLED=false
```

## Security Best Practices

1. **Never commit `.env` files to version control**
2. **Use strong, unique secrets for each environment**
3. **Rotate secrets regularly**
4. **Use environment-specific configurations**
5. **Consider using a secrets management service for production**
6. **Validate all environment variables at startup**

## Troubleshooting

### Common Issues

1. **Missing Required Variables**: Check the console for specific error messages
2. **Database Connection Issues**: Verify `DATABASE_URL` format and credentials
3. **JWT Errors**: Ensure `JWT_SECRET` and `JWT_REFRESH_SECRET` are set
4. **Email/SMS Issues**: Verify provider credentials and configuration

### Validation

The application validates required environment variables at startup. If any required variable is missing, the application will exit with a clear error message.

## Environment Variable Validation

The application uses a helper function to validate environment variables:

```typescript
const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};
```

This ensures that:
- Required variables are present
- The application fails fast if configuration is incomplete
- Clear error messages guide developers to fix issues

## Related Documentation

- [API Documentation](./api/API_DOCUMENTATION.md)
- [Deployment Guide](./deployment/README.md)
- [Security Documentation](./security/AUTHENTICATION_ANALYSIS.md)
- [Database Schema](./DATABASE_SCHEMA_DOCUMENTATION.md)
