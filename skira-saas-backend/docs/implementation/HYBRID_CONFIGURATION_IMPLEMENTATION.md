# Hybrid Configuration Implementation

## Overview

The configuration system has been updated to implement a **hybrid approach** that prioritizes local environment variables over AWS Secrets Manager. This provides flexibility for development while maintaining the security benefits of AWS Secrets Manager for production environments.

## How It Works

### 1. Configuration Priority Order

The system follows this priority order when retrieving configuration values:

1. **Local Environment Variables** (`process.env`) - **HIGHEST PRIORITY**
2. **AWS Secrets Manager** - **FALLBACK**

### 2. Key Functions

#### `getConfigValue(key, environment)`

```typescript
async function getConfigValue(key: string, environment: 'development' | 'staging' | 'production' = 'development'): Promise<string>
```

**Behavior:**
- First checks `process.env[key]`
- If found, returns the local value immediately
- If not found, attempts to fetch from AWS Secrets Manager
- Returns empty string if not found in either source

**Example:**
```typescript
// If DATABASE_URL exists in .env file
const dbUrl = await Config.getConfigValue('DATABASE_URL');
// Returns local value, never checks AWS Secrets Manager

// If DATABASE_URL doesn't exist in .env file
const dbUrl = await Config.getConfigValue('DATABASE_URL');
// Checks AWS Secrets Manager and returns that value
```

#### `getAllConfig(environment)`

```typescript
async function getAllConfig(environment: 'development' | 'staging' | 'production' = 'development'): Promise<Record<string, string>>
```

**Behavior:**
- Starts with AWS Secrets Manager configuration as base
- Overrides with any local environment variables
- Creates a merged configuration object
- Falls back to local-only if AWS Secrets Manager fails

**Example:**
```typescript
const config = await Config.getAllConfig('development');
// Returns: AWS Secrets Manager values + local .env overrides
```

### 3. Synchronous Getters

For backward compatibility, the system still provides synchronous getters that only check local environment variables:

```typescript
Config.NODE_ENV        // process.env['NODE_ENV']
Config.PORT            // process.env['PORT']
Config.DATABASE_URL    // process.env['DATABASE_URL']
// ... etc
```

## Usage Scenarios

### Development Environment

```bash
# Local .env file takes precedence
DATABASE_URL=postgresql://localhost:5432/dev_db
JWT_SECRET=local_dev_secret

# These values will be used instead of AWS Secrets Manager
```

### Production Environment

```bash
# Minimal local .env file
NODE_ENV=production
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret

# All other configuration comes from AWS Secrets Manager
```

### Staging Environment

```bash
# Mix of local and AWS values
NODE_ENV=staging
DATABASE_URL=postgresql://staging:5432/staging_db  # Local override
# Other values from AWS Secrets Manager
```

## Benefits

### 1. Development Flexibility
- Developers can override any configuration locally
- No need to update AWS Secrets Manager for development changes
- Faster iteration cycles

### 2. Security Maintained
- Production environments still use AWS Secrets Manager
- Sensitive data not stored in local files
- Centralized secret management

### 3. Fallback Safety
- System continues working if AWS Secrets Manager is unavailable
- Graceful degradation to local-only configuration
- No single point of failure

### 4. Backward Compatibility
- Existing code using synchronous getters continues to work
- Gradual migration path to async configuration
- No breaking changes

## Configuration Examples

### Local Development Setup

```bash
# .env file
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://localhost:5432/skira_dev
JWT_SECRET=dev_secret_key
MSG91_AUTH_KEY=your_msg91_key
MSG91_TEMPLATE_ID=your_template_id

# These values will be used instead of AWS Secrets Manager
```

### Production Setup

```bash
# .env file (minimal)
NODE_ENV=production
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...

# All other configuration from AWS Secrets Manager
```

### Hybrid Setup

```bash
# .env file
NODE_ENV=staging
DATABASE_URL=postgresql://staging:5432/skira_staging  # Local override
JWT_SECRET=staging_secret  # Local override

# Other values from AWS Secrets Manager
```

## Migration Guide

### From Local-Only Configuration

1. **Keep existing .env files** - they will continue to work
2. **Optionally move some values to AWS Secrets Manager**:
   ```bash
   bun run secrets:init
   bun run secrets:update development
   ```
3. **Remove sensitive values from .env** (optional)

### From AWS-Only Configuration

1. **Create local .env file** with development overrides
2. **Keep AWS Secrets Manager** for production values
3. **Test hybrid approach** in development

## CLI Commands

### Environment Management
```bash
bun run env:setup development    # Copy development.env to .env
bun run env:setup staging       # Copy staging.env to .env
bun run env:setup production    # Copy production.env to .env
```

### AWS Secrets Manager
```bash
bun run secrets:init            # Initialize all environments
bun run secrets:validate        # Validate all secrets
bun run secrets:list            # List all secrets
bun run secrets:update dev      # Update development secrets
```

## Best Practices

### 1. Development
- Use local `.env` files for development-specific values
- Keep sensitive data in AWS Secrets Manager
- Use `bun run env:setup development` for consistent setup

### 2. Staging
- Use minimal local overrides for staging-specific values
- Keep most configuration in AWS Secrets Manager
- Test the hybrid approach before production

### 3. Production
- Use minimal local `.env` file
- Store all sensitive data in AWS Secrets Manager
- Use IAM roles instead of access keys when possible

### 4. Security
- Never commit `.env` files to version control
- Use different AWS Secrets Manager secrets for each environment
- Rotate secrets regularly
- Use least-privilege IAM policies

## Troubleshooting

### Common Issues

1. **Configuration not found**
   - Check if value exists in local `.env` file
   - Verify AWS Secrets Manager has the value
   - Check AWS credentials and permissions

2. **AWS Secrets Manager errors**
   - Verify AWS credentials
   - Check IAM permissions
   - Ensure secrets exist in AWS Secrets Manager

3. **Local values not taking precedence**
   - Verify `.env` file is loaded
   - Check for typos in environment variable names
   - Ensure no caching issues

### Debug Commands

```bash
# Check current configuration
bun run config:summary

# Validate configuration
bun run config:validate

# List AWS secrets
bun run secrets:list

# Test configuration loading
bun run config:env
```

## Conclusion

The hybrid configuration approach provides the best of both worlds:
- **Flexibility** for development with local overrides
- **Security** for production with AWS Secrets Manager
- **Reliability** with fallback mechanisms
- **Compatibility** with existing code

This implementation allows teams to work efficiently in development while maintaining enterprise-grade security in production environments.
