# Skira Frontend API Collection Guide

## Overview

This Postman collection is specifically designed for **frontend implementation** of the Skira Backend API. It includes all the essential endpoints needed for building a modern web application, excluding template management features as requested.

## 🎯 What's Included

### ✅ Core Frontend Features
- **Authentication & Authorization**
  - OTP-based authentication
  - OAuth integration (Google, LinkedIn, Facebook, GitHub, Microsoft, Apple)
  - Session management
  - Token refresh
  - Enhanced security features

- **User Management**
  - User profiles
  - Account settings
  - Password management
  - Account deletion

- **Organization Management**
  - Create/manage organizations
  - Member invitations
  - Role-based access control
  - Organization settings

- **API Key Management**
  - Create/manage API keys
  - Permissions and rate limiting
  - Usage tracking
  - Key regeneration

- **Notifications**
  - User notifications
  - Notification preferences
  - Mark as read/unread
  - Notification statistics

- **SMS Services**
  - Send SMS messages
  - OTP via SMS
  - Delivery status tracking

- **Webhooks**
  - Create/manage webhooks
  - Event subscriptions
  - Webhook testing
  - Delivery tracking

- **Analytics**
  - User analytics
  - Organization analytics
  - API usage metrics
  - Real-time metrics

- **Onboarding**
  - User registration
  - OAuth setup
  - Integration guides
  - Sample project creation

### ❌ Excluded Features (Not Part of Frontend)
- Template management
- SMS template creation/editing
- Notification template management
- Advanced workflow management
- Security administration (IP blocking, etc.)

## 🚀 Quick Start

### 1. Import the Collection
1. Open Postman
2. Click "Import" 
3. Select the `skira-frontend-api-collection.json` file
4. The collection will be imported with all endpoints organized by category

### 2. Configure Environment Variables
The collection uses the following variables:

| Variable | Description | Default Value |
|----------|-------------|---------------|
| `baseUrl` | API base URL | `http://localhost:3000/api` |
| `authToken` | JWT access token | (auto-populated) |
| `refreshToken` | JWT refresh token | (auto-populated) |
| `userId` | Current user ID | (auto-populated) |
| `organizationId` | Current organization ID | (auto-populated) |
| `apiKeyId` | Current API key ID | (auto-populated) |

### 3. Authentication Flow

#### Option A: OTP Authentication
1. **Generate OTP** → `POST /auth/otp/generate`
2. **Verify OTP** → `POST /auth/otp/verify` (auto-sets tokens)
3. **Use protected endpoints** (tokens automatically included)

#### Option B: OAuth Authentication
1. **Get OAuth Providers** → `GET /auth/oauth/providers`
2. **Get Authorization URL** → `POST /auth/oauth/authorize`
3. **OAuth Signup/Signin** → `POST /auth/oauth/signup` or `POST /auth/oauth/signin`
4. **Use protected endpoints** (tokens automatically included)

### 4. Token Management
- **Automatic Token Storage**: Tokens are automatically stored in collection variables
- **Token Refresh**: The collection includes automatic token refresh logic
- **Logout**: Use `POST /auth/logout` to clear tokens

## 📱 Frontend Integration Examples

### React/Next.js Example

```javascript
// Authentication hook
const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = async (mobileNumber, otpCode) => {
    try {
      const response = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobileNumber, otpCode })
      });
      
      const data = await response.json();
      if (data.success) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        setUser(data.data.user);
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        }
      });
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      setUser(null);
    }
  };

  return { user, login, logout, loading };
};
```

### Vue.js Example

