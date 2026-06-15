# 🚀 Skira Enterprise API v2.2 - Frontend Integration Guide

## 📋 Overview

This comprehensive Postman collection is specifically designed for **frontend integration** with the Skira Enterprise Backend API v2.2. It includes all authentication, user management, organization, payment, subscription, notification, security, and analytics endpoints with automated token management and comprehensive examples.

## 🆕 What's New in v2.2

### ✨ Frontend Integration Features

- **Automated Token Management**: Automatic JWT token refresh and storage
- **Environment Variables**: Pre-configured test data for all scenarios
- **Comprehensive Examples**: Real-world request/response examples
- **Error Handling**: Built-in error handling and validation
- **Multi-Environment Support**: Local, Development, Staging, Production
- **Payment Flow Integration**: Complete Razorpay payment integration
- **Webhook Testing**: Ready-to-use webhook endpoints for testing

### 📦 Collection Files

| File                                                         | Description                                       | Version |
| ------------------------------------------------------------ | ------------------------------------------------- | ------- |
| `Skira-Enterprise-API-Frontend-Integration-v2.2.postman_collection.json` | **NEW** Frontend integration collection | v2.2    |
| `Skira-Enterprise-Environment-Frontend-Integration-v2.2.postman_environment.json` | **NEW** Environment variables for frontend | v2.2    |

## 🔧 Quick Setup

### 1. Import Collection and Environment

1. **Open Postman**
2. **Click Import** button
3. **Select both files**:
   - `Skira-Enterprise-API-Frontend-Integration-v2.2.postman_collection.json`
   - `Skira-Enterprise-Environment-Frontend-Integration-v2.2.postman_environment.json`
4. **Set Environment**: Select "Skira Enterprise API Environment v2.2 - Frontend Integration"

### 2. Configure Base URL

The collection supports multiple environments:

```javascript
// Available base URLs (change in environment variables)
Local Development: http://localhost:3000/api/v1
Development: https://devapi.skaira.tech/api/v1
Staging: https://staging-api.skaira.tech/api/v1
Production: https://api.skaira.tech/api/v1
```

### 3. Start Testing

1. **Health Check**: Start with `⚙️ System > Health Check`
2. **Authentication**: Use `🔐 Authentication > Generate OTP`
3. **Complete Flow**: Follow the organized folder structure

## 📚 Collection Structure

### 🔐 Authentication
- **Generate OTP** - Request verification code
- **Verify OTP** - Validate OTP and receive tokens (auto-saved)
- **Refresh Token** - Renew access token when expired
- **Logout** - Invalidate tokens and clear session

### 🚀 Onboarding
- **Complete Onboarding** - Enterprise setup with organization creation

### 👤 User Management
- **Get Current User** - Retrieve user profile
- **Update User Profile** - Modify user information

### 🏢 Organization Management
- **Get Organizations** - List user's organizations
- **Create Organization** - Set up new workspace
- **Get Organization Details** - View specific organization
- **Update Organization** - Modify organization info

### 🔑 API Key Management
- **Create API Key** - Generate integration keys
- **Get API Keys** - List all keys
- **Get API Key Details** - View specific key
- **Update API Key** - Modify key properties
- **Revoke API Key** - Deactivate key

### 💳 Payment & Subscription
- **Calculate Subscription Cost** - Get pricing with taxes/discounts
- **Validate Coupon** - Check coupon validity
- **Create Payment Session** - Initialize Razorpay payment
- **Verify Payment** - Validate payment signature
- **Get Current Subscription** - View active subscription
- **Cancel Subscription** - End subscription

### 📧 Notifications
- **Send SMS** - Send SMS notifications
- **Send Email** - Send email notifications
- **Get SMS Templates** - List available templates
- **Create SMS Template** - Create new templates

### 🔒 Security
- **Get Security Dashboard** - View security metrics
- **Get Security Alerts** - Real-time alerts
- **Get IP Management** - IP management dashboard
- **Block IP Address** - Block suspicious IPs
- **Get Audit Logs** - Compliance logs

### 📊 Analytics
- **Get Analytics Overview** - General analytics
- **Get Usage Metrics** - Detailed usage data
- **Get Advanced Analytics** - ML-powered insights

