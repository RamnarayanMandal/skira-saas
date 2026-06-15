# 🛡️ Security Improvement Action Plan

## 📋 Overview

This document outlines a comprehensive plan to address security vulnerabilities and improve the overall security posture of the Skira Backend application based on the security audit findings.

## 🚨 Critical Issues - Immediate Action Required

### 1. Fix Object Injection Vulnerabilities

**Files Affected:**
- `src/services/payment/providers/razorpay.provider.ts` (Lines 634, 650, 663, 682)
- `src/utils/crypto.ts` (Line 130)

**Action Steps:**
```typescript
// BEFORE (Vulnerable):
const result = obj[userInput];

// AFTER (Secure):
const allowedKeys = ['key1', 'key2', 'key3'];
if (!allowedKeys.includes(userInput)) {
  throw new Error('Invalid key');
}
const result = obj[userInput];
```

**Implementation:**
1. Create a whitelist of allowed object keys
2. Validate user input against the whitelist
3. Implement proper error handling
4. Add logging for security events

### 2. Fix Non-literal RegExp Constructor Issues

**Files Affected:**
- `src/services/sms.service.ts` (Line 72)
- `src/services/sms-template.service.ts` (Line 243, 326)

**Action Steps:**
```typescript
// BEFORE (Vulnerable):
const pattern = new RegExp(userInput);

// AFTER (Secure):
const sanitizedInput = userInput.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pattern = new RegExp(sanitizedInput);
```

**Implementation:**
1. Sanitize all user inputs before RegExp construction
2. Use predefined patterns where possible
3. Implement input validation
4. Add security logging

### 3. Fix Code Quality Issues

**Current Status:** 3,231 linting errors/warnings

**Action Steps:**
```bash
# Step 1: Fix auto-fixable issues
bun run lint:fix

# Step 2: Manually fix security-related errors
# Focus on:
# - security/detect-object-injection
# - security/detect-non-literal-regexp
# - @typescript-eslint/no-explicit-any
# - no-unused-vars
```

## 🔧 High Priority Improvements (Week 1-2)

### 1. Input Validation Enhancement

**Create Input Validation Middleware:**
```typescript
// src/middlewares/validation/input-validation.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

export const validateInput = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      
      req.validatedData = validatedData;
      next();
    } catch (error) {
      res.status(400).json({
        success: false,
        message: 'Invalid input data',
        errors: error.errors,
      });
    }
  };
};
```

### 2. Payment Security Hardening

**Enhance Payment Provider Security:**
```typescript
// src/services/payment/security/payment-validator.ts
export class PaymentValidator {
  private static readonly ALLOWED_KEYS = [
    'amount', 'currency', 'description', 'customer_id'
  ];

  static validatePaymentData(data: any): boolean {
    // Validate required fields
    if (!data.amount || !data.currency) {
      return false;
    }

    // Validate amount
    if (typeof data.amount !== 'number' || data.amount <= 0) {
      return false;
    }

    // Validate currency
    const allowedCurrencies = ['USD', 'EUR', 'INR'];
    if (!allowedCurrencies.includes(data.currency)) {
      return false;
    }

    return true;
  }

  static sanitizeObjectAccess(obj: any, key: string): any {
    if (!this.ALLOWED_KEYS.includes(key)) {
      throw new Error('Invalid object key access');
    }
    return obj[key];
  }
}
```

### 3. Environment Variable Validation

**Create Environment Validator:**
```typescript
// src/config/environment-validator.ts
import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production', 'test']),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  MSG91_AUTH_KEY: z.string().min(1),
  SMTP_USER: z.string().email(),
  SMTP_PASS: z.string().min(1),
});

export const validateEnvironment = () => {
  try {
    const envData = {
      NODE_ENV: process.env.NODE_ENV,
      DATABASE_URL: process.env.DATABASE_URL,
      JWT_SECRET: process.env.JWT_SECRET,
      JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
      MSG91_AUTH_KEY: process.env.MSG91_AUTH_KEY,
      SMTP_USER: process.env.SMTP_USER,
      SMTP_PASS: process.env.SMTP_PASS,
    };

    const validated = environmentSchema.parse(envData);
    return { success: true, data: validated };
  } catch (error) {
    console.error('Environment validation failed:', error);
    process.exit(1);
  }
};
```