```javascript
// API service
class SkiraAPI {
  constructor() {
    this.baseURL = 'http://localhost:3000/api';
  }

  async request(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      ...options
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);
    
    if (response.status === 401) {
      // Try to refresh token
      await this.refreshToken();
      // Retry request
      return this.request(endpoint, options);
    }

    return response.json();
  }

  async refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) throw new Error('No refresh token');

    const response = await fetch(`${this.baseURL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    const data = await response.json();
    if (data.success) {
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('refreshToken', data.data.refreshToken);
    }
  }

  // User management
  async getUserProfile() {
    return this.request('/users/me');
  }

  async updateUserProfile(profile) {
    return this.request('/users/me', {
      method: 'PUT',
      body: JSON.stringify(profile)
    });
  }

  // Organization management
  async getOrganizations() {
    return this.request('/organizations');
  }

  async createOrganization(org) {
    return this.request('/organizations', {
      method: 'POST',
      body: JSON.stringify(org)
    });
  }

  // Notifications
  async getNotifications(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/notifications?${query}`);
  }

  async markNotificationAsRead(id) {
    return this.request(`/notifications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'read' })
    });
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
  private baseURL = 'http://localhost:3000/api';
  private userSubject = new BehaviorSubject<User | null>(null);
  public user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUserFromStorage();
  }

  async loginWithOTP(mobileNumber: string, otpCode: string): Promise<boolean> {
    try {
      const response = await this.http.post(`${this.baseURL}/auth/otp/verify`, {
        mobileNumber,
        otpCode
      }).toPromise();

      if (response['success']) {
        localStorage.setItem('token', response['data'].token);
        localStorage.setItem('refreshToken', response['data'].refreshToken);
        this.userSubject.next(response['data'].user);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  }

  async logout(): Promise<void> {
    try {
      await this.http.post(`${this.baseURL}/auth/logout`, {}).toPromise();
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      this.userSubject.next(null);
    }
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('token');
    if (token) {
      // Decode JWT to get user info or fetch from API
      this.fetchUserProfile();
    }
  }

  private async fetchUserProfile(): Promise<void> {
    try {
      const user = await this.http.get(`${this.baseURL}/users/me`).toPromise();
      this.userSubject.next(user['data']);
    } catch (error) {
      // Token might be expired, clear storage
      this.logout();
    }
  }
}
```

## 🔧 Environment Setup

### Development Environment
```bash
# Clone the repository
git clone <repository-url>
cd skira_app_backend

# Install dependencies
npm install

# Set up environment variables
cp env.example .env
# Edit .env with your configuration

# Start the development server
npm run dev
```

### Environment Variables
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/skira_db"

# JWT
JWT_SECRET="your-jwt-secret"
JWT_REFRESH_SECRET="your-refresh-secret"

# OAuth (optional)
OAUTH_ENABLED=true
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# SMS (optional)
SMS_PROVIDER="msg91"
MSG91_API_KEY="your-msg91-api-key"

# Email (optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

## 📊 API Response Format

All API responses follow a consistent format:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data here
  },
  "meta": {
    "timestamp": "2024-01-01T00:00:00Z",
    "requestId": "req_123456"
  }
}
```

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "error": {
    "code": "ERROR_CODE",
    "details": "Additional error details"
  },
  "meta": {
    "timestamp": "2024-01-01T00:00:00Z",
    "requestId": "req_123456"
  }
}
```

## 🔐 Security Features

### Authentication
- **JWT Tokens**: Secure token-based authentication
- **Refresh Tokens**: Automatic token refresh
- **Session Management**: Track and manage user sessions
- **Device Trust**: Trust specific devices for enhanced security

### Authorization
- **Role-Based Access Control (RBAC)**: Fine-grained permissions
- **API Key Management**: Secure API access
- **Organization Isolation**: Multi-tenant security

### Data Protection
- **Input Validation**: Comprehensive request validation
- **Rate Limiting**: Prevent abuse
- **CORS Configuration**: Secure cross-origin requests
- **HTTPS Enforcement**: Secure data transmission

## 🧪 Testing

### Using Postman
1. **Import the collection**
2. **Set up environment variables**
3. **Run authentication flow**
4. **Test individual endpoints**
5. **Use Postman's test scripts for validation**

### Automated Testing
```javascript
// Example test with Jest
describe('Authentication API', () => {
  test('should generate OTP successfully', async () => {
    const response = await request(app)
      .post('/api/auth/otp/generate')
      .send({
        mobileNumber: '+1234567890',
        fullName: 'Test User'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.userId).toBeDefined();
  });

  test('should verify OTP and return tokens', async () => {
    const response = await request(app)
      .post('/api/auth/otp/verify')
      .send({
        mobileNumber: '+1234567890',
        otpCode: '123456'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toBeDefined();
    expect(response.body.data.refreshToken).toBeDefined();
  });
});
```

## 📈 Performance Considerations

### Frontend Optimization
- **Token Caching**: Store tokens securely in localStorage/sessionStorage
- **Request Batching**: Combine multiple API calls where possible
- **Pagination**: Use pagination for large data sets
- **Caching**: Implement client-side caching for static data

### API Optimization
- **Rate Limiting**: Respect API rate limits
- **Compression**: Enable gzip compression
- **CDN**: Use CDN for static assets
- **Database Indexing**: Optimize database queries

## 🚨 Error Handling

### Common Error Codes
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

### Error Handling Example
```javascript
async function handleAPIRequest(requestFn) {
  try {
    const response = await requestFn();
    return response;
  } catch (error) {
    if (error.response?.status === 401) {
      // Handle token refresh
      await refreshToken();
      return requestFn(); // Retry request
    } else if (error.response?.status === 429) {
      // Handle rate limiting
      await delay(1000);
      return requestFn(); // Retry request
    } else {
      // Handle other errors
      throw error;
    }
  }
}
```

## 📚 Additional Resources

### Documentation
- [API Documentation](./API_DOCUMENTATION.md)
- [Authentication Guide](./AUTHENTICATION_GUIDE.md)
- [OAuth Implementation](./OAUTH_IMPLEMENTATION.md)

### Examples
- [React Integration Example](./examples/react-integration.md)
- [Vue.js Integration Example](./examples/vue-integration.md)
- [Angular Integration Example](./examples/angular-integration.md)

### Support
- [GitHub Issues](https://github.com/your-repo/issues)
- [Documentation](https://docs.skira.com)
- [Community Forum](https://community.skira.com)

## 🔄 Version History

- **v2.0.0** - Frontend-focused collection with OAuth support
- **v1.5.0** - Enhanced authentication and security features
- **v1.0.0** - Initial release

---

**Note**: This collection is specifically designed for frontend implementation. For backend administration and template management, please refer to the comprehensive API collection.
