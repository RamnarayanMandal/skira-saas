# 🌍 Environment Configuration System - Complete

## 📋 **Overview**

The Skira Backend now features a comprehensive environment configuration system with separate configurations for development, staging, and production environments. This system makes it easy to manage different environments with appropriate settings for each.

## 🏗️ **Architecture**

### **Configuration Files Structure**

```
config/
├── environments/
│   ├── development.env    # Development environment
│   ├── staging.env        # Staging environment
│   └── production.env     # Production environment
├── index.ts               # Main configuration object
├── environment.config.ts  # Environment-specific settings
├── config-manager.ts      # Configuration management class
└── config-cli.ts          # CLI tools

scripts/
└── setup-env.js          # Environment setup script

env.comprehensive          # Complete template with all variables
env.example               # Original example file
```

### **Configuration Hierarchy**

```
Environment Files (config/environments/*.env)
    ↓
Setup Script (scripts/setup-env.js)
    ↓
.env File (copied from environment file)
    ↓
Config Object (src/config/index.ts)
    ↓
Environment Config (src/config/environment.config.ts)
    ↓
Config Manager (src/config/config-manager.ts)
    ↓
Application Usage
```

## 🚀 **Quick Start**

### **1. Set Up Environment**

```bash
# Set up development environment
bun run env:dev

# Set up staging environment
bun run env:staging

# Set up production environment
bun run env:prod

# Get help
bun run env:help
```

### **2. Start Services**

```bash
# Start database and Redis
docker-compose up -d postgres redis

# Run database migrations
bun run db:migrate

# Seed the database
bun run seed

# Start the server
bun run dev
```

### **3. Validate Configuration**

```bash
# Validate current configuration
bun run config:validate

# Check service status
bun run config:services

# Get configuration summary
bun run config:summary
```

## 🌍 **Environment-Specific Configurations**

### **Development Environment** (`development.env`)

**Purpose**: Local development with debugging and testing features

**Key Features**:
- ✅ **Port**: 3000
- ✅ **Database**: Local PostgreSQL
- ✅ **Logging**: Debug level with verbose output
- ✅ **Security**: Relaxed settings for development
- ✅ **Rate Limiting**: Higher limits for testing
- ✅ **Debug Endpoints**: Enabled
- ✅ **Swagger UI**: Enabled
- ✅ **CORS**: Multiple localhost origins

**Configuration Highlights**:
```bash
NODE_ENV=development
PORT=3000
LOG_LEVEL=debug
ENABLE_HTTPS_ONLY=false
RATE_LIMIT_MAX_REQUESTS=1000
ENABLE_DEBUG_ENDPOINTS=true
CORS_ORIGIN=http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173
```

### **Staging Environment** (`staging.env`)

**Purpose**: Pre-production testing with production-like settings

**Key Features**:
- ✅ **Port**: 8080
- ✅ **Database**: Staging database
- ✅ **Logging**: Info level with moderate output
- ✅ **Security**: Moderate settings
- ✅ **Rate Limiting**: Moderate limits
- ✅ **Debug Endpoints**: Enabled for testing
- ✅ **Swagger UI**: Enabled for testing
- ✅ **CORS**: Staging domains

**Configuration Highlights**:
```bash
NODE_ENV=staging
PORT=8080
LOG_LEVEL=info
ENABLE_HTTPS_ONLY=true
RATE_LIMIT_MAX_REQUESTS=500
ENABLE_DEBUG_ENDPOINTS=true
CORS_ORIGIN=https://staging.skira.tech,https://staging-frontend.skira.tech
```

### **Production Environment** (`production.env`)

**Purpose**: Live production environment with strict security

**Key Features**:
- ✅ **Port**: 8080
- ✅ **Database**: Production database
- ✅ **Logging**: Warn level with minimal output
- ✅ **Security**: Strict settings
- ✅ **Rate Limiting**: Strict limits
- ✅ **Debug Endpoints**: Disabled
- ✅ **Swagger UI**: Disabled
- ✅ **CORS**: Production domains only