### 🔗 Webhooks
- **Get Webhooks** - List webhooks
- **Create Webhook** - Set up new webhook
- **Update Webhook** - Modify webhook config
- **Delete Webhook** - Remove webhook

### ⚙️ System
- **Health Check** - API health status
- **API Root** - API information and endpoints

## 🔄 Automated Token Management

The collection includes **automatic token management**:

### Pre-request Script
```javascript
// Auto-refresh token if expired
const accessToken = pm.environment.get('accessToken');
const refreshToken = pm.environment.get('refreshToken');

if (accessToken && refreshToken) {
    try {
        const tokenPayload = JSON.parse(atob(accessToken.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000);
        
        // If token expires in next 5 minutes, refresh it
        if (tokenPayload.exp && (tokenPayload.exp - currentTime) < 300) {
            // Automatically refresh token
        }
    } catch (e) {
        console.log('Error parsing token:', e.message);
    }
}
```

### Test Scripts
Each authentication request includes test scripts that automatically:
- Store tokens in environment variables
- Extract user and organization IDs
- Handle success/error responses

## 🎯 Frontend Integration Workflows

### 1. User Registration Flow
```javascript
// 1. Generate OTP
POST /auth/otp/generate
{
  "mobileNumber": "+919876543210",
  "fullName": "John Doe",
  "email": "john.doe@example.com"
}

// 2. Verify OTP
POST /auth/otp/verify
{
  "mobileNumber": "+919876543210",
  "otp": "123456"
}

// 3. Complete Onboarding
POST /onboarding/complete
{
  "organizationName": "Acme Corp",
  "organizationSize": "MEDIUM",
  // ... other fields
}
```

### 2. Payment Integration Flow
```javascript
// 1. Calculate Cost
POST /subscriptions/calculate-cost
{
  "planId": "pro_monthly",
  "billingCycle": "MONTHLY",
  "quantity": 1,
  "couponCode": "WELCOME20"
}

// 2. Create Payment Session
POST /enterprise/payments/checkout
{
  "planId": "pro_monthly",
  "customerInfo": {
    "name": "John Doe",
    "email": "john.doe@example.com"
  }
  // ... other fields
}

// 3. Verify Payment (after Razorpay redirect)
POST /enterprise/payments/verify
{
  "sessionId": "session_id",
  "razorpayPaymentId": "pay_1234567890",
  "razorpaySignature": "signature_hash"
}
```

### 3. API Key Management Flow
```javascript
// 1. Create API Key
POST /api-keys
{
  "name": "Frontend Integration Key",
  "environment": "DEVELOPMENT",
  "permissions": ["READ", "WRITE"],
  "rateLimit": 1000
}

// 2. Use API Key in Frontend
// Include in headers: X-API-Key: your_api_key_here
```

## 🔧 Environment Variables

### Core Variables
| Variable | Description | Auto-Set |
|----------|-------------|----------|
| `baseUrl` | API base URL | ✅ |
| `accessToken` | JWT access token | ✅ |
| `refreshToken` | JWT refresh token | ✅ |
| `userId` | Current user ID | ✅ |
| `organizationId` | Current organization ID | ✅ |

### Test Data Variables
| Variable | Description | Example |
|----------|-------------|---------|
| `mobileNumber` | Test mobile number | `+919876543210` |
| `testEmail` | Test email address | `test@example.com` |
| `testPlanId` | Test subscription plan | `pro_monthly` |
| `testCouponCode` | Test coupon code | `WELCOME20` |

### Payment Variables
| Variable | Description | Auto-Set |
|----------|-------------|----------|
| `paymentSessionId` | Payment session ID | ✅ |
| `razorpayOrderId` | Razorpay order ID | ✅ |
| `subscriptionId` | Subscription ID | ✅ |

## 🚀 Frontend Integration Examples

### React/Next.js Example
```javascript
// Authentication hook
const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = async (mobileNumber, otp) => {
    setLoading(true);
    try {
      const response = await fetch('/api/v1/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobileNumber, otp })
      });
      
      const data = await response.json();
      if (data.success) {
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        setUser(data.data.user);
      }
    } catch (error) {
      console.error('Login failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return { user, login, loading };
};
```

