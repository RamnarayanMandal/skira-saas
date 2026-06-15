# Environment Configuration Guide

This guide explains how to configure your development and production environments for the Skira Frontend Web Application.

## Quick Start

1. **Run the setup wizard:**

   ```bash
   npm run setup:env
   ```

2. **Start development:**

   ```bash
   npm run dev
   ```

## Environment Files

### `.env.example`

Template file with all available configuration options. Use this as a reference for setting up your environment files.

### `.env.development`

Development-specific configurations with optimized settings for local development:

- Debug mode enabled
- Hot reload enabled
- Relaxed security settings
- Verbose logging
- Mock API support

### `.env.production`

Production-optimized configurations:

- Security features enabled
- Performance optimizations
- Error tracking
- Monitoring enabled
- Minimized logging

### `.env.local`

Personal overrides for local development. This file is gitignored and should contain:

- Personal API keys
- Local database connections
- Custom feature flags
- Development preferences

## Configuration Categories

### App Configuration

- `VITE_APP_NAME`: Application name
- `VITE_APP_VERSION`: Application version
- `VITE_APP_ENV`: Environment (development/production/staging)
- `VITE_APP_DOMAIN`: Application domain
- `VITE_APP_CDN_URL`: CDN URL for assets

### API Configuration

- `VITE_API_BASE_URL`: Backend API base URL
- `VITE_API_TIMEOUT`: Request timeout in milliseconds
- `VITE_API_RETRY_ATTEMPTS`: Number of retry attempts
- `VITE_API_RETRY_DELAY`: Delay between retries
- `VITE_API_RATE_LIMIT`: Rate limiting configuration

### WebSocket Configuration

- `VITE_WS_URL`: WebSocket server URL
- `VITE_WS_RECONNECT_ATTEMPTS`: Reconnection attempts
- `VITE_WS_RECONNECT_DELAY`: Reconnection delay
- `VITE_WS_HEARTBEAT_INTERVAL`: Heartbeat interval

### Feature Flags

Control which features are enabled/disabled:

- `VITE_FEATURE_DASHBOARD`: Dashboard feature
- `VITE_FEATURE_ANALYTICS`: Analytics feature
- `VITE_FEATURE_WEBHOOKS`: Webhooks feature
- `VITE_FEATURE_API_KEYS`: API keys management
- `VITE_FEATURE_REALTIME`: Real-time updates
- `VITE_FEATURE_NOTIFICATIONS`: Push notifications

### Security Configuration

- `VITE_SECURITY_CSP`: Content Security Policy
- `VITE_SECURITY_HSTS`: HTTP Strict Transport Security
- `VITE_SECURITY_CSRF_PROTECTION`: CSRF protection
- `VITE_SECURITY_SRI`: Subresource Integrity
- `VITE_SECURITY_ALLOWED_ORIGINS`: Allowed origins

### Development Configuration

- `VITE_DEV_PORT`: Development server port
- `VITE_DEV_HOST`: Development server host
- `VITE_DEV_OPEN_BROWSER`: Auto-open browser
- `VITE_DEV_HOT_RELOAD`: Hot module replacement
- `VITE_DEV_SOURCE_MAP`: Source maps generation
- `VITE_DEV_MOCK_API`: Enable API mocking
- `VITE_DEV_DEBUG_MODE`: Debug mode
- `VITE_DEV_ERROR_OVERLAY`: Error overlay

### Performance Configuration

- `VITE_PERF_COMPRESSION`: Enable compression
- `VITE_PERF_CACHING`: Enable caching
- `VITE_PERF_PREFETCHING`: Enable prefetching
- `VITE_PERF_LAZY_LOADING`: Enable lazy loading
- `VITE_PERF_BUNDLE_ANALYZER`: Bundle analysis
- `VITE_PERF_CACHE_DURATION`: Cache duration
- `VITE_PERF_CACHE_SIZE_LIMIT`: Cache size limit

### Logging Configuration

- `VITE_LOG_LEVEL`: Logging level (debug/info/warn/error)
- `VITE_LOG_API_REQUESTS`: Log API requests
- `VITE_LOG_WEBSOCKET`: Log WebSocket events
- `VITE_LOG_ERRORS`: Log errors
- `VITE_LOG_PERFORMANCE`: Log performance metrics