**Configuration Highlights**:
```bash
NODE_ENV=production
PORT=8080
LOG_LEVEL=warn
ENABLE_HTTPS_ONLY=true
RATE_LIMIT_MAX_REQUESTS=100
ENABLE_DEBUG_ENDPOINTS=false
CORS_ORIGIN=https://skira.tech,https://app.skira.tech,https://admin.skira.tech
```

## 🛠️ **Available Commands**

### **Environment Setup Commands**

```bash
# Set up environments
bun run env:setup          # Interactive setup
bun run env:dev           # Set up development
bun run env:staging       # Set up staging
bun run env:prod          # Set up production
bun run env:help          # Show help
```

### **Configuration Management Commands**

```bash
# Configuration validation and management
bun run config:validate        # Validate configuration
bun run config:summary         # Show configuration summary
bun run config:services        # Check service configurations
bun run config:features        # Show enabled features
bun run config:recommendations # Get recommendations
bun run config:production-ready # Check production readiness
bun run config:env             # Show environment variables
```

## 📝 **Configuration Categories**

### **1. Required Configurations**

These must be set for the application to function:

```bash
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/skira_db

# JWT Authentication
JWT_SECRET=your-super-secret-jwt-key-here
JWT_REFRESH_SECRET=your-super-secret-refresh-jwt-key-here
```

### **2. Optional Configurations**

These enable additional features:

```bash
# SMS Service (MSG91)
MSG91_AUTH_KEY=your-msg91-auth-key
MSG91_TEMPLATE_ID=your-msg91-template-id

# Email Service (SMTP)
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password

# Payment Gateway (Razorpay)
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret_key

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

### **3. Environment-Specific Configurations**

```bash
# Development
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:3000,http://localhost:5173

# Staging
NODE_ENV=staging
PORT=8080
CORS_ORIGIN=https://staging.skira.tech

# Production
NODE_ENV=production
PORT=8080
CORS_ORIGIN=https://skira.tech,https://app.skira.tech
```

## 🔧 **Environment Setup Process**

### **Step-by-Step Setup**

1. **Choose Environment**:
   ```bash
   bun run env:dev      # For development
   bun run env:staging  # For staging
   bun run env:prod     # For production
   ```

2. **Update Configuration**:
   - Edit the `.env` file with your actual values
   - Replace placeholder values with real credentials
   - Ensure database connection details are correct

3. **Start Infrastructure**:
   ```bash
   # Start database and Redis
   docker-compose up -d postgres redis
   
   # Or use your own database
   # Update DATABASE_URL in .env
   ```

4. **Initialize Database**:
   ```bash
   # Generate Prisma client
   bun run db:generate
   
   # Run migrations
   bun run db:migrate
   
   # Seed the database
   bun run seed
   ```

5. **Validate Configuration**:
   ```bash
   # Validate all configurations
   bun run config:validate
   
   # Check service status
   bun run config:services
   ```

6. **Start Application**:
   ```bash
   # Start development server
   bun run dev
   
   # Or start production server
   bun run start:prod
   ```

## 🔍 **Configuration Validation**

### **Automatic Validation**

The system automatically validates:

1. **Required Fields** - Ensures all required configurations are present
2. **Data Types** - Validates port numbers, boolean values, etc.
3. **Ranges** - Checks OTP length, expiry times, rate limits
4. **Environment Consistency** - Ensures environment-specific settings are appropriate

### **Validation Commands**

```bash
# Validate configuration
bun run config:validate

# Check production readiness
bun run config:production-ready

