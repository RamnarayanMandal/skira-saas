# Security Implementation - Postman Collection Aligned

## Overview

This document outlines the comprehensive security measures implemented in the Skira Frontend application, specifically aligned with the endpoints defined in the `skira-frontend-api-collection.json` Postman collection.

## 🔐 Authentication Security

### OTP Authentication

- **Rate Limiting**: 5 requests per 15 minutes for OTP generation, 10 requests per 15 minutes for OTP verification
- **Input Validation**: Phone number format validation for Indian mobile numbers
- **OTP Format**: 6-digit numeric codes only
- **Expiry**: 15-minute expiration window
- **Sanitization**: All inputs are sanitized to prevent XSS and injection attacks

### OAuth Authentication

- **Rate Limiting**: 20 requests per minute for OAuth authorization
- **State Parameter**: CSRF protection using random state parameters
- **Provider Validation**: Only allowed OAuth providers (Google, GitHub, Microsoft, Apple, Facebook, LinkedIn, Twitter)
- **Scope Validation**: Restricted to essential scopes (email, profile)
- **Redirect URI Validation**: Strict validation of callback URLs

### Token Management

- **JWT Tokens**: Secure token-based authentication
- **Refresh Tokens**: Automatic token refresh mechanism
- **Token Storage**: Secure storage in memory and encrypted localStorage
- **Token Expiry**: Configurable token expiration times

## 🛡️ API Security

### Rate Limiting Configuration

```typescript
rateLimiting: {
  default: { requests: 100, window: 60 * 1000 }, // 1 minute
  auth: { requests: 10, window: 60 * 1000 }, // 1 minute
  otp: {
    generate: { requests: 5, window: 15 * 60 * 1000 }, // 15 minutes
    verify: { requests: 10, window: 15 * 60 * 1000 }, // 15 minutes
  },
  oauth: { requests: 20, window: 60 * 1000 }, // 1 minute
  api: { requests: 1000, window: 60 * 1000 }, // 1 minute
  apiKeys: { requests: 10000, window: 60 * 1000 }, // 1 minute
}
```

### API Key Management

- **Rate Limiting**: 10,000 requests per minute per API key
- **Permission-Based Access**: Granular permission system
- **Expiration**: Configurable expiration dates
- **Revocation**: Immediate API key revocation capability
- **Usage Tracking**: Comprehensive usage analytics

## 🔒 Input Validation & Sanitization

### Validation Patterns

```typescript
patterns: {
  email: /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,
  phone: /^(\+91[\s-]?)?[6-9]\d{9}$/, // Indian mobile number format
  alphanumeric: /^[a-zA-Z0-9]+$/,
  text: /^[a-zA-Z0-9\s\-_.]+$/,
  url: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
}
```

### Sanitization Features

- **HTML Tag Removal**: Strips potential HTML tags
- **Null Byte Removal**: Removes null bytes
- **Length Limiting**: Maximum input length enforcement
- **Encoding Validation**: Validates character encoding
- **Whitespace Normalization**: Normalizes whitespace

## 🚨 Content Security Policy (CSP)

### CSP Directives

```typescript
csp: {
  directives: {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'strict-dynamic'", "'unsafe-inline'", "'unsafe-eval'"],
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    'img-src': ["'self'", 'data:', 'https:', 'blob:'],
    'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
    'connect-src': [
      "'self'",
      'http://localhost:3000', // Local development backend
      'https://api.skira.com',
      'https://devapi.skaira.tech',
      'wss://api.skira.com',
      'wss://devapi.skaira.tech',
      'ws://localhost:3000', // Local WebSocket
    ],
    'frame-ancestors': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"],
    'media-src': ["'self'"],
    'worker-src': ["'self'"],
    'child-src': ["'self'"],
    'frame-src': ["'none'"],
    'manifest-src': ["'self'"],
    'upgrade-insecure-requests': [],
  }
}
```

