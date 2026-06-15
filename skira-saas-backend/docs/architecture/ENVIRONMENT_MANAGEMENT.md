# 🌍 Environment Management System

## Overview

A comprehensive development vs production environment management system that optimizes configurations, middleware, and features based on the deployment environment.

## 📁 Configuration Structure

```
src/config/
├── index.ts              # Base configuration with environment variables
├── environment.config.ts # Environment-specific configurations
├── middleware.config.ts  # Environment-aware middleware setup
└── logging.config.ts     # Environment-aware logging configuration
```

## 🎯 Environment Configurations

### 🛠️ Development Environment
**Optimized for**: Debugging, development speed, detailed logging

```typescript
// Features enabled in development:
- ✅ Detailed request/response logging with body content
- ✅ Pretty-printed JSON logs for readability
- ✅ Swagger UI for API testing
- ✅ SQL query logging for debugging
- ✅ Full error stack traces
- ✅ Relaxed CORS policies
- ✅ Rate limiting disabled for testing
- ✅ Large request body limits (50MB)
- ✅ Extended request timeouts (30s)
- ✅ Debug endpoints enabled
```

### 🏭 Production Environment
**Optimized for**: Security, performance, reliability

```typescript
// Features enabled in production:
- ✅ Structured JSON logging for log aggregation
- ✅ HTTPS enforcement with HSTS
- ✅ Strict rate limiting
- ✅ IP filtering and security headers
- ✅ Error details hidden from users
- ✅ Compression enabled
- ✅ Swagger UI disabled
- ✅ Optimized database connection pooling
- ✅ Short request timeouts (10s)
- ✅ Debug endpoints disabled
```

### 🧪 Staging Environment
**Optimized for**: Production-like testing with debugging capabilities

```typescript
// Features enabled in staging:
- ✅ Production security settings
- ✅ Debug logging with pretty printing
- ✅ Swagger UI enabled for testing
- ✅ Error details exposed for debugging
- ✅ Rate limiting disabled for testing
- ✅ SQL query logging enabled
```

### 🧪 Test Environment
**Optimized for**: Automated testing and CI/CD

```typescript
// Features enabled in testing:
- ✅ Minimal logging (errors only)
- ✅ All security features disabled
- ✅ Unlimited CORS
- ✅ Fast timeouts (5s)
- ✅ Small connection pools
- ✅ Test data seeding enabled
```

## 🔧 Key Features

### 🛡️ Environment-Aware Security

#### Development
```typescript
{
  enforceHTTPS: false,        // Allow HTTP for localhost
  enableRateLimiting: false,  // No rate limits for testing
  enableIPFiltering: false,   // Allow all IPs
  sessionSecurity: {
    secure: false,            // Allow non-HTTPS cookies
    sameSite: 'lax'          // Relaxed cookie policy
  }
}
```

#### Production
```typescript
{
  enforceHTTPS: true,         // Force HTTPS
  enableRateLimiting: true,   // Strict rate limits
  enableIPFiltering: true,    // IP whitelist/blacklist
  sessionSecurity: {
    secure: true,             // HTTPS-only cookies
    sameSite: 'strict'        // Strict cookie policy
  }
}
```

### 📊 Environment-Aware Logging

#### Development
```typescript
{
  level: 'debug',             // Verbose logging
  enablePrettyPrint: true,    // Human-readable logs
  logSqlQueries: true,        // Database query logging
  enableErrorStackTrace: true // Full error details
}
```

#### Production
```typescript
{
  level: 'info',              // Essential logs only
  enablePrettyPrint: false,   // JSON for log aggregation
  logSqlQueries: false,       // No query logging for performance
  enableErrorStackTrace: false // Hide sensitive stack traces
}
```

### 🚀 Environment-Aware Performance

#### Development
```typescript
{
  enableCompression: false,   // Disabled for easier debugging
  enableCaching: false,       // Fresh data for development
  requestTimeout: 30000,      // Long timeout for debugging
  bodyLimit: '50mb'          // Large uploads for testing
}
```

