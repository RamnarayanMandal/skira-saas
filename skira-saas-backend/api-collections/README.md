# Skira Enterprise API Collections

This directory contains all API documentation and testing collections for the Skira Enterprise Backend platform.

## 📁 Directory Structure

```
api-collections/
├── postman/                    # Postman Collections
│   ├── skira-enterprise-complete-v3.json     # 🔥 LATEST: Complete Enterprise API (63 endpoints)
│   ├── skira-enterprise-basic-v2.json        # Basic API Collection (Legacy)
│   ├── skira-api-comprehensive-v1.json       # Comprehensive API Collection
│   └── skira-enterprise-full-v1.json         # Enterprise Full Collection
├── environments/               # Environment Configurations
│   ├── development.json        # Development Environment Variables
│   ├── production.json         # Production Environment Variables
│   └── staging.json           # Staging Environment (if needed)
└── legacy/                    # Legacy/Backup Collections
    ├── skira-enterprise-backup.json
    ├── enterprise-payment-system.json
    ├── skira-enterprise-environment.json
    └── skira-enterprise-frontend-integration.json
```

## 🚀 Current Recommended Collection

**Use: `postman/skira-enterprise-complete-v3.json`**

This is the most complete and up-to-date collection containing all enterprise features:

### ✅ Complete System Coverage (63 Endpoints)

1. **🔑 Authentication** (3 endpoints)
   - OTP Generation & Verification
   - Health Check

2. **👤 Users** (2 endpoints)
   - Profile Management
   - User Preferences

3. **📨 Notifications** (2 endpoints)
   - SMS Sending with Templates
   - Delivery History

4. **🔄 Workflow Automation Engine** (8 endpoints)
   - Complete CRUD for workflows
   - Execution tracking and analytics
   - Manual workflow execution

5. **🔑 API Key Management** (9 endpoints)
   - Enterprise-grade lifecycle management
   - IP whitelisting and security
   - Usage analytics and rotation

6. **🔗 Webhook Management** (7 endpoints)
   - External integration system
   - Delivery tracking and testing
   - Retry mechanisms

7. **📊 Analytics & Metrics** (6 endpoints)
   - Real-time system metrics
   - Usage analytics across all services
   - Error tracking and monitoring

8. **🏢 Organization Management** (7 endpoints)
   - Multi-tenant organization system
   - Member roles and permissions
   - Enterprise settings

9. **🚀 Developer Onboarding** (5 endpoints)
   - Guided setup workflows
   - Integration guides
   - Sample code generation

10. **📱 SMS Template Management** (7 endpoints)
    - Dynamic template system
    - A/B testing capabilities
    - Preview and testing features

11. **💳 Subscription Management** (8 endpoints)
    - Razorpay integration
    - Plan management and billing
    - Invoice generation

## 🛠️ Setup Instructions

### Import to Postman

1. **Import Collection:**
   ```bash
   # Import the main collection
   File → Import → Choose: postman/skira-enterprise-complete-v3.json
   ```

2. **Import Environment:**
   ```bash
   # For development
   File → Import → Choose: environments/development.json
   
   # For production
   File → Import → Choose: environments/production.json
   ```

3. **Configure Variables:**
   - Set `baseUrl` to your API endpoint
   - Configure authentication tokens
   - Update any environment-specific values

### Environment Variables

| Variable | Development | Production | Description |
|----------|-------------|------------|-------------|
| `baseUrl` | `http://localhost:3000/api/v1` | `https://api.skira.com/v1` | API Base URL |
| `accessToken` | `(set after login)` | `(set after login)` | JWT Access Token |
| `refreshToken` | `(set after login)` | `(set after login)` | JWT Refresh Token |
| `mobileNumber` | `+1234567890` | `(your number)` | Test Mobile Number |

## 📋 Testing Workflow

### 1. Authentication Flow
```
1. Generate OTP → /auth/otp/generate
2. Verify OTP → /auth/otp/verify (saves tokens automatically)
3. Use authenticated endpoints with stored tokens
```

### 2. Enterprise Features Testing
```
1. Create Organization → /organizations
2. Setup API Keys → /api-keys
3. Configure Webhooks → /webhooks
4. Create Workflows → /workflows
5. Setup SMS Templates → /sms-templates
6. Test Subscription Management → /subscriptions
```

### 3. Analytics & Monitoring
```
1. View Real-time Metrics → /analytics/realtime
2. Check API Usage → /analytics/api-usage
3. Monitor Workflow Performance → /analytics/workflows
4. Review Error Analytics → /analytics/errors
```

## 🔄 Version History

| Version | File | Description | Date |
|---------|------|-------------|------|
| **v3.0** | `skira-enterprise-complete-v3.json` | **CURRENT**: Complete enterprise system with 63 endpoints | 2025-08-14 |
| v2.0 | `skira-enterprise-basic-v2.json` | Basic API collection (5 sections) | Previous |
| v1.0 | `skira-api-comprehensive-v1.json` | Initial comprehensive collection | Previous |

## 🆘 Troubleshooting

### Common Issues

1. **Authentication Errors:**
   - Ensure tokens are properly set in environment
   - Check token expiration
   - Verify OTP generation/verification flow

2. **Rate Limiting:**
   - OTP generation: 5 requests per 15 minutes
   - OTP verification: 10 requests per 15 minutes
   - API calls: Check your API key limits

3. **Environment Issues:**
   - Verify `baseUrl` is correct for your environment
   - Check if API server is running
   - Confirm environment variables are properly configured

### Support

For issues with API collections:
1. Check the legacy folder for backup collections
2. Verify your API endpoints match the collection
3. Test with development environment first
4. Review server logs for detailed error information

## 📝 Notes

- Always use the latest version (`v3.0`) for new integrations
- Legacy collections are kept for backward compatibility
- Environment files contain sensitive placeholders - update with real values
- Collections include automatic token management where possible

---

**Last Updated:** August 14, 2025  
**Maintained By:** Skira Development Team
