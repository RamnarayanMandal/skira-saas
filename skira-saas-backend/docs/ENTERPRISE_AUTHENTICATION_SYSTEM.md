# Enterprise Authentication System

## Overview

The Skira Enterprise Backend now supports a comprehensive authentication system that meets enterprise-level security requirements. This system provides multiple authentication methods while maintaining backward compatibility with existing OTP-based authentication.

## 🔐 Authentication Requirements

### Signup Requirements
- **Email**: Required and must be unique
- **Password**: Required with strong validation (8+ chars, uppercase, lowercase, number)
- **Mobile Number**: Required with Indian format validation (+91XXXXXXXXXX)
- **Full Name**: Required for user identification

### Signin Options
Users can sign in using either:
1. **Email + Password**
2. **Mobile Number + Password**

### Authentication Methods
- **Password Authentication**: For enterprise users with email/password
- **OTP Authentication**: For mobile-only users (legacy support)

## 🚀 API Endpoints

### 1. Enterprise Signup
**POST** `/api/v1/auth/signup`

Creates a new enterprise user account with all required fields.

#### Request Body
```json
{
  "email": "user@enterprise.com",
  "password": "SecurePass123",
  "mobileNumber": "+919876543210",
  "fullName": "John Doe"
}
```

#### Response (Success - 201)
```json
{
  "success": true,
  "message": "Enterprise account created successfully",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@enterprise.com",
      "mobile": "+919876543210",
      "fullName": "John Doe",
      "authMethod": "PASSWORD",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Response (Error - 400)
```json
{
  "success": false,
  "message": "User already exists with this email address"
}
```

### 2. Enterprise Signin
**POST** `/api/v1/auth/signin`

Authenticates a user with email/mobile and password.

#### Request Body
```json
{
  "identifier": "user@enterprise.com",  // or "+919876543210"
  "password": "SecurePass123"
}
```

#### Response (Success - 200)
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@enterprise.com",
      "mobile": "+919876543210",
      "fullName": "John Doe",
      "authMethod": "PASSWORD",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Response (Error - 401)
```json
{
  "success": false,
  "message": "Invalid password"
}
```

### 3. OTP Generation (Legacy)
**POST** `/api/v1/auth/otp/generate`

Generates OTP for mobile verification (backward compatibility).

#### Request Body
```json
{
  "mobileNumber": "+919876543210",
  "email": "user@enterprise.com",  // Optional
  "fullName": "John Doe"           // Optional
}
```

### 4. OTP Verification (Legacy)
**POST** `/api/v1/auth/otp/verify`

Verifies OTP and authenticates user (backward compatibility).

#### Request Body
```json
{
  "mobileNumber": "+919876543210",
  "otp": "123456"
}
```

## 🔒 Security Features

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- Special characters allowed: `@$!%*?&`

### Validation Rules
- **Email**: Must be valid email format, unique in system
- **Mobile**: Must be valid Indian mobile number (+91XXXXXXXXXX)
- **Full Name**: Required, max 100 characters
- **Password**: Must meet strength requirements

### Security Measures
- **Password Hashing**: bcrypt with 12 salt rounds
- **Rate Limiting**: 5 signup requests per 15 minutes per IP
- **Rate Limiting**: 10 signin requests per 15 minutes per IP
- **JWT Tokens**: Access token (15 min) + Refresh token (7 days)
- **Device Tracking**: Automatic device and session management
- **Suspicious Activity Detection**: Enhanced security monitoring

## 📱 Usage Examples

### Frontend Integration

#### 1. Enterprise Signup
```javascript
const signupUser = async (userData) => {
  try {
    const response = await fetch('/api/v1/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: userData.email,
        password: userData.password,
        mobileNumber: userData.mobileNumber,
        fullName: userData.fullName
      })
    });

    const result = await response.json();
    
    if (result.success) {
      // Store tokens securely
      localStorage.setItem('accessToken', result.data.accessToken);
      localStorage.setItem('refreshToken', result.data.refreshToken);
      
      // Redirect to dashboard
      window.location.href = '/dashboard';
    } else {
      // Handle error
      console.error('Signup failed:', result.message);
    }
  } catch (error) {
    console.error('Signup error:', error);
  }
};
```

#### 2. Enterprise Signin
```javascript
const signinUser = async (identifier, password) => {
  try {
    const response = await fetch('/api/v1/auth/signin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        identifier: identifier, // email or mobile number
        password: password
      })
    });

    const result = await response.json();
    
    if (result.success) {
      // Store tokens securely
      localStorage.setItem('accessToken', result.data.accessToken);
      localStorage.setItem('refreshToken', result.data.refreshToken);
      
      // Redirect to dashboard
      window.location.href = '/dashboard';
    } else {
      // Handle error
      console.error('Signin failed:', result.message);
    }
  } catch (error) {
    console.error('Signin error:', error);
  }
};
```

#### 3. API Request with Authentication
```javascript
const makeAuthenticatedRequest = async (url, options = {}) => {
  const accessToken = localStorage.getItem('accessToken');
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    }
  });

  // Handle token expiration
  if (response.status === 401) {
    // Try to refresh token
    const refreshed = await refreshToken();
    if (refreshed) {
      // Retry the request
      return makeAuthenticatedRequest(url, options);
    } else {
      // Redirect to login
      window.location.href = '/login';
    }
  }

  return response;
};
```

## 🧪 Testing

### Test the System
Run the comprehensive test suite:

```bash
# Start the server
npm run dev