## 🔒 Medium Priority Improvements (Week 3-4)

### 1. Enhanced Authentication Security

**Implement Refresh Token Rotation:**
```typescript
// src/services/auth/refresh-token.service.ts
export class RefreshTokenService {
  static async rotateRefreshToken(userId: string, oldToken: string): Promise<string> {
    // Verify old token
    const decoded = verifyRefreshToken(oldToken);
    
    // Revoke old token
    await this.revokeToken(oldToken);
    
    // Generate new token
    const newToken = generateRefreshToken(userId);
    
    // Store new token
    await this.storeToken(newToken, userId);
    
    return newToken;
  }

  static async revokeToken(token: string): Promise<void> {
    // Add token to blacklist
    await prisma.blacklistedToken.create({
      data: {
        token: hashToken(token),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });
  }
}
```

### 2. Security Monitoring Implementation

**Create Security Event Logger:**
```typescript
// src/services/security/security-monitor.service.ts
export class SecurityMonitor {
  static async logSecurityEvent(event: SecurityEvent): Promise<void> {
    await prisma.auditLog.create({
      data: {
        action: event.action,
        resource: event.resource,
        resourceId: event.resourceId,
        userId: event.userId,
        ipAddress: event.ipAddress,
        userAgent: event.userAgent,
        severity: event.severity,
        payload: event.payload,
      },
    });

    // Send alerts for high severity events
    if (event.severity === 'HIGH' || event.severity === 'CRITICAL') {
      await this.sendSecurityAlert(event);
    }
  }

  static async sendSecurityAlert(event: SecurityEvent): Promise<void> {
    // Implement alerting logic (email, Slack, etc.)
    console.warn('SECURITY ALERT:', event);
  }
}
```

### 3. API Security Enhancement

**Implement API Key Rate Limiting:**
```typescript
// src/middlewares/security/api-key-rate-limit.middleware.ts
import rateLimit from 'express-rate-limit';

export const createApiKeyRateLimit = (apiKey: string) => {
  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Limit each API key to 1000 requests per windowMs
    keyGenerator: (req) => apiKey,
    message: {
      success: false,
      message: 'API key rate limit exceeded',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};
```

## 📊 Low Priority Improvements (Month 2)

### 1. Advanced Security Features

**Implement Password Breach Detection:**
```typescript
// src/services/security/password-breach.service.ts
export class PasswordBreachService {
  static async checkPasswordBreach(password: string): Promise<boolean> {
    const hashedPassword = await this.hashPassword(password);
    const prefix = hashedPassword.substring(0, 5);
    const suffix = hashedPassword.substring(5);
    
    // Check against breach database (implement with external service)
    const isBreached = await this.checkBreachDatabase(prefix, suffix);
    
    return isBreached;
  }

  static async hashPassword(password: string): Promise<string> {
    return crypto.createHash('sha1').update(password).digest('hex').toUpperCase();
  }
}
```

### 2. Enhanced Audit Logging

**Implement Comprehensive Audit System:**
```typescript
// src/services/audit/audit.service.ts
export class AuditService {
  static async logUserAction(action: UserAction): Promise<void> {
    await prisma.auditLog.create({
      data: {
        action: action.type,
        resource: 'user',
        resourceId: action.userId,
        userId: action.userId,
        ipAddress: action.ipAddress,
        userAgent: action.userAgent,
        payload: {
          details: action.details,
          timestamp: new Date().toISOString(),
        },
      },
    });
  }

  static async getAuditTrail(userId: string, timeRange: TimeRange): Promise<AuditLog[]> {
    return await prisma.auditLog.findMany({
      where: {
        userId,
        createdAt: {
          gte: timeRange.start,
          lte: timeRange.end,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
```

## 🧪 Testing & Validation

### 1. Security Testing Suite

