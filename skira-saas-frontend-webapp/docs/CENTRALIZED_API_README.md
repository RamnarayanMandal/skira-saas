# 🌐 Centralized API Management System

A comprehensive, enterprise-grade API management solution for your React TypeScript application, built with modern tools and best practices.

## 📋 Overview

This centralized API system provides:

- **Unified API Interface** - Single entry point for all API operations
- **Enterprise Security** - Rate limiting, device fingerprinting, CSRF protection
- **Smart Caching** - Intelligent cache strategies with TTL and invalidation
- **React Query Integration** - Modern data fetching with optimized caching
- **TypeScript Support** - Full type safety across all API operations
- **Error Handling** - Comprehensive error management and retry logic
- **Performance Monitoring** - Request timing and analytics
- **Authentication Management** - Automatic token refresh and session handling

## 🚀 Quick Start

### 1. Setup the API Provider

First, wrap your app with the QueryClientProvider:

```tsx
// src/main.tsx or App.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createQueryClient } from "@/services/api";

const queryClient = createQueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Your app components */}
    </QueryClientProvider>
  );
}
```

### 2. Configure Environment Variables

Create your environment configuration:

```env
# .env.development
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_APP_VERSION=1.0.0

# .env.production
VITE_API_BASE_URL=https://api.yourapp.com/api/v1
VITE_APP_VERSION=1.0.0
```

### 3. Using API Hooks in Components

```tsx
import {
  useUserProfile,
  useOrganizations,
  useCreateApiKey,
} from "@/services/api";

function Dashboard() {
  // Data fetching with automatic caching
  const { data: user, isLoading, error } = useUserProfile();
  const { data: organizations } = useOrganizations();

  // Mutations with optimistic updates
  const createApiKey = useCreateApiKey();

  const handleCreateKey = async () => {
    try {
      await createApiKey.mutateAsync({
        name: "My API Key",
        environment: "DEVELOPMENT",
        permissions: ["READ", "WRITE"],
      });
      // Success handled automatically
    } catch (error) {
      // Error handled automatically
    }
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <h1>Welcome, {user?.data.fullName}</h1>
      <button onClick={handleCreateKey}>Create API Key</button>
    </div>
  );
}
```

### 4. Direct API Service Usage

For non-React contexts or server-side operations:

```tsx
import { apiService } from "@/services/api";

// Direct API calls
const user = await apiService.get("/users/me");
const newProject = await apiService.post("/projects", {
  name: "My Project",
  environment: "DEVELOPMENT",
});

// File uploads
const formData = new FormData();
formData.append("avatar", file);
const upload = await apiService.upload("/users/me/avatar", formData);
```

## 🏗️ Architecture

### Core Components

```
src/services/api/
├── index.ts              # Main exports
├── apiService.ts         # Core API service class
├── apiTypes.ts           # TypeScript definitions
├── apiConfig.ts          # Configuration and endpoints
├── apiCache.ts           # Intelligent caching layer
├── apiInterceptors.ts    # Request/response interceptors
├── apiHooks.ts           # React Query hooks
└── queryClient.ts        # Query client setup
```

### Features Breakdown

#### 🔒 **Security Features**

- **Rate Limiting** - Prevents API abuse with configurable limits
- **Device Fingerprinting** - Enhanced security tracking
- **CSRF Protection** - Cross-site request forgery protection
- **Request Signing** - Optional request signature verification
- **Security Event Logging** - Comprehensive audit trail

#### 📊 **Caching Strategy**

- **Multi-level Caching** - Memory + localStorage persistence
- **TTL Management** - Time-to-live based expiration
- **Cache Invalidation** - Smart invalidation patterns
- **Cache Strategies** - Cache-first, network-first, stale-while-revalidate

#### 🔄 **Error Handling**

- **Automatic Retries** - Exponential backoff for transient errors
- **401 Handling** - Automatic token refresh
- **Error Classification** - Retryable vs non-retryable errors
- **User-friendly Messages** - Contextual error messaging

#### ⚡ **Performance**

- **Request Deduplication** - Prevent duplicate requests
- **Background Refetching** - Keep data fresh
- **Optimistic Updates** - Immediate UI updates
- **Request Batching** - Combine multiple requests

## 📚 API Hooks Reference

### Authentication Hooks