## 🔐 Security Headers

### Required Headers

```typescript
headers: {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
}
```

## 📊 Audit Logging

### Security Events Tracked

```typescript
audit: {
  events: [
    'user_login',
    'user_logout',
    'password_change',
    'profile_update',
    'api_key_create',
    'api_key_delete',
    'permission_change',
    'security_event',
    'data_export',
    'admin_action',
    'csp_violation',
    'cert_pinning_violation',
  ],
  retentionDays: 90,
}
```

### Audit Log Endpoints

- **POST** `/api/audit/log` - Log security events
- **POST** `/api/security/error-report` - Report security errors

## 🔑 API Key Security

### API Key Features

- **Rate Limiting**: 10,000 requests per minute
- **IP Whitelisting**: Configurable IP restrictions
- **Permission Scopes**: Granular permission system
- **Automatic Rotation**: Configurable key rotation
- **Usage Analytics**: Comprehensive usage tracking
- **Quota Management**: Request quota enforcement

### API Key Endpoints (Postman Collection Aligned)

- **POST** `/api-keys` - Create API key
- **GET** `/api-keys` - List API keys
- **GET** `/api-keys/:id` - Get API key details
- **PATCH** `/api-keys/:id` - Update API key
- **POST** `/api-keys/:id/regenerate` - Regenerate API key
- **POST** `/api-keys/:id/revoke` - Revoke API key
- **GET** `/api-keys/:id/usage` - Get API key usage

## 🔐 Session Management

### Session Configuration

```typescript
session: {
  timeout: 8 * 60 * 60 * 1000, // 8 hours
  warningTime: 5 * 60 * 1000, // 5 minutes
  maxInactivity: 30 * 60 * 1000, // 30 minutes
  checkInterval: 60 * 1000, // Check every minute
}
```

### Session Security Features

- **Automatic Timeout**: Session expiration after inactivity
- **Warning Notifications**: User warnings before session expiry
- **Secure Storage**: Encrypted session storage
- **Cross-Tab Synchronization**: Session state across browser tabs

## 🛡️ Password Security

### Password Requirements

```typescript
passwordRequirements: {
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  minLength: 12,
  maxLength: 128,
  preventCommonPasswords: true,
  preventSequentialChars: true,
  preventRepeatedChars: true,
}
```

### Authentication Security

- **Max Login Attempts**: 5 attempts before lockout
- **Lockout Duration**: 15 minutes lockout period
- **Account Recovery**: Secure account recovery process
- **Multi-Factor Authentication**: Support for MFA (configurable)

## 🔒 Certificate Pinning

### Certificate Pinning Configuration

```typescript
certificatePinning: {
  enabled: true,
  pins: {
    'api.skira.com': [
      'sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
      'sha256/BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=',
    ],
    'devapi.skaira.tech': [
      'sha256/CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC=',
      'sha256/DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD=',
    ],
  },
  maxAge: 5184000, // 60 days
  includeSubdomains: true,
  reportUri: '/security/cert-pinning-report',
}
```

## 🚨 Error Handling & Reporting

### Security Error Reporting

- **CSP Violations**: Automatic reporting to `/security/csp-report`
- **Certificate Pinning**: Violation reporting to `/security/cert-pinning-report`
- **Error Boundaries**: React error boundaries for security monitoring
- **Sensitive Data Protection**: Automatic masking of sensitive information

### Error Security Features

- **No Information Disclosure**: Generic error messages in production
- **Logging**: Comprehensive error logging for security analysis
- **Alerting**: Real-time security alert system
- **Incident Response**: Automated incident response procedures

## 🔍 Security Monitoring

### Real-time Monitoring

- **Request Tracking**: All API requests logged and monitored
- **Rate Limit Monitoring**: Real-time rate limit violation detection
- **Suspicious Activity**: Automated detection of suspicious patterns
- **Performance Monitoring**: Security impact on performance tracking