**Create Security Test Cases:**
```typescript
// tests/security/security.test.ts
describe('Security Tests', () => {
  describe('Input Validation', () => {
    it('should reject SQL injection attempts', async () => {
      const maliciousInput = "'; DROP TABLE users; --";
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: maliciousInput, password: 'test' });
      
      expect(response.status).toBe(400);
    });

    it('should reject XSS attempts', async () => {
      const maliciousInput = '<script>alert("xss")</script>';
      const response = await request(app)
        .post('/api/v1/users')
        .send({ name: maliciousInput });
      
      expect(response.status).toBe(400);
    });
  });

  describe('Authentication', () => {
    it('should enforce rate limiting on login attempts', async () => {
      const promises = Array.from({ length: 10 }, () =>
        request(app)
          .post('/api/v1/auth/login')
          .send({ email: 'test@example.com', password: 'wrong' })
      );

      const responses = await Promise.all(promises);
      const rateLimited = responses.filter(r => r.status === 429);
      
      expect(rateLimited.length).toBeGreaterThan(0);
    });
  });
});
```

### 2. Automated Security Scanning

**Implement CI/CD Security Checks:**
```yaml
# .github/workflows/security.yml
name: Security Scan

on: [push, pull_request]

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: bun install
        
      - name: Run security audit
        run: bun audit --audit-level=moderate
        
      - name: Run linting
        run: bun run lint
        
      - name: Run security tests
        run: bun test tests/security/
        
      - name: Run Semgrep scan
        uses: returntocorp/semgrep-action@v1
        with:
          config: >-
            p/security-audit
            p/secrets
            p/owasp-top-ten
```

## 📈 Implementation Timeline

### Week 1: Critical Fixes
- [ ] Fix object injection vulnerabilities
- [ ] Fix non-literal RegExp constructors
- [ ] Fix critical linting errors
- [ ] Implement input validation middleware

### Week 2: Security Hardening
- [ ] Enhance payment security
- [ ] Implement environment validation
- [ ] Add security monitoring
- [ ] Create security test suite

### Week 3: Advanced Features
- [ ] Implement refresh token rotation
- [ ] Add API key rate limiting
- [ ] Enhance audit logging
- [ ] Implement security alerts

### Week 4: Testing & Validation
- [ ] Complete security testing
- [ ] Implement automated scanning
- [ ] Create security documentation
- [ ] Conduct security review

### Month 2: Advanced Security
- [ ] Implement password breach detection
- [ ] Add advanced monitoring
- [ ] Create security training materials
- [ ] Establish security procedures

## 🎯 Success Metrics

### Security Metrics to Track:
1. **Vulnerability Count:** Reduce from 7 critical to 0
2. **Code Quality:** Reduce linting errors from 3,231 to <100
3. **Security Coverage:** Achieve 95% test coverage for security features
4. **Response Time:** Security incidents resolved within 4 hours
5. **Compliance:** Meet OWASP Top 10 requirements

### Monitoring Dashboard:
```typescript
// src/services/security/security-dashboard.service.ts
export class SecurityDashboard {
  static async getSecurityMetrics(): Promise<SecurityMetrics> {
    const [
      totalVulnerabilities,
      criticalVulnerabilities,
      securityEvents,
      failedLogins,
    ] = await Promise.all([
      this.getVulnerabilityCount(),
      this.getCriticalVulnerabilityCount(),
      this.getSecurityEventCount(),
      this.getFailedLoginCount(),
    ]);

    return {
      totalVulnerabilities,
      criticalVulnerabilities,
      securityEvents,
      failedLogins,
      securityScore: this.calculateSecurityScore({
        totalVulnerabilities,
        criticalVulnerabilities,
        securityEvents,
        failedLogins,
      }),
    };
  }
}
```

## 🔄 Continuous Improvement

### Monthly Security Reviews:
1. Review security metrics
2. Update security policies
3. Conduct penetration testing
4. Update security documentation
5. Train team on new security features

### Quarterly Security Assessments:
1. Comprehensive security audit
2. Update security roadmap
3. Review compliance requirements
4. Update incident response procedures
5. Conduct security training

---

**Next Review Date:** 30 days from implementation
**Responsible Team:** Development & Security Teams
**Approval Required:** CTO & Security Lead
