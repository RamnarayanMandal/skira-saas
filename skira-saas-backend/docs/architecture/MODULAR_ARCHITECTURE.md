# Modular Backend Architecture

This project now supports a modular architecture that allows you to easily reuse components across different projects.

## Modules

### 1. Auth Module
- **Purpose**: Authentication and authorization
- **Features**: JWT tokens, OTP verification, user login/logout
- **Dependencies**: None
- **API**: `/api/auth/*`

### 2. User Module  
- **Purpose**: User management
- **Features**: User profiles, user creation, user updates
- **Dependencies**: None
- **API**: `/api/users/*`

### 3. Notification Module
- **Purpose**: Multi-channel notifications
- **Features**: Email, SMS, Push notifications
- **Dependencies**: None
- **API**: `/api/notifications/*`

### 4. Security Module
- **Purpose**: Security features and auditing
- **Features**: Rate limiting, IP filtering, security auditing, RBAC
- **Dependencies**: None
- **API**: `/api/security/*`

## Using the Modular Approach

### Quick Start

```typescript
import { ModularApp } from './lib/modular-app';
import { prisma } from './lib/prisma';
import express from 'express';

const app = express();
const modularApp = new ModularApp(app, prisma);

// Initialize all modules
await modularApp.initialize();

// Start server
app.listen(3000);
```

### Custom Configuration

```typescript
const modularApp = new ModularApp(app, prisma, {
  auth: {
    enabled: true,
    config: {
      jwtSecret: 'your-secret',
      accessTokenExpiry: '30m'
    }
  },
  notification: {
    enabled: false // Disable notifications
  },
  security: {
    enabled: true,
    config: {
      rateLimitEnabled: true,
      ipFilteringEnabled: false
    }
  }
});
```

### Using Modules in Your Code

```typescript
// Get specific modules
const authModule = modularApp.getAuthModule();
const userModule = modularApp.getUserModule();

// Use module services
const authService = authModule?.getAuthService();
const userService = userModule?.getUserService();

// Send notifications from any module
const notificationModule = modularApp.getNotificationModule();
await notificationModule?.sendNotification('email', {
  to: 'user@example.com',
  subject: 'Welcome!',
  body: 'Welcome to our platform'
});
```

## Module Configuration

Each module can be configured via environment variables or config overrides:

### Auth Module
```env
JWT_SECRET=your-secret-key
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
OTP_EXPIRY=5m
MAX_OTP_ATTEMPTS=3
```

### Notification Module
```env
EMAIL_ENABLED=true
SMS_ENABLED=true
PUSH_ENABLED=false
EMAIL_PROVIDER=sendgrid
SMS_PROVIDER=twilio
```

### Security Module
```env
RATE_LIMIT_ENABLED=true
IP_FILTERING_ENABLED=false
SECURITY_AUDIT_ENABLED=true
CORS_ORIGIN=*
```

### User Module
```env
REGISTRATION_ENABLED=true
PROFILE_UPDATE_ENABLED=true
DEFAULT_USER_ROLE=USER
```

## Health Checks

Monitor module health:
```
GET /api/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "modules": {
    "auth": { "status": "healthy", "details": {...} },
    "user": { "status": "healthy", "details": {...} },
    "notification": { "status": "healthy", "details": {...} },
    "security": { "status": "healthy", "details": {...} }
  }
}
```

## Running the Modular App

### Development
```bash
# Run with modular architecture
npm run dev:modular

# Run traditional architecture (fallback)
npm run dev
```

### Production
```bash
# Build and run modular
npm run build:modular
npm run start:modular
```

## Adding New Modules

1. **Create Module Directory**: `src/modules/your-module/`

2. **Implement Module Class**:
```typescript
export class YourModule extends BaseModule {
  name = 'your-module';
  version = '1.0.0';
  dependencies = ['auth']; // Optional dependencies

  protected async onInitialize(): Promise<void> {
    // Initialize your module
  }

  protected setupRoutes(): void {
    // Setup your routes
    this.router.use('/your-endpoint', yourRouter);
  }

  protected async onHealthCheck(): Promise<any> {
    // Return health status
    return { status: 'healthy' };
  }

  protected async onShutdown(): Promise<void> {
    // Cleanup
  }
}
```

3. **Register in ModularApp**:
```typescript
this.moduleRegistry.register(new YourModule(), config.yourModule);
```

## Migration from Monolithic to Modular

To migrate an existing project:

1. **Use both approaches**: Keep your existing `src/index.ts` and add `src/index.modular.ts`
2. **Gradual migration**: Move routes and services to modules one by one
3. **Test thoroughly**: Use the health check endpoints to ensure modules work correctly
4. **Switch when ready**: Update your package.json start script to use the modular version

## Benefits

- ✅ **Reusable**: Drop modules into any Express.js project
- ✅ **Configurable**: Each module can be enabled/disabled and configured independently
- ✅ **Testable**: Modules can be tested in isolation
- ✅ **Maintainable**: Clear separation of concerns
- ✅ **Scalable**: Add new modules without affecting existing ones
- ✅ **Health Monitoring**: Built-in health checks for all modules
