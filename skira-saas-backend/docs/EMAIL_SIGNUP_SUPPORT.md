# Email Support in Signup Process

## Overview

The Skira Enterprise Backend supports **optional email** during the signup process. Users can sign up with just a mobile number, or they can provide an email address as an additional identifier and communication method.

## Current Implementation

### ✅ Email is OPTIONAL

- **Mobile Number**: Required for OTP-based authentication
- **Email**: Optional, can be provided during signup or added later
- **Full Name**: Optional, can be provided during signup or added later

### Database Schema

```prisma
model User {
  id         String     @id @default(cuid())
  email      String?    @unique  // Optional, unique if provided
  mobile     String?    @unique @map("mobile_number")  // Required
  password   String?    // Optional for OTP/Google sign-in
  fullName   String?    @map("full_name")  // Optional
  authMethod AuthMethod @default(OTP)
  isActive   Boolean    @default(false) @map("is_active")
  // ... other fields
}
```

## Signup Flow Options

### Option 1: Mobile-Only Signup (Default)
```json
POST /api/v1/auth/otp/generate
{
  "mobileNumber": "+919876543210"
}
```

### Option 2: Mobile + Email Signup
```json
POST /api/v1/auth/otp/generate
{
  "mobileNumber": "+919876543210",
  "email": "user@example.com",
  "fullName": "John Doe"
}
```

### Option 3: Email-Only Signup (Password-based)
```json
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "password": "securePassword123",
  "fullName": "John Doe"
}
```

## API Endpoints

### 1. Generate OTP (Mobile Signup)
```http
POST /api/v1/auth/otp/generate
Content-Type: application/json

{
  "mobileNumber": "+919876543210",
  "email": "user@example.com",        // Optional
  "fullName": "John Doe"              // Optional
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "userId": "user_123",
    "mobile": "+919876543210",
    "hasEmail": true
  }
}
```

### 2. Verify OTP
```http
POST /api/v1/auth/otp/verify
Content-Type: application/json

{
  "mobileNumber": "+919876543210",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "accessToken": "jwt_token_here",
    "refreshToken": "refresh_token_here",
    "user": {
      "id": "user_123",
      "mobile": "+919876543210",
      "email": "user@example.com",
      "fullName": "John Doe",
      "authMethod": "OTP",
      "isActive": true
    }
  }
}
```

### 3. Update Profile (Add Email Later)
```http
PUT /api/v1/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "user@example.com",
  "fullName": "John Doe"
}
```

## Email Validation

### Validation Rules
- **Format**: Must be a valid email format (RFC 5322)
- **Length**: Maximum 254 characters
- **Uniqueness**: Must be unique across all users
- **Case**: Automatically converted to lowercase
- **Whitespace**: Automatically trimmed

### Validation Examples
```typescript
// Valid emails
"user@example.com"     ✅
"USER@EXAMPLE.COM"     ✅ (converted to lowercase)
" user@example.com "   ✅ (trimmed)

// Invalid emails
"invalid-email"        ❌
"user@"               ❌
"@example.com"        ❌
"user@.com"           ❌
```

## User Creation Logic

### Mobile-Only User Creation
```typescript
const user = await userService.createUser("+919876543210");
// Result: User with mobile only, email = null
```

### Mobile + Email User Creation
```typescript
const user = await userService.createUser("+919876543210", {
  email: "user@example.com",
  fullName: "John Doe"
});
// Result: User with both mobile and email
```

### Email-Only User Creation
```typescript
const user = await userService.createUserWithEmail("user@example.com", {
  password: "hashedPassword",
  fullName: "John Doe"
});
// Result: User with email and password (PASSWORD auth method)
```

## Benefits of Optional Email

### 1. **Flexibility**
- Users can sign up quickly with just mobile number
- Email can be added later for additional features
- Supports both mobile-first and email-first workflows

### 2. **Communication Options**
- **Mobile**: OTP verification, SMS notifications
- **Email**: Email notifications, password reset, important updates

### 3. **User Experience**
- Faster signup process
- No barrier to entry for users without email
- Progressive profile completion

### 4. **Business Benefits**
- Higher conversion rates
- Multiple communication channels
- Better user engagement

## Security Considerations

### 1. **Email Verification**
- Email is not automatically verified
- Consider implementing email verification for sensitive operations
- Use email for password reset and security notifications

### 2. **Data Privacy**
- Email is stored in lowercase for consistency
- Unique constraint prevents duplicate emails
- Consider GDPR compliance for email data

### 3. **Authentication**
- Mobile OTP remains primary authentication method
- Email can be used for additional security features
- Password-based auth available for email-only users

## Implementation Details

### User Service Methods
```typescript
// Find user by email
async findByEmail(email: string): Promise<User | null>

// Validate email format
validateEmail(email: string): { valid: boolean; message?: string }

// Create user with mobile + optional email
async createUser(mobileNumber: string, options?: { 
  email?: string; 
  fullName?: string; 
  authMethod?: AuthMethod;
}): Promise<UserServiceResponse>

// Create user with email only
async createUserWithEmail(email: string, options?: {
  fullName?: string;
  password?: string;
  authMethod?: AuthMethod;
}): Promise<UserServiceResponse>
```

### Auth Service Methods
```typescript
// Generate OTP with optional email
async generateOtp(mobileNumber: string, options?: { 
  email?: string; 
  fullName?: string 
}): Promise<OtpResponse>

// Validate mobile number
validateMobileNumber(mobileNumber: string): { valid: boolean; message?: string }
```

## Migration and Backward Compatibility

### Existing Users
- Users created before email support continue to work
- Email field is null for existing users
- No breaking changes to existing functionality

### Database Migration
```sql
-- Email field already exists as optional
-- No migration required for existing schema
```

## Best Practices

### 1. **User Experience**
- Always show email as optional in UI
- Provide clear benefits of adding email
- Allow users to skip email during signup

### 2. **Validation**
- Validate email format on frontend and backend
- Provide clear error messages for invalid emails
- Handle duplicate email gracefully

### 3. **Communication**
- Use mobile for critical notifications (OTP, security)
- Use email for marketing, updates, and non-critical info
- Allow users to choose communication preferences

### 4. **Security**
- Implement email verification for sensitive operations
- Use email for password reset and account recovery
- Consider two-factor authentication with email

## Future Enhancements

### 1. **Email Verification**
- Send verification email when email is added
- Mark email as verified/unverified
- Require email verification for certain features

### 2. **Communication Preferences**
- Allow users to choose notification channels
- Email preferences (marketing, updates, security)
- SMS preferences (OTP, critical alerts)

### 3. **Social Login**
- Google OAuth with email
- Facebook login with email
- Apple Sign-In with email

### 4. **Advanced Features**
- Email-based password reset
- Email notifications for security events
- Email-based account recovery

## Conclusion

The optional email support in the signup process provides:

- **Flexibility**: Users can sign up with or without email
- **Scalability**: Easy to add email verification later
- **User Experience**: Faster signup, progressive enhancement
- **Security**: Multiple authentication and communication options
- **Compliance**: GDPR-friendly with optional email collection

This implementation balances user convenience with security and provides a solid foundation for future enhancements.