# In another terminal, run the test
npx ts-node test-enterprise-auth.ts
```

### Test Cases Covered
1. ✅ Enterprise signup with valid data
2. ✅ Signin with email
3. ✅ Signin with mobile number
4. ✅ Invalid password rejection
5. ✅ Non-existent user rejection
6. ✅ Duplicate email prevention
7. ✅ Duplicate mobile prevention
8. ✅ Weak password rejection
9. ✅ Invalid mobile format rejection
10. ✅ Missing required fields rejection
11. ✅ Health check functionality

## 🔄 Migration from Legacy System

### For Existing Users
- Existing OTP-based users can continue using mobile + OTP authentication
- Users can optionally add email and password to their account
- No forced migration required

### For New Users
- New users must use the enterprise signup flow
- All required fields (email, password, mobile, fullName) are mandatory
- Enhanced security features are automatically applied

## 📊 Database Schema

### User Model Updates
```prisma
model User {
  id         String     @id @default(cuid())
  email      String?    @unique
  mobile     String?    @unique @map("mobile_number")
  password   String?    // Hashed with bcrypt
  fullName   String?    @map("full_name")
  authMethod AuthMethod @default(OTP)
  isActive   Boolean    @default(false) @map("is_active")
  role       GlobalRole @default(USER)
  createdAt  DateTime   @default(now()) @map("created_at")
  updatedAt  DateTime   @updatedAt @map("updated_at")
  
  // ... other relations
}
```

## 🚨 Error Handling

### Common Error Codes
- **400**: Validation errors (invalid email, weak password, etc.)
- **401**: Authentication failures (invalid credentials)
- **429**: Rate limit exceeded
- **500**: Internal server errors

### Error Response Format
```json
{
  "success": false,
  "message": "Clear error message",
  "error": {
    "code": "ERROR_CODE",
    "details": "Additional error details"
  }
}
```

## 🔧 Configuration

### Environment Variables
```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=10

# Password Hashing
BCRYPT_SALT_ROUNDS=12
```

## 📈 Monitoring & Analytics

### Authentication Metrics
- Total signup attempts
- Successful signups
- Failed signup attempts
- Signin success rate
- Authentication method distribution
- Security events (failed attempts, suspicious activity)

### Health Monitoring
- Database connectivity
- SMS service availability
- JWT token system status
- Rate limiting functionality

## 🔐 Security Best Practices

### For Frontend Applications
1. **Secure Token Storage**: Use httpOnly cookies or secure storage
2. **Token Refresh**: Implement automatic token refresh
3. **Logout**: Clear tokens on logout
4. **HTTPS**: Always use HTTPS in production
5. **Input Validation**: Validate inputs before sending to API

### For Backend Applications
1. **Environment Variables**: Store secrets in environment variables
2. **Rate Limiting**: Implement proper rate limiting
3. **Logging**: Log security events for monitoring
4. **Input Sanitization**: Sanitize all inputs
5. **Error Handling**: Don't expose sensitive information in errors

## 🎯 Next Steps

### Planned Enhancements
1. **Multi-Factor Authentication (MFA)**
2. **Social Authentication (Google, GitHub)**
3. **Password Reset Functionality**
4. **Account Lockout Policies**
5. **Advanced Session Management**
6. **Audit Logging Enhancement**

### Integration Guide
For detailed integration instructions, see:
- [Frontend Integration Guide](./FRONTEND_INTEGRATION_GUIDE.md)
- [API Documentation](./API_DOCUMENTATION.md)
- [Security Guidelines](./SECURITY.md)