### Security Analytics

- **Threat Detection**: Machine learning-based threat detection
- **Behavioral Analysis**: User behavior pattern analysis
- **Geographic Monitoring**: Geographic-based threat detection
- **IP Reputation**: IP reputation checking and blocking

## 🛡️ Development Security

### Development Environment

- **Local Backend Proxy**: Secure proxy configuration for local development
- **Environment Variables**: Secure environment variable management
- **Source Code Protection**: Obfuscated builds in production
- **Debug Information**: Removed debug information in production

### Build Security

```typescript
build: {
  sourcemap: false, // Disable source maps in production
  minify: 'terser',
  terserOptions: {
    compress: {
      drop_console: process.env.NODE_ENV === 'production',
      drop_debugger: process.env.NODE_ENV === 'production',
    },
    mangle: {
      toplevel: process.env.NODE_ENV === 'production',
    },
  }
}
```

## 📋 Security Checklist

### Pre-Deployment Checklist

- [ ] All security headers configured
- [ ] CSP directives properly set
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] Audit logging configured
- [ ] Certificate pinning enabled
- [ ] Error handling secured
- [ ] API key management implemented
- [ ] Session management configured
- [ ] Password requirements enforced

### Runtime Security Checklist

- [ ] Monitor security events
- [ ] Track rate limit violations
- [ ] Review audit logs
- [ ] Monitor CSP violations
- [ ] Check certificate pinning status
- [ ] Validate API key usage
- [ ] Monitor suspicious activities
- [ ] Review error reports

## 🔗 Integration with Postman Collection

### Aligned Endpoints

All security measures are implemented to align with the following Postman collection endpoints:

1. **Authentication Endpoints**
   - `POST /auth/otp/generate` - Rate limited OTP generation
   - `POST /auth/otp/verify` - Rate limited OTP verification
   - `GET /auth/oauth/providers` - OAuth provider listing
   - `POST /auth/oauth/authorize` - OAuth authorization
   - `POST /auth/oauth/signup` - OAuth signup
   - `POST /auth/oauth/signin` - OAuth signin

2. **API Key Endpoints**
   - `POST /api-keys` - Create API key with security
   - `GET /api-keys` - List API keys
   - `POST /api-keys/:id/revoke` - Revoke API key

3. **Security Endpoints**
   - `POST /api/audit/log` - Security event logging
   - `POST /api/security/error-report` - Error reporting

### Security Headers in Requests

All API requests automatically include security headers:

- `X-CSRF-Token` - CSRF protection
- `X-Requested-With` - AJAX request identification
- `X-Content-Type-Options` - MIME type sniffing protection

## 🚀 Security Best Practices

### Frontend Security

1. **Input Validation**: Client-side validation with server-side verification
2. **Output Encoding**: Proper encoding of all user-generated content
3. **Session Management**: Secure session handling and storage
4. **Error Handling**: Secure error handling without information disclosure
5. **Resource Loading**: Secure loading of external resources

### API Security

1. **Rate Limiting**: Comprehensive rate limiting for all endpoints
2. **Authentication**: Multi-factor authentication support
3. **Authorization**: Role-based access control
4. **Data Protection**: Encryption of sensitive data
5. **Audit Logging**: Comprehensive security event logging

### Infrastructure Security

1. **HTTPS Enforcement**: Mandatory HTTPS in production
2. **Security Headers**: Comprehensive security header implementation
3. **CSP Implementation**: Strict Content Security Policy
4. **Certificate Pinning**: Certificate pinning for critical domains
5. **Monitoring**: Real-time security monitoring and alerting

## 📞 Security Contact

For security issues or questions:

- **Security Email**: security@skira.com
- **Bug Bounty**: https://skira.com/security
- **Security Documentation**: https://docs.skira.com/security

---

_This document is maintained by the Skira Security Team and updated regularly to reflect current security measures and best practices._
