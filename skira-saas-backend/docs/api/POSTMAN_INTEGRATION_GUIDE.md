# Skira Enterprise API - Postman Integration Guide

## 📋 Overview

This guide provides complete Postman collections and environments for testing and integrating with the Skira Enterprise Backend API. The collection includes all enterprise features including authentication, organizations, notifications, security, analytics, and more.

## 📦 Files Included

### Postman Collections
- **`Skira_Enterprise_API_Complete.postman_collection.json`** - Complete API collection with all endpoints

### Postman Environments
- **`Skira_Enterprise_Development.postman_environment.json`** - Development environment (localhost:3000)
- **`Skira_Enterprise_Production.postman_environment.json`** - Production environment template

## 🚀 Quick Start

### 1. Import into Postman

1. **Import Collection:**
   - Open Postman
   - Click "Import" button
   - Drag and drop `Skira_Enterprise_API_Complete.postman_collection.json`

2. **Import Environment:**
   - Import `Skira_Enterprise_Development.postman_environment.json`
   - Select the environment in Postman (top-right dropdown)

### 2. Configure Environment Variables

Update these variables in your Postman environment:

```json
{
  "baseUrl": "http://localhost:3000",           // Your server URL
  "apiBaseUrl": "http://localhost:3000/api/v1", // API base URL
  "mobileNumber": "+1234567890",                // Test mobile number
  "otpCode": "123456"                           // Test OTP (dev mode)
}
```

### 3. Authentication Flow

**Step 1: Generate OTP**
```
POST {{apiBaseUrl}}/auth/generate-otp
{
  "mobileNumber": "{{mobileNumber}}"
}
```

**Step 2: Verify OTP & Login**
```
POST {{apiBaseUrl}}/auth/verify-otp
{
  "mobileNumber": "{{mobileNumber}}",
  "otpCode": "{{otpCode}}"
}
```

> 🔐 **Auto-Token Storage**: The collection automatically stores JWT tokens after successful login.

## 📂 Collection Structure

### 🏥 System Health & Monitoring
- **Basic Health Check** - Simple health status
- **Readiness Probe** - Kubernetes readiness
- **Liveness Probe** - Kubernetes liveness
- **Detailed Health Status** - Comprehensive health info
- **Performance Metrics** - System performance data

### 🔑 Authentication & OTP
- **Generate OTP** - Send OTP to mobile
- **Verify OTP & Login** - Login with OTP verification
- **Refresh Token** - Refresh access token
- **Logout** - Invalidate session

### 🏢 Organizations
- **Create Organization** - Multi-tenant organization setup
- **Get Organizations** - List with pagination
- **Get Organization by ID** - Specific org details
- **Update Organization** - Modify org information

### 🔐 API Keys
- **Create API Key** - Generate programmatic access keys
- **List API Keys** - View all API keys
- **Test API Key Authentication** - Validate API key usage

### 👤 User Management
- **Get User Profile** - Current user information
- **Update User Profile** - Modify user details
- **Get User Settings** - Notification preferences

### 📧 Notifications
- **Send SMS Notification** - Direct SMS sending
- **Send Email Notification** - Direct email sending
- **Get Notification History** - Delivery logs with filtering
- **Get Notification Status** - Individual message status

### 📱 SMS Templates
- **Create SMS Template** - Template with variables
- **Send Template SMS** - Use template with substitution
- **List SMS Templates** - Available templates

### 🔒 Security & Audit
- **Get Security Dashboard** - Threat analytics
- **Get Audit Logs** - Security event logs
- **Block IP Address** - Security blocking
- **Security Health Check** - Security service status

### 📊 Analytics & Metrics
- **Get Analytics Dashboard** - Key performance metrics
- **Get Usage Statistics** - Time-based usage data
- **Get Real-time Metrics** - Live performance data

### 🔗 Webhooks
- **Create Webhook** - External integration setup
- **List Webhooks** - Configured webhooks
- **Test Webhook** - Send test events

### 🔄 Workflows
- **Create Workflow** - Automation setup
- **List Workflows** - Available workflows
- **Execute Workflow** - Manual workflow trigger

### 💳 Subscriptions & Payments
- **Get Subscription Plans** - Available plans
- **Create Subscription** - Razorpay integration
- **Get Current Subscription** - User subscription details
- **Get Billing History** - Payment history

### 🎯 Developer Onboarding
- **Start Onboarding** - Begin developer setup
- **Get Onboarding Status** - Progress tracking
- **Complete Setup Step** - Mark steps complete

## 🔐 Authentication Methods