### Vue.js Example
```javascript
// API service
class ApiService {
  constructor() {
    this.baseUrl = process.env.VUE_APP_API_URL;
  }

  async request(endpoint, options = {}) {
    const token = localStorage.getItem('accessToken');
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      },
      ...options
    };

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, config);
      
      if (response.status === 401) {
        // Token expired, refresh
        await this.refreshToken();
        return this.request(endpoint, options);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    const response = await fetch(`${this.baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });
    
    const data = await response.json();
    if (data.success) {
      localStorage.setItem('accessToken', data.data.accessToken);
    }
  }
}
```

### Angular Example
```typescript
// Auth service
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  login(mobileNumber: string, otp: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/otp/verify`, {
      mobileNumber,
      otp
    }).pipe(
      tap((response: any) => {
        if (response.success) {
          localStorage.setItem('accessToken', response.data.accessToken);
          localStorage.setItem('refreshToken', response.data.refreshToken);
        }
      })
    );
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/me`);
  }

  logout(): Observable<any> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post(`${this.baseUrl}/auth/logout`, {
      refreshToken
    }).pipe(
      tap(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      })
    );
  }
}
```

## 🔒 Security Best Practices

### 1. Token Management
- Store tokens securely (HttpOnly cookies recommended)
- Implement automatic token refresh
- Clear tokens on logout
- Use short-lived access tokens (15 minutes)

### 2. API Key Security
- Use environment-specific API keys
- Implement IP whitelisting
- Set appropriate rate limits
- Rotate keys regularly

### 3. Error Handling
- Never expose sensitive information in errors
- Implement proper error boundaries
- Log errors for debugging
- Show user-friendly error messages

### 4. Input Validation
- Validate all user inputs
- Sanitize data before sending
- Use proper content types
- Implement CSRF protection

## 📊 Testing Scenarios

### 1. Authentication Testing
- ✅ OTP generation and verification
- ✅ Token refresh flow
- ✅ Logout functionality
- ✅ Invalid credentials handling

### 2. Payment Testing
- ✅ Cost calculation
- ✅ Payment session creation
- ✅ Payment verification
- ✅ Subscription management

### 3. API Key Testing
- ✅ Key creation and management
- ✅ Permission validation
- ✅ Rate limiting
- ✅ IP whitelisting

### 4. Notification Testing
- ✅ SMS sending
- ✅ Email sending
- ✅ Template management
- ✅ Delivery status

## 🐛 Troubleshooting

### Common Issues

1. **Token Expired**
   - Check if automatic refresh is working
   - Verify refresh token is valid
   - Clear tokens and re-authenticate

2. **CORS Errors**
   - Ensure proper CORS configuration
   - Check request headers
   - Verify base URL is correct

3. **Payment Failures**
   - Verify Razorpay credentials
   - Check payment signature validation
   - Ensure proper webhook configuration

4. **Rate Limiting**
   - Check API key rate limits
   - Implement exponential backoff
   - Monitor usage metrics

### Debug Mode
Enable debug logging in your frontend application:
```javascript
// Enable debug mode
localStorage.setItem('debug', 'skira-api:*');

// Check network requests
console.log('API Request:', request);
console.log('API Response:', response);
```

## 📞 Support

For technical support and questions:

- **Documentation**: [API Documentation](http://localhost:3000/api-docs)
- **Swagger UI**: [Interactive API Explorer](http://localhost:3000/api-docs)
- **GitHub**: [Repository Issues](https://github.com/skira/backend)
- **Email**: support@skira.com

## 🔄 Version History

### v2.2 (Current)
- ✨ Frontend integration focus
- 🔄 Automated token management
- 📧 Complete notification system
- 💳 Razorpay payment integration
- 🔒 Enhanced security features

### v2.1
- 💳 Payment processing
- 📊 Advanced analytics
- 🔗 Webhook management

### v2.0
- 🏗️ Domain-driven architecture
- 🔐 JWT authentication
- 👥 Multi-tenant support

---

**Happy Integration! 🚀**

This collection is designed to make frontend integration with the Skira Enterprise API as smooth and efficient as possible. Follow the workflows, use the provided examples, and leverage the automated features for the best development experience.