#### Production
```typescript
{
  enableCompression: true,    // Gzip compression enabled
  enableCaching: true,        // Aggressive caching
  requestTimeout: 10000,      // Fast timeout for performance
  bodyLimit: '10mb'          // Reasonable upload limits
}
```

## 🔄 Usage Examples

### Basic Setup
```typescript
import { configureAllMiddlewares } from './config/middleware.config';
import { envConfig } from './config/environment.config';

const app = express();

// Configure all middlewares based on environment
configureAllMiddlewares(app);

// Check current environment
if (envConfig.features.enableAPIDocumentation) {
  app.use('/api-docs', swaggerUi.serve);
}
```

### Environment Checks
```typescript
import { isDevelopment, isProduction, isStaging } from './config/environment.config';

if (isDevelopment()) {
  console.log('🛠️ Running in development mode');
  // Enable development features
}

if (isProduction()) {
  console.log('🏭 Running in production mode');
  // Enable production optimizations
}
```

### Conditional Feature Enabling
```typescript
// Only enable expensive debugging in development
if (envConfig.logging.logSqlQueries) {
  prisma.$use(queryLoggingMiddleware);
}

// Only enable Swagger in non-production
if (envConfig.features.enableAPIDocumentation) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

// Only enable debug endpoints in development/staging
if (envConfig.features.enableDebugEndpoints) {
  app.use('/debug', debugRouter);
}
```

## 🎛️ Configuration Options

### Middleware Configuration
- **enableRequestLogging**: Enable/disable request logging
- **enableBodyLogging**: Log request/response bodies
- **enableHeaderLogging**: Log HTTP headers
- **enableSwaggerUI**: Enable Swagger documentation
- **enableCORS**: Configure CORS policies
- **corsOrigins**: Allowed CORS origins

### Security Configuration
- **enforceHTTPS**: Force HTTPS redirects
- **enableCSP**: Content Security Policy headers
- **enableHSTS**: HTTP Strict Transport Security
- **enableIPFiltering**: IP whitelist/blacklist
- **enableRateLimiting**: Request rate limiting
- **sessionSecurity**: Cookie security settings

### Logging Configuration
- **level**: Log level (trace/debug/info/warn/error/fatal)
- **enablePrettyPrint**: Human vs JSON formatting
- **enableFileLogging**: Log to files
- **enableMetrics**: Performance metrics
- **slowRequestThreshold**: Slow request detection
- **logSensitiveData**: Log sensitive information

### Performance Configuration
- **enableCompression**: Gzip compression
- **enableCaching**: Response caching
- **requestTimeout**: Request timeout limits
- **bodyLimit**: Request body size limits
- **connectionPoolSize**: Database connections

## 🔍 Environment Detection

The system automatically detects the environment based on `NODE_ENV`:

```typescript
// Environment mapping
NODE_ENV=development → developmentConfig
NODE_ENV=production  → productionConfig
NODE_ENV=staging     → stagingConfig
NODE_ENV=test        → testConfig
```

## 📈 Benefits

### 🛠️ Development Benefits
- **Fast Development**: No rate limiting, large timeouts
- **Easy Debugging**: Detailed logs, pretty printing
- **Flexible Testing**: Relaxed security, Swagger UI
- **Quick Iteration**: No caching, fresh data

### 🏭 Production Benefits
- **Enhanced Security**: HTTPS enforcement, rate limiting
- **Optimized Performance**: Compression, caching, timeouts
- **Reliable Monitoring**: Structured logs, metrics
- **Error Protection**: Hidden stack traces, sanitized responses

### 🧪 Testing Benefits
- **Fast Execution**: Minimal logging, no security overhead
- **Isolated Testing**: Small connection pools, test data
- **Reliable Results**: Consistent configuration across tests

## 🚀 Deployment Ready

The environment management system ensures that your application is optimized for each deployment stage:

1. **Development**: Fast, debuggable, feature-rich
2. **Staging**: Production-like with debugging enabled
3. **Production**: Secure, performant, reliable
4. **Testing**: Fast, isolated, consistent

This creates a seamless development-to-production pipeline with environment-appropriate configurations! 🎉