### 1. JWT Bearer Token (Recommended)
```http
Authorization: Bearer {{accessToken}}
```
- Automatically set after login
- Auto-refreshed by collection scripts

### 2. API Key Authentication
```http
x-api-key: {{apiKey}}
```
- For programmatic access
- Create via API Keys endpoints

## 🧪 Testing Features

### Automated Tests
Each request includes automated tests:

```javascript
// Response time validation
pm.test('Response time is reasonable', function () {
    pm.expect(pm.response.responseTime).to.be.below(5000);
});

// JSON format validation
pm.test('Response is JSON format', function () {
    pm.response.to.be.json;
});

// Success status validation
pm.test('Status code is 200', function () {
    pm.response.to.have.status(200);
});
```

### Token Management
- **Auto-extraction** of JWT tokens after login
- **Auto-storage** in environment variables
- **Auto-refresh** when tokens expire

### Variable Chaining
- Organization ID stored after creation
- User ID stored after login
- API keys stored after generation

## 🌍 Environment Configuration

### Development Environment
```json
{
  "baseUrl": "http://localhost:3000",
  "apiBaseUrl": "http://localhost:3000/api/v1"
}
```

### Production Environment
```json
{
  "baseUrl": "https://api.your-domain.com",
  "apiBaseUrl": "https://api.your-domain.com/api/v1"
}
```

### Staging Environment
```json
{
  "baseUrl": "https://staging-api.your-domain.com",
  "apiBaseUrl": "https://staging-api.your-domain.com/api/v1"
}
```

## 🔄 Common Workflows

### 1. Complete Authentication Flow
1. **Generate OTP** → `POST /auth/generate-otp`
2. **Verify & Login** → `POST /auth/verify-otp`
3. **Access Protected Resources** → Use stored `{{accessToken}}`

### 2. Organization Setup
1. **Login** → Get authentication
2. **Create Organization** → `POST /organizations`
3. **Update Organization** → `PUT /organizations/{{organizationId}}`

### 3. API Key Integration
1. **Login** → Get authentication
2. **Create API Key** → `POST /api-keys`
3. **Test API Access** → Use `x-api-key` header

### 4. Notification Workflow
1. **Create SMS Template** → `POST /sms-templates`
2. **Send Template SMS** → `POST /sms-templates/send`
3. **Check Status** → `GET /notifications/status/{{notificationId}}`

### 5. Security Monitoring
1. **Check Security Dashboard** → `GET /security/dashboard`
2. **Review Audit Logs** → `GET /security/audit-logs`
3. **Monitor Health** → `GET /health/detailed`

## 🐛 Troubleshooting

### Common Issues

**1. Authentication Failures**
- Ensure correct mobile number format (+country code)
- Check OTP code (use "123456" in development)
- Verify token is not expired

**2. Environment Variables**
- Check environment is selected (top-right in Postman)
- Verify base URLs are correct
- Ensure variables are properly set

**3. CORS Issues**
- Development server allows localhost origins
- Check CORS configuration for production

**4. Rate Limiting**
- Rate limiting disabled in development
- Production has rate limits per endpoint

### Debug Steps

1. **Check Environment**: Verify correct environment selected
2. **Check Variables**: Ensure all required variables are set
3. **Check Logs**: Review Postman console for errors
4. **Check Server**: Verify server is running on correct port
5. **Check Headers**: Ensure correct Content-Type and Authorization

## 📈 Performance Testing

### Load Testing with Postman
1. Use **Collection Runner** for sequential tests
2. Use **Newman** for CLI automation
3. Monitor response times in test results
4. Check health endpoints during load

### Example Newman Command
```bash
newman run Skira_Enterprise_API_Complete.postman_collection.json \
  -e Skira_Enterprise_Development.postman_environment.json \
  --iteration-count 10 \
  --delay-request 1000
```

## 🔗 Related Documentation

- **API Documentation**: http://localhost:3000/api-docs
- **Health Endpoints**: http://localhost:3000/health
- **Enterprise Architecture**: `/docs/enterprise/`
- **Security Guide**: `/docs/security/`

## 📞 Support

For API integration support:
- Check server logs for detailed error messages
- Review Swagger documentation at `/api-docs`
- Verify environment configuration
- Test with simple health check first

---

## 🎯 Quick Test Checklist

- [ ] Import collection and environment
- [ ] Set correct base URLs
- [ ] Test health check endpoint
- [ ] Complete authentication flow
- [ ] Create organization
- [ ] Generate API key
- [ ] Send test notification
- [ ] Check security dashboard
- [ ] Verify webhook functionality

**Happy API Testing! 🚀**
