# 🚀 Adding Skira Modular Backend to Your New Project

This guide shows you how to integrate the modular backend components into any new Express.js project.

## 📋 Prerequisites

- Node.js 18+ or Bun
- PostgreSQL database
- Basic Express.js project setup

## 🎯 Quick Start (5 Minutes)

### Step 1: Copy Module Files

Copy these directories to your new project:

```bash
# Copy the modular system
cp -r src/modules/ your-new-project/src/
cp -r src/lib/modular-app.ts your-new-project/src/lib/
cp -r src/config/modules.config.ts your-new-project/src/config/

# Copy supporting files (optional but recommended)
cp -r src/middlewares/ your-new-project/src/
cp -r src/services/ your-new-project/src/
cp -r src/controllers/ your-new-project/src/
cp -r src/routes/ your-new-project/src/
cp -r src/utils/ your-new-project/src/
cp -r src/types/ your-new-project/src/
cp -r src/schemas/ your-new-project/src/
```

### Step 2: Install Dependencies

```bash
npm install @prisma/client express cors helmet swagger-ui-express
npm install express-rate-limit bcryptjs jsonwebtoken zod
npm install @types/express @types/cors @types/bcryptjs @types/jsonwebtoken
npm install prisma --save-dev
```

### Step 3: Setup Prisma Database

```bash
# Copy the schema
cp prisma/schema.prisma your-new-project/prisma/

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev
```

### Step 4: Create Your Main File

```typescript
// src/index.ts
import 'dotenv/config';
import express from 'express';
import { ModularApp } from './lib/modular-app';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();

// Basic Express setup
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize modular app
const modularApp = new ModularApp(app, prisma);

async function startServer() {
  await modularApp.initialize();
  
  app.listen(3000, () => {
    console.log('🚀 Server running on http://localhost:3000');
    console.log('🏥 Health check: http://localhost:3000/api/health');
  });
}

startServer().catch(console.error);
```

### Step 5: Environment Variables

Create `.env` file:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/your_db"

# JWT
JWT_SECRET="your_super_secret_jwt_key_here_at_least_32_characters_long"
ACCESS_TOKEN_EXPIRY="15m"
REFRESH_TOKEN_EXPIRY="7d"

# Module Configuration
AUTH_ENABLED=true
USER_ENABLED=true
NOTIFICATION_ENABLED=true
SECURITY_ENABLED=true

# Notification Settings
EMAIL_ENABLED=false
SMS_ENABLED=false
PUSH_ENABLED=false

# Security Settings
RATE_LIMIT_ENABLED=true
IP_FILTERING_ENABLED=false
CORS_ORIGIN="*"
```

### Step 6: Run Your Project

```bash
npm run dev
# or
bun run src/index.ts
```

## 📦 Module-by-Module Integration

### Option 1: Use All Modules

```typescript
import { ModularApp } from './lib/modular-app';

const modularApp = new ModularApp(app, prisma);
await modularApp.initialize();

// Available endpoints:
// /api/auth/* - Authentication
// /api/users/* - User management  
// /api/notifications/* - Notifications
// /api/security/* - Security features
// /api/health - Health check
```

### Option 2: Use Specific Modules Only

```typescript
const modularApp = new ModularApp(app, prisma, {
  auth: { enabled: true },
  user: { enabled: true },
  notification: { enabled: false },  // Skip notifications
  security: { enabled: false }       // Skip security features
});
```

### Option 3: Custom Configuration

```typescript
const modularApp = new ModularApp(app, prisma, {
  auth: {
    enabled: true,
    config: {
      jwtSecret: process.env.CUSTOM_JWT_SECRET,
      accessTokenExpiry: '30m'
    }
  },
  notification: {
    enabled: true,
    config: {
      emailEnabled: true,
      emailProvider: 'sendgrid',
      smsEnabled: false
    }
  }
});
```

## 🛠️ Advanced Integration

### Using Module Services in Your Code

```typescript
// After modular app initialization
const authModule = modularApp.getAuthModule();
const userModule = modularApp.getUserModule();
const notificationModule = modularApp.getNotificationModule();