# Get configuration recommendations
bun run config:recommendations
```

## 🎯 **Environment-Specific Features**

### **Development Features**

- ✅ **Debug Logging** - Detailed console output
- ✅ **Swagger UI** - API documentation interface
- ✅ **CORS** - Multiple localhost origins
- ✅ **SQL Logging** - Database query visibility
- ✅ **Error Details** - Full stack traces
- ✅ **Test Routes** - Development-only endpoints
- ✅ **Relaxed Security** - Easier development experience

### **Staging Features**

- ✅ **Production-like** - Same security as production
- ✅ **Debug Features** - Swagger UI, detailed logging
- ✅ **Testing Support** - Debug endpoints enabled
- ✅ **Error Details** - Full error information
- ✅ **Moderate Security** - Balanced for testing

### **Production Features**

- ✅ **Security Headers** - Helmet, CSP, HSTS
- ✅ **Rate Limiting** - API protection
- ✅ **HTTPS Enforcement** - Secure connections
- ✅ **Minimal Logging** - Performance optimized
- ✅ **Error Masking** - Hide sensitive details
- ✅ **Compression** - Response optimization
- ✅ **Strict Security** - Maximum protection

## 🔒 **Security Considerations**

### **Development Security**

- Relaxed settings for easier development
- Debug endpoints enabled
- Verbose logging for troubleshooting
- Local database and services

### **Staging Security**

- Moderate security settings
- Production-like configuration
- Debug features for testing
- Staging database and services

### **Production Security**

- Strict security settings
- HTTPS enforcement
- Rate limiting enabled
- Minimal logging
- Production database and services
- Strong secrets and keys

## 📊 **Monitoring and Debugging**

### **Configuration Summary**

```bash
bun run config:summary
```

Shows:
- Environment name and port
- Service configuration status
- Feature enablement status
- Security settings
- Logging configuration

### **Service Status**

```bash
bun run config:services
```

Shows:
- Database configuration status
- JWT configuration status
- SMS service status
- Email service status
- Payment service status
- OAuth configuration status

### **Environment Variables**

```bash
bun run config:env
```

Shows:
- All environment variables
- Masked sensitive values
- Missing configurations

## 🚀 **Best Practices**

### **1. Environment Management**

- Use different configurations for each environment
- Never commit `.env` files to version control
- Use environment variables in production
- Test configuration in staging before production

### **2. Security**

- Use strong, unique secrets for each environment
- Rotate secrets regularly
- Enable HTTPS in production
- Configure proper CORS origins

### **3. Database**

- Use separate databases for each environment
- Backup production database regularly
- Use connection pooling in production
- Test migrations in staging first

### **4. Services**

- Use test credentials for development
- Use staging credentials for staging
- Use production credentials for production
- Monitor service health

### **5. Monitoring**

- Enable metrics in all environments
- Use different log levels per environment
- Monitor application health
- Set up alerts for production

## 🔄 **Migration Guide**

### **From Old Configuration System**

1. **Set up new environment**:
   ```bash
   bun run env:dev
   ```

2. **Update configuration**:
   - Copy your existing values to the new `.env` file
   - Update any new required configurations

3. **Validate configuration**:
   ```bash
   bun run config:validate
   ```

4. **Test the application**:
   ```bash
   bun run dev
   ```

## 📈 **Performance Considerations**

- Configuration is loaded once at startup
- Environment-specific configs are computed once
- Validation results are cached
- No runtime configuration changes (immutable)

## 🔒 **Security Features**

- Sensitive values are masked in logs
- Environment-specific security settings
- Validation of security-related configurations
- Production readiness checks

---

## ✅ **Status: COMPLETE**

The environment configuration system is now fully implemented with:

- ✅ **Separate environment files** (development, staging, production)
- ✅ **Easy environment setup** (one-command setup)
- ✅ **Comprehensive validation** (automatic validation)
- ✅ **Environment-specific features** (appropriate settings per environment)
- ✅ **Security considerations** (environment-appropriate security)
- ✅ **CLI management tools** (easy configuration management)
- ✅ **Documentation** (comprehensive guides)
- ✅ **Best practices** (security and performance)

**The environment configuration system is now much more manageable and easier to work with for all types of environments! 🚀**
