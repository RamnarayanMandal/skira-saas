# 📚 Complete Integration Guide: Adding Skira Modules to New Projects

## 🚀 Quick Integration Methods

### Method 1: Copy Script (Recommended)

**For Linux/Mac:**
```bash
# Make script executable
chmod +x scripts/integrate-modules.sh

# Run integration
./scripts/integrate-modules.sh /path/to/your/new/project
```

**For Windows:**
```powershell
# Run PowerShell script
.\scripts\integrate-modules.ps1 "C:\path\to\your\new\project"
```

### Method 2: Manual Copy

```bash
# Copy core files
cp -r src/modules/ your-project/src/
cp src/lib/modular-app.ts your-project/src/lib/
cp src/config/modules.config.ts your-project/src/config/

# Copy supporting files
cp -r src/{middlewares,services,controllers,routes,utils,types,schemas}/ your-project/src/
cp prisma/schema.prisma your-project/prisma/
```

### Method 3: NPM Package (Future)

```bash
# When published to npm
npm install @skira/modular-backend

# Then import in your project
import { ModularApp } from '@skira/modular-backend';
```

## 🔧 Step-by-Step Setup

### 1. Dependencies Installation

```bash
# Core dependencies
npm install @prisma/client express cors helmet express-rate-limit
npm install bcryptjs jsonwebtoken zod dotenv swagger-ui-express

# Development dependencies  
npm install -D @types/express @types/cors @types/bcryptjs @types/jsonwebtoken
npm install -D prisma typescript @types/swagger-ui-express
```

### 2. Environment Configuration

Create `.env` file:
```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/db"

# JWT
JWT_SECRET="your_super_secret_jwt_key_here_at_least_32_characters_long"
ACCESS_TOKEN_EXPIRY="15m"
REFRESH_TOKEN_EXPIRY="7d"

# Server
PORT=3000
NODE_ENV="development"
CORS_ORIGIN="*"

# Modules
AUTH_ENABLED=true
USER_ENABLED=true
NOTIFICATION_ENABLED=true
SECURITY_ENABLED=true

# Notifications
EMAIL_ENABLED=false
SMS_ENABLED=false
PUSH_ENABLED=false

# Security
RATE_LIMIT_ENABLED=true
IP_FILTERING_ENABLED=false
```

### 3. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Optional) Seed database
npx prisma db seed
```

### 4. Create Main Application File

```typescript
// src/index.ts
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { ModularApp } from './lib/modular-app';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();

// Basic middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize modular system
const modularApp = new ModularApp(app, prisma);

async function startServer() {
  await modularApp.initialize();
  
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Server: http://localhost:${PORT}`);
    console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
  });
}

startServer().catch(console.error);
```

## 🎛️ Module Configuration Options

### All Modules Enabled (Default)
```typescript
const modularApp = new ModularApp(app, prisma);
// All modules enabled with default config
```

### Selective Module Enabling
```typescript
const modularApp = new ModularApp(app, prisma, {
  auth: { enabled: true },
  user: { enabled: true },
  notification: { enabled: false },  // Disabled
  security: { enabled: true }
});
```

### Custom Module Configuration
```typescript
const modularApp = new ModularApp(app, prisma, {
  auth: {
    enabled: true,
    config: {
      jwtSecret: 'custom-secret',
      accessTokenExpiry: '30m',
      refreshTokenExpiry: '30d',
      otpExpiry: '10m',
      maxOtpAttempts: 5
    }
  },
  notification: {
    enabled: true,
    config: {
      emailEnabled: true,
      smsEnabled: true,
      pushEnabled: false,
      emailProvider: 'sendgrid',
      smsProvider: 'twilio'
    }
  },
  security: {
    enabled: true,
    config: {
      rateLimitEnabled: true,
      ipFilteringEnabled: true,
      securityAuditEnabled: true,
      corsOrigin: 'https://yourdomain.com'
    }
  },
  user: {
    enabled: true,
    config: {
      registrationEnabled: true,
      profileUpdateEnabled: true,
      defaultRole: 'USER'
    }
  }
});
```

## 📡 Available API Endpoints

### Authentication Module (`/api/auth/`)
- `POST /api/auth/generate-otp` - Generate OTP
- `POST /api/auth/verify-otp` - Verify OTP  
- `POST /api/auth/refresh-token` - Refresh JWT token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/stats` - Authentication statistics