// Custom endpoint using module services
app.post('/custom/quick-signup', async (req, res) => {
  try {
    // Create user
    const user = await userModule?.createUser(req.body.mobile);
    
    // Send OTP
    const otpResult = await authModule?.getAuthService().generateOtp(req.body.mobile);
    
    // Send welcome email
    await notificationModule?.sendNotification('email', {
      to: req.body.email,
      subject: 'Welcome!',
      body: 'Please verify your mobile number'
    });
    
    res.json({ success: true, message: 'User created and OTP sent' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### Using Module Middleware

```typescript
// Get middleware from modules
const authModule = modularApp.getAuthModule();
const securityModule = modularApp.getSecurityModule();

// Protect custom routes
app.get('/custom/protected', 
  authModule?.getAuthMiddleware(),
  (req, res) => {
    res.json({ message: 'Protected data', user: req.user });
  }
);

// Apply rate limiting
app.post('/custom/sensitive',
  securityModule?.getRateLimitMiddleware().auth,
  (req, res) => {
    res.json({ message: 'Sensitive operation completed' });
  }
);
```

## 📁 Project Structure

Your new project structure should look like:

```
your-new-project/
├── src/
│   ├── modules/                    # 📦 Modular system
│   │   ├── base/
│   │   ├── auth/
│   │   ├── user/
│   │   ├── notification/
│   │   ├── security/
│   │   └── index.ts
│   ├── lib/
│   │   ├── modular-app.ts         # 🚀 Main bootstrapper
│   │   └── prisma.ts              # Database connection
│   ├── config/
│   │   ├── modules.config.ts      # ⚙️ Module configuration
│   │   └── index.ts
│   ├── middlewares/               # 🛡️ Security & validation
│   ├── services/                  # 💼 Business logic
│   ├── controllers/               # 🎮 Request handlers
│   ├── routes/                    # 🛣️ API routes
│   ├── utils/                     # 🔧 Helper functions
│   ├── types/                     # 📝 TypeScript types
│   └── index.ts                   # 🎯 Entry point
├── prisma/
│   └── schema.prisma              # 🗄️ Database schema
├── .env                           # 🔐 Environment variables
└── package.json
```

## 🔧 Minimal Setup (Just Auth)

For a lightweight integration with just authentication:

### 1. Copy Only Auth Module

```bash
cp -r src/modules/base/ your-project/src/modules/
cp -r src/modules/auth/ your-project/src/modules/
cp src/lib/modular-app.ts your-project/src/lib/
cp src/config/modules.config.ts your-project/src/config/
```

### 2. Simple Integration

```typescript
import { ModularApp } from './lib/modular-app';

const modularApp = new ModularApp(app, prisma, {
  auth: { enabled: true },
  user: { enabled: false },
  notification: { enabled: false },
  security: { enabled: false }
});

await modularApp.initialize();

// Now you have:
// POST /api/auth/generate-otp
// POST /api/auth/verify-otp  
// POST /api/auth/refresh-token
// GET /api/health
```

## 🌟 Feature-Specific Integration

### Just User Management

```typescript
const modularApp = new ModularApp(app, prisma, {
  auth: { enabled: false },
  user: { enabled: true },
  notification: { enabled: false },
  security: { enabled: false }
});

// Provides: /api/users/* endpoints
```

### Just Notifications

```typescript
const modularApp = new ModularApp(app, prisma, {
  auth: { enabled: false },
  user: { enabled: false },
  notification: { enabled: true },
  security: { enabled: false }
});

// Provides: /api/notifications/* endpoints
```

### Just Security Features

```typescript
const modularApp = new ModularApp(app, prisma, {
  auth: { enabled: false },
  user: { enabled: false },
  notification: { enabled: false },
  security: { enabled: true }
});

// Provides: Rate limiting, IP filtering, security middleware
```

## 🧪 Testing Your Integration

### 1. Health Check

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "modules": {
    "auth": { "status": "healthy" },
    "user": { "status": "healthy" }
  }
}
```

### 2. Test Auth Module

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

### 3. Test User Module

```bash
# Get user profile (requires auth token)
curl http://localhost:3000/api/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🚨 Common Issues & Solutions

### Issue 1: Module Dependencies

**Problem**: Module not found errors

**Solution**: Ensure all module dependencies are copied:
```bash
# Copy all required files
cp -r src/services/ your-project/src/
cp -r src/middlewares/ your-project/src/
cp -r src/utils/ your-project/src/
```

### Issue 2: Database Schema

**Problem**: Prisma schema errors

**Solution**: Copy the complete schema:
```bash
cp prisma/schema.prisma your-project/prisma/
npx prisma generate
npx prisma migrate dev
```

### Issue 3: Environment Variables

**Problem**: Configuration errors

**Solution**: Set required environment variables:
```env
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret-key"
```

### Issue 4: Missing Dependencies

**Problem**: Package not found errors

**Solution**: Install all required packages:
```bash
npm install @prisma/client express cors helmet
npm install express-rate-limit bcryptjs jsonwebtoken zod
```

## 📚 Next Steps

1. **Test thoroughly**: Use the health check endpoints
2. **Customize configuration**: Modify `modules.config.ts` 
3. **Add custom logic**: Use module services in your endpoints
4. **Scale gradually**: Enable/disable modules as needed
5. **Monitor health**: Use `/api/health` for monitoring

## 💡 Pro Tips

- **Start small**: Begin with just auth module, then add others
- **Use health checks**: Monitor module status in production
- **Custom configuration**: Override module configs per environment
- **Gradual adoption**: Modules can be enabled/disabled independently
- **Service reuse**: Access module services from your custom code

Your modular backend is now ready to use in any project! 🎉
