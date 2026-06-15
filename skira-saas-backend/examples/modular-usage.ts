// Example: Using Skira Backend Modules in a New Project

import express from 'express';
import { PrismaClient } from '@prisma/client';
import { ModularApp } from '../src/lib/modular-app';

// Initialize Express app
const app = express();
const prisma = new PrismaClient();

// Example 1: Use all modules with default configuration
async function example1_allModules() {
  const modularApp = new ModularApp(app, prisma);
  await modularApp.initialize();
  
  // All modules are now available:
  // - /api/auth/* - Authentication endpoints
  // - /api/users/* - User management
  // - /api/notifications/* - Multi-channel notifications  
  // - /api/security/* - Security features
  // - /api/health - Module health check
}

// Example 2: Use only authentication and user modules
async function example2_authAndUserOnly() {
  const modularApp = new ModularApp(app, prisma, {
    auth: { enabled: true },
    user: { enabled: true },
    notification: { enabled: false },
    security: { enabled: false }
  });
  
  await modularApp.initialize();
  
  // Only auth and user endpoints are available
  // Perfect for a simple user management API
}

// Example 3: Custom configuration
async function example3_customConfig() {
  const modularApp = new ModularApp(app, prisma, {
    auth: {
      enabled: true,
      config: {
        jwtSecret: 'my-custom-secret',
        accessTokenExpiry: '30m',
        refreshTokenExpiry: '30d'
      }
    },
    notification: {
      enabled: true,
      config: {
        emailEnabled: true,
        smsEnabled: false,
        pushEnabled: true,
        emailProvider: 'sendgrid'
      }
    },
    security: {
      enabled: true,
      config: {
        rateLimitEnabled: true,
        ipFilteringEnabled: false
      }
    },
    user: { enabled: true }
  });
  
  await modularApp.initialize();
}

// Example 4: Using module services in your custom code
async function example4_useModuleServices() {
  const modularApp = new ModularApp(app, prisma);
  await modularApp.initialize();
  
  // Get modules
  const authModule = modularApp.getAuthModule();
  const userModule = modularApp.getUserModule();
  const notificationModule = modularApp.getNotificationModule();
  
  // Custom endpoint using module services
  app.post('/custom/register-and-notify', async (req, res) => {
    try {
      // Create user
      const userResult = await userModule?.createUser(req.body.mobile, req.body.name);
      
      // Generate OTP
      await authModule?.getAuthService().generateOtp(req.body.mobile);
      
      // Send welcome notification
      await notificationModule?.sendNotification('email', {
        to: req.body.email,
        subject: 'Welcome!',
        body: `Welcome! Please check your SMS for OTP verification.`
      });
      
      res.json({ success: true, message: 'User registered and notified', user: userResult });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
}

// Example 5: Environment-based configuration
async function example5_environmentConfig() {
  // Set environment variables:
  // AUTH_ENABLED=true
  // NOTIFICATION_ENABLED=false
  // SECURITY_ENABLED=true
  // JWT_SECRET=your-secret
  // EMAIL_ENABLED=true
  
  const modularApp = new ModularApp(app, prisma, {
    auth: {
      enabled: process.env.AUTH_ENABLED === 'true',
      config: {
        jwtSecret: process.env.JWT_SECRET,
        accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY || '15m'
      }
    },
    notification: {
      enabled: process.env.NOTIFICATION_ENABLED === 'true',
      config: {
        emailEnabled: process.env.EMAIL_ENABLED === 'true',
        smsEnabled: process.env.SMS_ENABLED === 'true'
      }
    },
    security: {
      enabled: process.env.SECURITY_ENABLED === 'true'
    },
    user: {
      enabled: process.env.USER_ENABLED !== 'false' // Enabled by default
    }
  });
  
  await modularApp.initialize();
}

// Example 6: Adding custom middleware to modules
async function example6_customMiddleware() {
  const modularApp = new ModularApp(app, prisma);
  await modularApp.initialize();
  
  // Get middleware from modules
  const securityModule = modularApp.getSecurityModule();
  const authModule = modularApp.getAuthModule();
  
  // Use module middleware in custom routes
  const ipSecurity = securityModule?.getIpSecurityMiddleware();
  const authMiddleware = authModule?.getAuthMiddleware();
  
  app.get('/custom/secure-endpoint', 
    ipSecurity || ((req, res, next) => next()),
    authMiddleware || ((req, res, next) => next()),
    (req, res) => {
      res.json({ message: 'Secure endpoint accessed!' });
    }
  );
}

// Example 7: Health monitoring
async function example7_healthMonitoring() {
  const modularApp = new ModularApp(app, prisma);
  await modularApp.initialize();
  
  // Custom health check endpoint
  app.get('/custom/health', async (req, res) => {
    const health = await modularApp.getModuleRegistry().healthCheck();
    
    // Add custom health checks
    const customHealth = {
      ...health,
      database: await checkDatabaseHealth(),
      externalServices: await checkExternalServices()
    };
    
    res.json(customHealth);
  });
  
  async function checkDatabaseHealth() {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: 'healthy' };
    } catch (error) {
      return { status: 'unhealthy', error: error.message };
    }
  }
  
  async function checkExternalServices() {
    // Check your external services
    return { status: 'healthy' };
  }
}

// Start the server
async function startServer() {
  // Choose which example to run
  await example1_allModules();
  
  app.listen(3000, () => {
    console.log('🚀 Server running on http://localhost:3000');
    console.log('📚 API docs: http://localhost:3000/api-docs');
    console.log('🏥 Health check: http://localhost:3000/api/health');
  });
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

if (require.main === module) {
  startServer().catch(console.error);
}

export { example1_allModules, example2_authAndUserOnly, example3_customConfig };
