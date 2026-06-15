# 🚀 Skira Enterprise Backend API v2.1 - Postman Collections

## 📋 Overview

This comprehensive Postman collection provides complete frontend integration
capabilities for the Skira Enterprise Backend API v2.1. It includes all
available endpoints with proper authentication, request examples, automated
token management, and the new payment & subscription features.

## 🆕 What's New in v2.1

### 💳 Payment & Subscription Features

- **Payment Processing**: Razorpay integration for Indian market
- **Subscription Management**: Flexible billing cycles and plan management
- **Cost Calculator**: Real-time pricing with taxes and discounts
- **Coupon System**: Discount validation and management
- **Payment Verification**: Secure payment signature validation

### 📦 Collection Files

| File                                                         | Description                                       | Version |
| ------------------------------------------------------------ | ------------------------------------------------- | ------- |
| `Skira-Enterprise-API-Complete-v2.1.postman_collection.json` | **NEW** Enhanced collection with payment features | v2.1    |
| `Skira-Enterprise-Environment-v2.1.postman_environment.json` | **NEW** Environment variables for v2.1            | v2.1    |
| `Skira-Enterprise-API-Complete.postman_collection.json`      | Legacy collection                                 | v2.0    |
| `environment.json`                                           | Legacy environment                                | v2.0    |

## 🔧 Quick Setup

### 1. Import v2.1 Collection (Recommended)

1. Open Postman
2. Click **Import** button
3. Select `Skira-Enterprise-API-Complete-v2.1.postman_collection.json`
4. Also import `Skira-Enterprise-Environment-v2.1.postman_environment.json`
5. Set the environment to "Skira Enterprise API Environment v2.1"

### 2. Configure Environment Variables

The v2.1 collection uses the following variables:

| Variable           | Description          | Auto-Set | Example                             |
| ------------------ | -------------------- | -------- | ----------------------------------- |
| `baseUrl`          | API base URL         | ✅       | `https://devapi.skaira.tech/api/v1` |
| `accessToken`      | JWT access token     | ✅       | Auto-set after OTP verification     |
| `refreshToken`     | JWT refresh token    | ✅       | Auto-set after OTP verification     |
| `organizationId`   | Current org ID       | ✅       | Auto-set from organization list     |
| `userId`           | Current user ID      | ✅       | Auto-set after authentication       |
| `paymentSessionId` | Payment session ID   | ✅       | Auto-set during payment flow        |
| `subscriptionId`   | Current subscription | ✅       | Auto-set after subscription         |
| `razorpayOrderId`  | Razorpay order ID    | ✅       | Auto-set during payment             |

### 3. Environment Options

```javascript
// Available base URLs
Local Development: http://localhost:3000/api/v1
Development: https://devapi.skaira.tech/api/v1
Staging: https://staging-api.skaira.tech/api/v1
Production: https://api.skaira.tech/api/v1
```

## 📚 Collection Structure (v2.1)

### 🔐 Authentication

- **Generate OTP** - Request verification code for mobile number
- **Verify OTP** - Validate OTP and receive JWT tokens (auto-saved)
- **Refresh Token** - Renew access token when expired

### 💳 Payment Processing (NEW)

- **Calculate Cost** - Get pricing with taxes, discounts, and regional
  calculations
- **Create Payment Session** - Initialize secure Razorpay payment session
- **Verify Payment** - Validate payment signature and activate subscription

### � Subscription Management (ENHANCED)

- **Get Available Plans** - Retrieve all subscription plans with pricing
- **Get Current Subscription** - View active subscription details and usage
- **Upgrade Subscription** - Change to higher tier plan with prorated billing
- **Cancel Subscription** - End subscription with optional immediate
  cancellation
- **Validate Coupon** - Check coupon validity and discount amount

### 🏢 Organization Management

- **Create Organization** - Set up new enterprise workspace
- **Get Organizations** - List user's organizations with role information

### 🔑 API Key Management

- **Create API Key** - Generate environment-specific API keys
- **Get API Keys** - List all organization API keys with usage stats
- **Get Analytics** - Organization usage analytics

### 🔑 API Keys

- **List API Keys** - View all API keys with filtering
- **Create API Key** - Generate new API key with scopes
- **Get API Key Details** - Retrieve specific key information
- **Update API Key** - Modify key settings and permissions
- **Regenerate API Key** - Create new key value
- **Delete API Key** - Permanently remove API key

### 💳 Enterprise Payments

- **Get Payment Configuration** - View configured payment providers
- **Setup Payment Provider** - Configure Razorpay/Stripe/PayPal
- **Get Supported Providers** - List available payment providers
- **Create Subscription** - Set up enterprise subscription
- **Update Subscription** - Modify subscription plans
- **Cancel Subscription** - Terminate subscription
- **Get Payment Analytics** - Revenue and transaction analytics
- **Payment Health Check** - Monitor provider status
- **Migrate Subscription** - Move legacy subscriptions

### 📧 Notifications

- **Send Notification** - Send SMS/email/push notifications
- **Get Notification History** - View delivery history
- **Get Notification Details** - Check specific notification status
- **Cancel Scheduled Notification** - Stop pending notifications

### 📝 SMS Templates