```tsx
// User profile management
const { data, isLoading, error } = useUserProfile();
const updateProfile = useUpdateProfile();
const uploadAvatar = useUploadAvatar();
```

### Organization Hooks

```tsx
// Organization management
const { data: orgs } = useOrganizations();
const { data: org } = useOrganization(id);
const createOrg = useCreateOrganization();
const updateOrg = useUpdateOrganization(id);

// Member management
const { data: members } = useOrganizationMembers(orgId);
const inviteMember = useInviteOrganizationMember(orgId);
const updateMember = useUpdateOrganizationMember(orgId, memberId);
const removeMember = useRemoveOrganizationMember(orgId);
```

### Project Hooks

```tsx
// Project management
const { data: projects } = useOrganizationProjects(orgId);
const { data: project } = useProject(id);
const createProject = useCreateProject();
const updateProject = useUpdateProject(id);
const deleteProject = useDeleteProject();
```

### API Key Hooks

```tsx
// API key management
const { data: keys } = useApiKeys();
const { data: key } = useApiKey(id);
const createKey = useCreateApiKey();
const updateKey = useUpdateApiKey(id);
const deleteKey = useDeleteApiKey();
const { data: usage } = useApiKeyUsage(id, timeRange);
```

### Notification Hooks

```tsx
// Notification management
const { data: history } = useNotificationHistory();
const sendNotification = useSendNotification();
const { data: templates } = useNotificationTemplates();
const createTemplate = useCreateNotificationTemplate();
const { data: preferences } = useNotificationPreferences();
const updatePreferences = useUpdateNotificationPreferences();
```

### Security & Analytics Hooks

```tsx
// Security monitoring
const { data: events } = useSecurityEvents();
const { data: analytics } = useSecurityAnalytics();
const blockIP = useBlockIP();

// Analytics
const { data: dashboard } = useDashboardAnalytics(timeRange);
const { data: usage } = useUsageAnalytics(timeRange);
```

## ⚙️ Configuration

### API Configuration

```tsx
// src/services/api/apiConfig.ts
export const API_CONFIG = {
  baseURL: "https://api.example.com/v1",
  timeout: 15000,
  retries: 3,
  rateLimit: {
    requests: 100,
    window: 60000, // 1 minute
  },
  cache: {
    enabled: true,
    defaultTtl: 5 * 60 * 1000, // 5 minutes
    maxSize: 100,
  },
  security: {
    enableFingerprinting: true,
    enableCSRF: true,
    enableRequestSigning: false,
  },
};
```

### Cache Configuration

```tsx
// Cache TTL per endpoint type
export const CACHE_TTL = {
  USER_PROFILE: 5 * 60 * 1000, // 5 minutes
  ORGANIZATIONS: 10 * 60 * 1000, // 10 minutes
  API_KEYS: 2 * 60 * 1000, // 2 minutes
  ANALYTICS: 30 * 60 * 1000, // 30 minutes
  STATIC_DATA: 60 * 60 * 1000, // 1 hour
};
```

### Rate Limiting

```tsx
// Rate limits per endpoint type
export const RATE_LIMITS = {
  AUTH: { requests: 10, window: 60000 },
  USER_UPDATES: { requests: 20, window: 60000 },
  API_KEYS: { requests: 50, window: 60000 },
  NOTIFICATIONS: { requests: 100, window: 60000 },
  DEFAULT: { requests: 300, window: 60000 },
};
```

## 🛠️ Advanced Usage

### Custom API Hooks

Create custom hooks for specific use cases:

```tsx
// Custom hook for organization dashboard data
export function useOrganizationDashboard(orgId: string) {
  const { data: org } = useOrganization(orgId);
  const { data: members } = useOrganizationMembers(orgId);
  const { data: projects } = useOrganizationProjects(orgId);
  const { data: analytics } = useOrganizationAnalytics(orgId, "30d");

  return {
    organization: org?.data,
    members: members?.data,
    projects: projects?.data,
    analytics: analytics?.data,
    isLoading: !org || !members || !projects || !analytics,
  };
}
```

### Cache Management