### User Module (`/api/users/`)
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/stats` - User statistics

### Notification Module (`/api/notifications/`)
- `POST /api/notifications/send-email` - Send email
- `POST /api/notifications/send-sms` - Send SMS
- `POST /api/notifications/send-push` - Send push notification
- `GET /api/notifications/templates` - List templates
- `GET /api/notifications/health` - Service health

### Security Module (`/api/security/`)
- `GET /api/security/events` - Security events
- `GET /api/security/analytics` - Security analytics
- `GET /api/security/blocked-ips` - Blocked IP addresses

### System Endpoints
- `GET /api/health` - Module health check
- `GET /health` - Basic service health

## 🔌 Using Module Services

### Access Module Services
```typescript
// After initialization
const authModule = modularApp.getAuthModule();
const userModule = modularApp.getUserModule();
const notificationModule = modularApp.getNotificationModule();
const securityModule = modularApp.getSecurityModule();

// Use services in custom endpoints
app.post('/custom/register', async (req, res) => {
  const user = await userModule?.createUser(req.body.mobile);
  await authModule?.getAuthService().generateOtp(req.body.mobile);
  await notificationModule?.sendNotification('email', {
    to: req.body.email,
    subject: 'Welcome!',
    body: 'Account created successfully'
  });
  
  res.json({ success: true, user });
});
```

### Use Module Middleware
```typescript
// Get middleware from modules
const authMiddleware = modularApp.getAuthModule()?.getAuthMiddleware();
const rateLimiter = modularApp.getSecurityModule()?.getRateLimitMiddleware();

// Apply to custom routes
app.get('/custom/protected',
  authMiddleware,
  (req, res) => {
    res.json({ message: 'Protected endpoint', user: req.user });
  }
);

app.post('/custom/sensitive',
  rateLimiter?.auth,
  (req, res) => {
    res.json({ message: 'Rate limited endpoint' });
  }
);
```

## 🧪 Testing Integration

### 1. Health Check
```bash
curl http://localhost:3000/api/health
```

### 2. Test Authentication
```bash
# Generate OTP
curl -X POST http://localhost:3000/api/auth/generate-otp \
  -H "Content-Type: application/json" \
  -d '{"mobileNumber": "+1234567890"}'

# Verify OTP
curl -X POST http://localhost:3000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"mobileNumber": "+1234567890", "otp": "123456"}'
```

### 3. Test User Management
```bash
# Get user profile (requires auth token)
curl http://localhost:3000/api/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 4. Test Notifications
```bash
# Send email notification
curl -X POST http://localhost:3000/api/notifications/send-email \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"to": "user@example.com", "subject": "Test", "body": "Hello!"}'
```

## 🚨 Troubleshooting

### Common Issues

**1. Module Not Found Error**
```
Error: Cannot find module './lib/modular-app'
```
**Solution**: Ensure you copied all module files and the `modular-app.ts` file.

**2. Database Connection Error**
```
Error: Environment variable not found: DATABASE_URL
```
**Solution**: Create `.env` file with proper `DATABASE_URL`.

**3. JWT Secret Missing**
```
Error: JWT secret is required
```
**Solution**: Set `JWT_SECRET` in your `.env` file.

**4. Prisma Schema Error**
```
Error: Schema parsing error
```
**Solution**: Copy the complete `prisma/schema.prisma` file and run `npx prisma generate`.

**5. Rate Limit IPv6 Warning**
```
Warning: Custom keyGenerator appears to use request IP without calling the ipKeyGenerator helper
```
**Solution**: This is expected - the rate limiters are configured to handle IPv6 properly.

### Debugging Steps

1. **Check file structure**: Ensure all module files are copied
2. **Verify dependencies**: Install all required npm packages
3. **Check environment**: Verify `.env` file configuration
4. **Test database**: Run `npx prisma studio` to check database connection
5. **Check logs**: Look for module initialization messages in console

## 📋 Integration Checklist

- [ ] Copy module files to your project
- [ ] Install required dependencies
- [ ] Create and configure `.env` file
- [ ] Copy Prisma schema and run migrations
- [ ] Create main application file with ModularApp
- [ ] Test health endpoint
- [ ] Test module-specific endpoints
- [ ] Configure modules per your needs
- [ ] Add custom business logic
- [ ] Setup production environment

## 🎯 Next Steps

1. **Customize configuration** based on your project needs
2. **Add custom endpoints** using module services
3. **Implement business logic** in custom controllers
4. **Setup monitoring** using health check endpoints
5. **Deploy to production** with proper environment variables

## 💡 Pro Tips

- Start with just the modules you need
- Use health checks for monitoring
- Customize rate limits per your traffic
- Enable security features in production
- Use module services for custom logic
- Monitor module performance
- Scale modules independently

Your modular backend is now ready for any project! 🚀
