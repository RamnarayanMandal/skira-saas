# 📁 Middleware Organization Guide

## Overview

The middleware folder has been reorganized for better management and maintainability. All middlewares are now categorized into logical folders with centralized exports.

## 📂 New Folder Structure

```
src/middlewares/
├── auth/                     # Authentication & Authorization
│   ├── auth.middleware.ts    # JWT authentication middleware
│   ├── rbac.middleware.ts    # Role-based access control
│   └── index.ts              # Auth exports
├── security/                 # Security & Protection
│   ├── security.middleware.ts    # IP security, CSP, HTTPS, etc.
│   ├── rate-limiter.middleware.ts # Rate limiting configurations
│   └── index.ts              # Security exports
├── logging/                  # Logging & Monitoring
│   ├── logging.middleware.ts # Request/response logging
│   └── index.ts              # Logging exports
├── validation/               # Input Validation
│   ├── validation.middleware.ts # Zod schema validation
│   └── index.ts              # Validation exports
├── error.middleware.ts       # Global error handling (root level)
└── index.ts                  # Central export point
```

## 🎯 Category Breakdown

### 🔐 Authentication (`auth/`)
- **auth.middleware.ts**: JWT token verification and user authentication
- **rbac.middleware.ts**: Role-based access control for team permissions
- **Exports**: `authMiddleware`, `rbac`, `AuthenticatedRequest` type

### 🛡️ Security (`security/`)
- **security.middleware.ts**: IP filtering, CSP headers, HTTPS enforcement, request fingerprinting
- **rate-limiter.middleware.ts**: Multiple rate limiting configurations for different endpoints
- **Exports**: All security middlewares and rate limiters

### 📊 Logging (`logging/`)
- **logging.middleware.ts**: Structured request/response logging, performance monitoring, security event logging
- **Exports**: `loggingMiddleware`, `errorLoggingMiddleware`, `securityLoggingMiddleware`, `performanceLoggingMiddleware`

### ✅ Validation (`validation/`)
- **validation.middleware.ts**: Zod schema validation with comprehensive error handling
- **Exports**: `validate` function

### ❌ Error Handling (Root Level)
- **error.middleware.ts**: Global error handling middleware (stays at root level)

## 🔄 Import Examples

### Old Import Pattern (Before Reorganization)
```typescript
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';
import { apiRateLimit } from '../middlewares/rate-limiter.middleware';
import { ipSecurityMiddleware } from '../middlewares/security.middleware';
```

### New Import Pattern (After Reorganization)
```typescript
// Category-based imports
import { authMiddleware } from '../middlewares/auth';
import { validate } from '../middlewares/validation';
import { apiRateLimit, ipSecurityMiddleware } from '../middlewares/security';

// Or central import
import { 
  authMiddleware, 
  validate, 
  apiRateLimit, 
  ipSecurityMiddleware 
} from '../middlewares';
```

## 📦 Available Exports

### Central Exports (`middlewares/index.ts`)
```typescript
// All middleware categories
export * from './auth';
export * from './security';  
export * from './logging';
export * from './validation';
export { errorMiddleware } from './error.middleware';

// Grouped convenience exports
export { authMiddleware, rbac } from './auth';
export { validate } from './validation';
export { 
  ipSecurityMiddleware,
  apiRateLimit,
  authRateLimit,
  // ... all security middlewares
} from './security';
```

### Auth Middlewares (`middlewares/auth/index.ts`)
```typescript
export { authMiddleware } from './auth.middleware';
export { rbac } from './rbac.middleware';
export type { AuthenticatedRequest } from './auth.middleware';
```

### Security Middlewares (`middlewares/security/index.ts`)
```typescript
// Security middlewares
export { 
  ipSecurityMiddleware,
  requestFingerprintMiddleware,
  cspMiddleware,
  httpsRedirectMiddleware,
  requestValidationMiddleware,
  requestSizeLimiter,
  apiKeyMiddleware,
  requestDelayMiddleware
} from './security.middleware';

// Rate limiting middlewares
export {
  authRateLimit,
  otpGenerateRateLimit,
  otpVerifyRateLimit,
  apiRateLimit,
  sensitiveOperationRateLimit,
  strictRateLimit
} from './rate-limiter.middleware';
```

## 🚀 Benefits of New Organization

### ✅ Improved Maintainability
- **Logical Grouping**: Related middlewares are grouped together
- **Clear Separation**: Different concerns are in separate folders
- **Easy Navigation**: Developers can quickly find specific middleware types

### ✅ Better Scalability
- **Easy Addition**: New middlewares can be easily categorized
- **Modular Growth**: Each category can grow independently
- **Clear Dependencies**: Import relationships are more explicit

### ✅ Enhanced Developer Experience
- **IntelliSense**: Better auto-completion with grouped exports
- **Reduced Imports**: Single import for related middlewares
- **Clear Documentation**: Each category has its own documentation

### ✅ Consistent Import Patterns
- **Standardized Imports**: Consistent import patterns across the codebase
- **Flexible Imports**: Can import from category or central index
- **Tree Shaking**: Better bundling with organized exports

## 🔧 Migration Notes

### Files Moved
- `auth.middleware.ts` → `auth/auth.middleware.ts`
- `rbac.middleware.ts` → `auth/rbac.middleware.ts`
- `security.middleware.ts` → `security/security.middleware.ts`
- `rate-limiter.middleware.ts` → `security/rate-limiter.middleware.ts`
- `logging.middleware.ts` → `logging/logging.middleware.ts`
- `validation.middleware.ts` → `validation/validation.middleware.ts`
- `error.middleware.ts` → Stays at root level

### Import Path Updates
All import paths have been updated throughout the codebase:
- Routes (`src/routes/`)
- Controllers (`src/controllers/`)
- Modules (`src/modules/`)
- Main application files (`src/index.ts`, `src/index.modular.ts`)
- Configuration files (`src/config/`)

### Build Verification
✅ **Build Status**: All imports verified and build passes successfully
✅ **Type Safety**: TypeScript compilation passes without errors
✅ **Linting**: Code follows established linting rules

## 📋 Usage Guidelines

### When Adding New Middlewares

1. **Determine Category**: Identify which category the middleware belongs to
2. **Place in Correct Folder**: Add the middleware to the appropriate category folder
3. **Update Category Index**: Add export to the category's `index.ts`
4. **Update Main Index**: Export is automatically available through category export
5. **Document Usage**: Add usage examples and documentation

### Best Practices

1. **Use Category Imports**: Import from category folders when importing multiple related middlewares
2. **Use Central Import**: Import from main index when importing across categories
3. **Maintain Documentation**: Keep category documentation updated
4. **Follow Naming Conventions**: Use consistent naming patterns within categories

## 🔍 Quick Reference

```typescript
// Authentication
import { authMiddleware, rbac } from '../middlewares/auth';

// Security & Rate Limiting  
import { apiRateLimit, ipSecurityMiddleware } from '../middlewares/security';

// Logging
import { loggingMiddleware, performanceLoggingMiddleware } from '../middlewares/logging';

// Validation
import { validate } from '../middlewares/validation';

// Error Handling
import { errorMiddleware } from '../middlewares';

// Mixed imports (all categories)
import { 
  authMiddleware, 
  validate, 
  apiRateLimit, 
  errorMiddleware 
} from '../middlewares';
```

This organization makes the middleware system much more manageable, scalable, and developer-friendly! 🎉