```tsx
import { cacheInvalidators, apiCache } from "@/services/api";

// Invalidate specific cache
cacheInvalidators.user();
cacheInvalidators.organization("org-123");
cacheInvalidators.apiKeys();

// Manual cache management
apiCache.set("/custom-endpoint", data, { ttl: 10000 });
const cached = apiCache.get("/custom-endpoint");
apiCache.invalidate("/custom-endpoint");

// Cache statistics
const stats = apiCache.getStats();
console.log(`Cache utilization: ${stats.utilizationPercent}%`);
```

### Error Boundaries

```tsx
import { ErrorBoundary } from "react-error-boundary";

function ApiErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div className="error-container">
      <h2>Something went wrong with the API</h2>
      <pre>{error.message}</pre>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary FallbackComponent={ApiErrorFallback}>
      <Dashboard />
    </ErrorBoundary>
  );
}
```

### Performance Monitoring

```tsx
import { performanceMonitor } from "@/services/api";

// Monitor API performance
performanceMonitor.startTiming("custom-request");
// ... make API call
performanceMonitor.endTiming("custom-request", "/api/endpoint", true);

// In production, metrics are automatically sent to your analytics service
```

## 🔧 Development & Debugging

### Enable Debug Logging

```tsx
// Enable detailed logging in development
localStorage.setItem("debug", "api:*");

// View cache statistics
import { apiCache } from "@/services/api";
console.log(apiCache.getStats());

// View query cache
import { getQueryClient } from "@/services/api";
console.log(getQueryClient().getQueryCache().getAll());
```

### Testing API Integration

```tsx
// Mock API responses for testing
import { apiService } from "@/services/api";

// Mock successful response
jest.spyOn(apiService, "get").mockResolvedValue({
  success: true,
  data: { id: "1", name: "Test User" },
});

// Mock error response
jest.spyOn(apiService, "post").mockRejectedValue({
  message: "Validation failed",
  status: 400,
});
```

## 🚀 Production Deployment

### Environment Setup

```bash
# Production environment variables
VITE_API_BASE_URL=https://api.yourapp.com/api/v1
VITE_APP_VERSION=1.0.0

# Optional: Enable/disable features
VITE_ENABLE_API_LOGGING=false
VITE_ENABLE_PERFORMANCE_MONITORING=true
VITE_ENABLE_ERROR_REPORTING=true
```

### Performance Optimization

1. **Enable Request Deduplication**
2. **Configure Appropriate Cache TTLs**
3. **Use Background Refetching**
4. **Implement Optimistic Updates**
5. **Monitor Bundle Size**

### Security Checklist

- ✅ HTTPS enabled
- ✅ CSRF tokens configured
- ✅ Rate limiting active
- ✅ Security headers set
- ✅ Error messages sanitized
- ✅ Audit logging enabled

## 📖 Best Practices

### 1. Hook Usage

- Use hooks in components for automatic caching and updates
- Use direct API service for server-side or non-React contexts
- Always handle loading and error states

### 2. Error Handling

- Implement error boundaries for API failures
- Provide user-friendly error messages
- Use retry mechanisms for transient errors

### 3. Performance

- Leverage cache strategies appropriately
- Use background refetching for better UX
- Implement optimistic updates where applicable

### 4. Security

- Never expose sensitive data in client-side code
- Validate all inputs before sending to API
- Use proper authentication and authorization

## 🤝 Contributing

To extend the API system:

1. **Add new endpoints** in `apiConfig.ts`
2. **Create type definitions** in `apiTypes.ts`
3. **Build hooks** in `apiHooks.ts`
4. **Update cache strategies** in `apiCache.ts`
5. **Add tests** for new functionality

## 📝 Migration Guide

### From Old API Client

```tsx
// Before (old API client)
const response = await fetch("/api/users/me", {
  headers: { Authorization: `Bearer ${token}` },
});
const user = await response.json();

// After (centralized API)
const { data: user } = useUserProfile();
// or
const user = await apiService.get("/users/me");
```

### Adding Authentication

```tsx
// The system automatically handles:
// - Token attachment
// - Token refresh
// - Session management
// - Security logging

// Just use the hooks or service - auth is handled automatically!
```

---

## 📚 Additional Resources

- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [React Hook Form](https://react-hook-form.com/)
- [TypeScript Best Practices](https://www.typescriptlang.org/docs/)
- [Enterprise Security Guidelines](https://owasp.org/www-project-top-ten/)

**Happy coding with your centralized API system! 🚀**