- **List SMS Templates** - View available templates
- **Create SMS Template** - Design new message templates
- **Get SMS Template** - Retrieve template details
- **Update SMS Template** - Modify template content
- **Delete SMS Template** - Remove templates
- **Send Direct SMS** - Send templated SMS messages

### 📊 Analytics

- **Get Usage Analytics** - API usage and performance metrics
- **Get Real-time Metrics** - Live system performance data
- **Get API Usage Statistics** - Detailed endpoint analytics

### 🔒 Security

- **Get Security Events** - View security incidents
- **Get Security Analytics** - Security metrics and trends
- **Get Blocked IPs** - List blocked IP addresses
- **Block IP Address** - Add IP to blocklist
- **Unblock IP Address** - Remove IP from blocklist

### 🔗 Webhooks

- **List Webhooks** - View configured webhooks
- **Create Webhook** - Set up new webhook endpoints
- **Get Webhook Details** - Retrieve webhook configuration
- **Update Webhook** - Modify webhook settings
- **Delete Webhook** - Remove webhook
- **Test Webhook** - Send test payload

### ⚙️ Workflows

- **List Workflows** - View automation workflows
- **Create Workflow** - Design new automation sequences
- **Get Workflow Details** - View workflow configuration
- **Update Workflow** - Modify workflow steps
- **Delete Workflow** - Remove workflows
- **Execute Workflow** - Manually trigger workflow

### 💰 Subscriptions (Legacy)

- **List Subscriptions** - View legacy subscriptions
- **Create Subscription** - Legacy subscription creation

### 🚀 Onboarding

- **Get Onboarding Status** - Check setup progress
- **Complete Onboarding Step** - Progress through setup

### 🔧 System

- **Health Check** - API health status
- **API Root** - API information
- **API Documentation** - Swagger documentation

## ✨ Advanced Features

### 🔄 Automatic Token Management

- Access tokens are automatically saved after OTP verification
- Tokens are auto-included in authenticated requests
- Refresh token functionality for seamless authentication

### 📱 Frontend Integration Headers

All requests include recommended frontend headers:

- `X-Client-Version` - Track client version
- `X-Device-Fingerprint` - Device identification
- `X-Request-Id` - Request tracking
- `X-Timestamp` - Request timestamp

### 🧪 Test Scripts

- Automatic response validation
- Token extraction and storage
- Performance monitoring
- Error handling

### 📈 Response Testing

- Status code validation (200, 201, 204)
- Response time checks (< 5 seconds)
- JSON structure validation
- Success field verification

## 🔧 Customization

### Environment Setup

1. **Production**: Change `baseUrl` to `https://api.skaira.tech/api/v1`
2. **Staging**: Change `baseUrl` to `https://staging-api.skaira.tech/api/v1`
3. **Local**: Change `baseUrl` to `http://localhost:8080/api/v1`

### Custom Headers

Add organization-specific headers in the collection auth settings:

```json
{
  "key": "X-Organization-ID",
  "value": "{{organizationId}}"
}
```

## 🚨 Security Best Practices

### 🔐 Token Security

- Never share access tokens
- Tokens auto-expire for security
- Use refresh tokens for long sessions
- Clear tokens when testing complete

### 🛡️ API Key Management

- Create environment-specific keys
- Use minimal required scopes
- Set IP restrictions for production
- Rotate keys regularly

### 🌐 CORS Configuration

- Frontend domain: `https://devapiaas.skaira.tech`
- Backend domain: `https://devapi.skaira.tech`
- Proper CORS headers included

## 📝 Usage Examples

### Quick Authentication

1. **POST** `/auth/otp/generate` with your mobile number
2. **POST** `/auth/otp/verify` with received OTP
3. Tokens automatically saved and used for subsequent requests

### Payment Integration

1. **POST** `/enterprise/payments/setup` to configure Razorpay
2. **POST** `/enterprise/payments/subscriptions` to create subscription
3. **GET** `/enterprise/payments/analytics` for revenue tracking

### Notification System

1. **POST** `/sms-templates` to create message template
2. **POST** `/notifications` to send notifications
3. **GET** `/notifications` to track delivery status

## 🐛 Troubleshooting

### Common Issues

#### 401 Unauthorized

- Check if access token is valid
- Use refresh token to get new access token
- Re-authenticate if refresh token expired

#### 403 Forbidden

- Verify API key permissions
- Check organization membership
- Ensure proper scopes assigned

#### 429 Rate Limited

- Respect rate limits (see API documentation)
- Use exponential backoff for retries
- Consider upgrading API limits

#### CORS Errors

- Ensure correct frontend domain configuration
- Check browser developer tools for specific CORS issues
- Verify backend CORS settings

## 📞 Support

- **API Documentation**: Available at `/api-docs` endpoint
- **Technical Support**: Contact development team
- **Rate Limits**: Check response headers for current limits
- **Status Page**: Monitor API health via `/health` endpoint

## 🔄 Updates

This collection is automatically updated with new API features. Re-import the
latest version to access new endpoints and improvements.

---

**🎯 Ready for Production**: This collection is designed for production-ready
frontend integration with comprehensive error handling, security features, and
automated workflows.
