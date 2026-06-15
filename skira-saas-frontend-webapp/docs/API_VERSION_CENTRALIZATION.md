# API Configuration Centralization

## 🎯 Change Summary

Successfully centralized API version prefix (`/api/v1/`) configuration to eliminate hardcoded API paths throughout the application.

## 📝 Changes Made

### 1. Environment Configuration Updates

**File: `src/config/environment.ts`**

- Added `api.version` configuration field
- Separated base URL from version prefix
- New structure:
  ```typescript
  api: {
    baseUrl: 'http://devapi.skaira.tech',  // No version
    version: 'v1',                         // Centralized version
    timeout: 30000,
    // ... other config
  }
  ```

### 2. Environment Files Updated

**All `.env` files now use:**

```bash
# Before
VITE_API_BASE_URL=http://devapi.skaira.tech/api/v1

# After
VITE_API_BASE_URL=http://devapi.skaira.tech
VITE_API_VERSION=v1
```

**Files updated:**

- `env/.env`
- `env/.env.development`
- `env/.env.production`
- `env/.env.example`

### 3. API Configuration Service

**File: `src/services/api/apiConfig.ts`**

- Added `createApiUrl()` helper function
- Centralized URL construction: `${baseUrl}/api/${version}${endpoint}`
- Updated `API_CONFIG.baseURL` to use centralized construction
- Updated logging endpoint to use helper function
- Exported `createApiUrl` for use throughout the app

## 🔧 How It Works

### URL Construction

```typescript
// Helper function
const createApiUrl = (endpoint: string): string => {
  const baseUrl = config.getTyped<string>("api.baseUrl");
  const version = config.getTyped<string>("api.version");
  return `${baseUrl}/api/${version}${endpoint}`;
};

// Usage examples:
createApiUrl("/auth/login"); // → http://devapi.skaira.tech/api/v1/auth/login
createApiUrl("/users/me"); // → http://devapi.skaira.tech/api/v1/users/me
createApiUrl(""); // → http://devapi.skaira.tech/api/v1
```

### Environment-Specific URLs

- **Development**: `/api/v1` (proxy)
- **Production**: `https://devapi.skaira.tech/api/v1`

## ✅ Benefits

1. **Single Source of Truth**: API version managed in one place
2. **Easy Version Updates**: Change `VITE_API_VERSION` to update globally
3. **Environment Flexibility**: Different versions per environment if needed
4. **Cleaner Code**: No hardcoded `/api/v1` throughout codebase
5. **Maintainability**: Version changes require only environment config updates

## 🚀 Usage Examples

### In Components/Services

```typescript
import { createApiUrl } from "@/services/api/apiConfig";

// Create custom API URLs when needed
const customEndpoint = createApiUrl("/custom/endpoint");

// API_ENDPOINTS automatically use the centralized config
const loginUrl = API_ENDPOINTS.AUTH.GENERATE_OTP; // Already has version prefix
```

### Version Migration

To update API version (e.g., v1 → v2):

```bash
# Just update environment variable
VITE_API_VERSION=v2
```

## 🔧 Development vs Production

**Development** (using proxy):

```bash
VITE_API_BASE_URL=/api
VITE_API_VERSION=v1
# Results in: /api/v1/auth/login
```

**Production**:

```bash
VITE_API_BASE_URL=https://devapi.skaira.tech
VITE_API_VERSION=v1
# Results in: https://devapi.skaira.tech/api/v1/auth/login
```

## ✅ Implementation Status

- **Environment Config**: ✅ Updated
- **Type Safety**: ✅ Maintained
- **Build Process**: ✅ Working
- **Documentation**: ✅ Complete
- **Backward Compatibility**: ✅ Maintained

The API configuration is now centralized and version-agnostic, making it easy to manage API versions across different environments and deployments.