### Monitoring Configuration

- `VITE_MONITORING_ANALYTICS`: Analytics tracking
- `VITE_MONITORING_ERROR_TRACKING`: Error tracking
- `VITE_MONITORING_PERFORMANCE`: Performance monitoring
- `VITE_MONITORING_SAMPLE_RATE`: Monitoring sample rate

## Environment Setup Scripts

### Interactive Setup

```bash
npm run setup:env
```

Runs an interactive wizard to configure your environment.

### Development Setup

```bash
npm run setup:dev
```

Sets up development environment and installs dependencies.

### Environment Validation

```bash
npm run check:env
```

Validates that all required environment variables are set.

## Best Practices

### Development

1. **Use `.env.local` for personal settings** - Never commit this file
2. **Enable debug mode** - Set `VITE_DEV_DEBUG_MODE=true`
3. **Use mock API during development** - Set `VITE_DEV_MOCK_API=true`
4. **Enable hot reload** - Set `VITE_DEV_HOT_RELOAD=true`
5. **Use source maps** - Set `VITE_DEV_SOURCE_MAP=true`

### Production

1. **Disable debug features** - Set `VITE_DEV_DEBUG_MODE=false`
2. **Enable security headers** - Configure CSP, HSTS, SRI
3. **Enable monitoring** - Set up error tracking and analytics
4. **Optimize performance** - Enable compression, caching, lazy loading
5. **Use production API endpoints** - Set proper `VITE_API_BASE_URL`

### Security

1. **Never commit sensitive data** - Use `.env.local` or environment-specific files
2. **Use HTTPS in production** - Ensure all URLs use HTTPS
3. **Configure CORS properly** - Set appropriate allowed origins
4. **Enable security headers** - Use CSP, HSTS, and SRI
5. **Rotate API keys regularly** - Update keys periodically

## Troubleshooting

### Common Issues

**Environment variables not loading:**

- Check file naming (must start with `VITE_`)
- Ensure files are in the root directory
- Restart the development server

**API calls failing:**

- Verify `VITE_API_BASE_URL` is correct
- Check CORS configuration
- Ensure API server is running

**WebSocket connection issues:**

- Verify `VITE_WS_URL` is correct
- Check firewall/proxy settings
- Ensure WebSocket server is running

**Build failures:**

- Run `npm run type-check` to check TypeScript errors
- Verify all required environment variables are set
- Check for missing dependencies

### Environment Validation

The application includes automatic environment validation:

```typescript
import { config } from "@/config/environment";

// Check if all required variables are set
const isValid = config.validate();
if (!isValid) {
  console.error("Environment configuration is invalid");
}
```

### Debug Tools

Access configuration at runtime:

```typescript
import { devUtils } from "@/config/development";

// Get environment info
console.log(devUtils.getEnvInfo());

// Check feature flags
if (devUtils.isFeatureEnabled("dashboard")) {
  // Dashboard is enabled
}
```

## Advanced Configuration

### Custom Environment Loading

```typescript
import { config } from "@/config/environment";

// Override configuration at runtime
config.set("api.baseUrl", "https://custom-api.com");

// Get typed configuration
const apiUrl = config.getTyped<string>("api.baseUrl");
```

### Feature Flag Management

```typescript
import { devConfig } from "@/config/development";

// Toggle features in development
devConfig.updateFeature("analytics", false);

// Export/import configuration
const configJson = devConfig.exportConfig();
devConfig.importConfig(configJson);
```

### Production Readiness Check

```typescript
import { prodUtils } from "@/config/production";

// Check if ready for production
const readiness = prodUtils.checkReadiness();
console.log("Production ready:", readiness.ready);
```

## Environment Variables Reference

See `.env.example` for a complete list of all available environment variables with their descriptions and default values.

## Support

For additional help with environment configuration:

1. Check the `.env.example` file for available options
2. Run the setup wizard: `npm run setup:env`
3. Review the configuration files in `src/config/`
4. Check the application logs for configuration errors
