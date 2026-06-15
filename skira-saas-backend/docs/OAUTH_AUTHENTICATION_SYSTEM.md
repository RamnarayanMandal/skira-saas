# OAuth Authentication System

## 🎯 Overview

The Skira Enterprise Backend now includes a **comprehensive, enterprise-grade OAuth authentication system** that supports multiple third-party providers including Google and LinkedIn. The system is designed with a centralized, extensible architecture that makes it easy to add new OAuth providers in the future.

## 🚀 Features

### ✅ **Current Providers**
- **Google OAuth 2.0** - Complete integration with Google authentication
- **LinkedIn OAuth 2.0** - Full LinkedIn authentication support

### ✅ **Future-Ready Architecture**
- **Extensible Design** - Easy to add Facebook, GitHub, Microsoft, Apple, etc.
- **Provider Factory Pattern** - Centralized provider management
- **Configuration Management** - Environment-based provider configuration
- **Security-First** - PKCE, state validation, token encryption

### ✅ **Enterprise Features**
- **Account Linking** - Automatic linking of OAuth accounts to existing users
- **Multi-Provider Support** - Users can link multiple OAuth providers
- **Secure Token Storage** - Encrypted OAuth tokens with refresh capabilities
- **Session Management** - Integrated with existing session tracking
- **Audit Logging** - Complete OAuth activity logging

## 🔐 Security Features

### **PKCE (Proof Key for Code Exchange)**
- Enhanced security for OAuth flows
- Protection against authorization code interception
- Industry-standard security practice

### **State Parameter Validation**
- CSRF protection for OAuth flows
- Cryptographically secure state generation
- State verification during callback

### **Token Security**
- OAuth tokens stored encrypted in database
- Secure token refresh mechanisms
- Token revocation support

### **Profile Validation**
- Email verification from OAuth providers
- Profile data validation and sanitization
- Duplicate account prevention

## 🏗️ Architecture

### **Provider Interface**
```typescript
interface IOAuthProvider {
  readonly name: string;
  getAuthorizationUrl(redirectUri: string, scopes?: string[]): Promise<OAuthAuthorizationUrl>;
  exchangeCodeForTokens(code: string, redirectUri: string, state?: string, codeVerifier?: string): Promise<OAuthExchangeResult>;
  refreshTokens(refreshToken: string): Promise<OAuthTokens>;
  getUserProfile(accessToken: string): Promise<OAuthUserProfile>;
  revokeToken(token: string): Promise<boolean>;
}
```

### **Provider Implementations**
- **GoogleOAuthProvider** - Google OAuth 2.0 implementation
- **LinkedInOAuthProvider** - LinkedIn OAuth 2.0 implementation
- **BaseOAuthProvider** - Common functionality for all providers

### **Centralized Management**
- **OAuthProviderFactory** - Provider instantiation and management
- **OAuthService** - Business logic and user management
- **Configuration System** - Environment-based configuration

## 🚀 API Endpoints

### **1. Get Available OAuth Providers**
```http
GET /api/v1/auth/oauth/providers
```

**Response:**
```json
{
  "success": true,
  "message": "Available OAuth providers retrieved successfully",
  "data": {
    "providers": ["google", "linkedin"],
    "total": 2
  }
}
```

### **2. Get OAuth Authorization URL**
```http
POST /api/v1/auth/oauth/authorize
```

**Request:**
```json
{
  "provider": "google",
  "redirectUri": "https://yourdomain.com/auth/callback",
  "scopes": ["openid", "profile", "email"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Authorization URL generated successfully",
  "data": {
    "authUrl": "https://accounts.google.com/o/oauth2/v2/auth?client_id=...",
    "state": "cryptographic_state_parameter",
    "provider": "google"
  }
}
```

### **3. OAuth Signup**
```http
POST /api/v1/auth/oauth/signup
```

**Request:**
```json
{
  "provider": "google",
  "code": "authorization_code_from_provider",
  "redirectUri": "https://yourdomain.com/auth/callback",
  "state": "state_from_authorization_url",
  "codeVerifier": "pkce_code_verifier"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "fullName": "John Doe",
      "authMethod": "GOOGLE",
      "isActive": true
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token",
    "isNewUser": true
  }
}
```

### **4. OAuth Signin**
```http
POST /api/v1/auth/oauth/signin
```

**Request:**
```json
{
  "provider": "linkedin",
  "code": "authorization_code_from_provider",
  "redirectUri": "https://yourdomain.com/auth/callback",
  "state": "state_from_authorization_url"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Signin successful",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "fullName": "John Doe",
      "authMethod": "LINKEDIN",
      "isActive": true
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token"
  }
}
```

## ⚙️ Configuration

### **Environment Variables**

```env
# OAuth General Settings
OAUTH_ENABLED=true

# Google OAuth Settings
GOOGLE_CLIENT_ID=your-google-client-id.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_SCOPES=openid,profile,email

# LinkedIn OAuth Settings
LINKEDIN_CLIENT_ID=your-linkedin-client-id
LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret
LINKEDIN_SCOPES=openid,profile,email
```

### **Provider Setup**

#### **Google OAuth Setup**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing project
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Set application type to "Web application"
6. Add authorized redirect URIs:
   - `http://localhost:3000/auth/callback` (development)
   - `https://yourdomain.com/auth/callback` (production)
7. Copy Client ID and Client Secret to environment variables

#### **LinkedIn OAuth Setup**
1. Go to [LinkedIn Developer Portal](https://developer.linkedin.com/)
2. Create a new application
3. Configure OAuth 2.0 settings
4. Add authorized redirect URIs:
   - `http://localhost:3000/auth/callback` (development)
   - `https://yourdomain.com/auth/callback` (production)
5. Request access to Sign In with LinkedIn v2
6. Copy Client ID and Client Secret to environment variables

## 🎨 Frontend Integration

### **Step 1: Get Authorization URL**
```javascript
const getOAuthUrl = async (provider) => {
  const response = await fetch('/api/v1/auth/oauth/authorize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider,
      redirectUri: window.location.origin + '/auth/callback',
      scopes: ['openid', 'profile', 'email']
    })
  });
  
  const result = await response.json();
  if (result.success) {
    // Store state for verification
    sessionStorage.setItem('oauth_state', result.data.state);
    // Redirect user to OAuth provider
    window.location.href = result.data.authUrl;
  }
};
```

### **Step 2: Handle OAuth Callback**
```javascript
const handleOAuthCallback = async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');
  const state = urlParams.get('state');
  const provider = urlParams.get('provider') || 'google';
  
  // Verify state parameter
  const storedState = sessionStorage.getItem('oauth_state');
  if (state !== storedState) {
    throw new Error('Invalid state parameter');
  }
  
  const response = await fetch('/api/v1/auth/oauth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider,
      code,
      redirectUri: window.location.origin + '/auth/callback',
      state
    })
  });
  
  const result = await response.json();
  if (result.success) {
    // Store tokens
    localStorage.setItem('accessToken', result.data.accessToken);
    localStorage.setItem('refreshToken', result.data.refreshToken);
    
    // Redirect to dashboard
    window.location.href = '/dashboard';
  }
};
```

### **Step 3: OAuth Login Buttons**
```html
<!DOCTYPE html>
<html>
<head>
    <title>OAuth Login</title>
    <style>
        .oauth-button {
            display: inline-flex;
            align-items: center;
            padding: 12px 24px;
            margin: 8px;
            border: 1px solid #ddd;
            border-radius: 6px;
            background: white;
            cursor: pointer;
            text-decoration: none;
            color: #333;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-size: 14px;
            font-weight: 500;
            transition: all 0.2s;
        }
        
        .oauth-button:hover {
            background: #f8f9fa;
            border-color: #ccc;
        }
        
        .oauth-button img {
            width: 20px;
            height: 20px;
            margin-right: 12px;
        }
        
        .google-button { border-color: #4285f4; }
        .linkedin-button { border-color: #0077b5; }
        
        .google-button:hover { background: #f1f3f4; }
        .linkedin-button:hover { background: #f3f6f8; }
    </style>
</head>
<body>
    <div style="max-width: 400px; margin: 50px auto; text-align: center;">
        <h2>Sign in to Skira Enterprise</h2>
        
        <!-- Google OAuth Button -->
        <button class="oauth-button google-button" onclick="getOAuthUrl('google')">
            <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google">
            Continue with Google
        </button>
        
        <!-- LinkedIn OAuth Button -->
        <button class="oauth-button linkedin-button" onclick="getOAuthUrl('linkedin')">
            <img src="https://content.linkedin.com/content/dam/me/business/en-us/amp/brand-site/v2/bg/LI-Bug.svg.original.svg" alt="LinkedIn">
            Continue with LinkedIn
        </button>
        
        <div style="margin: 20px 0; color: #666; font-size: 14px;">
            or
        </div>
        
        <!-- Traditional Email/Password Login -->
        <form style="text-align: left;">
            <input type="email" placeholder="Email" style="width: 100%; padding: 12px; margin: 8px 0; border: 1px solid #ddd; border-radius: 4px;">
            <input type="password" placeholder="Password" style="width: 100%; padding: 12px; margin: 8px 0; border: 1px solid #ddd; border-radius: 4px;">
            <button type="submit" style="width: 100%; padding: 12px; margin: 8px 0; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
                Sign In
            </button>
        </form>
    </div>

    <script>
        // OAuth functions (from previous examples)
        const getOAuthUrl = async (provider) => {
            try {
                const response = await fetch('/api/v1/auth/oauth/authorize', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        provider,
                        redirectUri: window.location.origin + '/auth/callback',
                        scopes: ['openid', 'profile', 'email']
                    })
                });
                
                const result = await response.json();
                if (result.success) {
                    sessionStorage.setItem('oauth_state', result.data.state);
                    sessionStorage.setItem('oauth_provider', provider);
                    window.location.href = result.data.authUrl;
                } else {
                    alert('OAuth setup failed: ' + result.message);
                }
            } catch (error) {
                console.error('OAuth error:', error);
                alert('OAuth error: ' + error.message);
            }
        };
    </script>
</body>
</html>
```

## 🧪 Testing

### **Run OAuth Tests**
```bash
# Start the server
npm run dev

# In another terminal, run OAuth tests
npx tsx test-oauth-authentication.ts
```

### **Test Results**
The comprehensive test suite covers:
- ✅ OAuth providers endpoint
- ✅ Google OAuth URL generation
- ✅ LinkedIn OAuth URL generation
- ✅ Invalid provider rejection
- ✅ Invalid redirect URI rejection
- ✅ Missing fields validation
- ✅ Invalid code handling
- ✅ Custom scopes support
- ✅ Health check integration

## 📊 Database Schema

### **OAuthAccount Model**
```sql
CREATE TABLE "oauth_accounts" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "provider_user_id" TEXT NOT NULL,
    "email" TEXT,
    "name" TEXT,
    "avatar" TEXT,
    "access_token" TEXT,
    "refresh_token" TEXT,
    "expires_at" TIMESTAMP(3),
    "scope" TEXT,
    "token_type" TEXT DEFAULT 'Bearer',
    "id_token" TEXT,
    "profile_data" JSONB DEFAULT '{}',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "oauth_accounts_pkey" PRIMARY KEY ("id")
);
```

### **Indexes**
```sql
CREATE UNIQUE INDEX "oauth_accounts_provider_provider_user_id_key" ON "oauth_accounts"("provider", "provider_user_id");
CREATE UNIQUE INDEX "oauth_accounts_provider_email_key" ON "oauth_accounts"("provider", "email");
CREATE INDEX "oauth_accounts_user_id_idx" ON "oauth_accounts"("user_id");
CREATE INDEX "oauth_accounts_provider_idx" ON "oauth_accounts"("provider");
```

## 🔒 Security Best Practices

### **For Frontend Applications**
1. **Secure State Management**: Always verify state parameter
2. **HTTPS Only**: Use HTTPS in production for OAuth flows
3. **Token Storage**: Store tokens securely (preferably httpOnly cookies)
4. **CSRF Protection**: Implement CSRF protection for OAuth flows
5. **Input Validation**: Validate all OAuth parameters

### **For Backend Applications**
1. **Environment Variables**: Store OAuth secrets in environment variables
2. **Token Encryption**: Encrypt OAuth tokens in database
3. **Rate Limiting**: Implement rate limiting for OAuth endpoints
4. **Audit Logging**: Log all OAuth activities for security monitoring
5. **Token Rotation**: Implement token refresh and rotation

## 🔧 Troubleshooting

### **Common Issues**

#### **"OAuth provider not found or not configured"**
- Check environment variables are set correctly
- Verify OAUTH_ENABLED=true
- Check provider-specific configuration

#### **"Invalid redirect URI"**
- Ensure redirect URI matches exactly with provider configuration
- Check for trailing slashes or protocol mismatches
- Verify redirect URI is registered with OAuth provider

#### **"Invalid authorization code"**
- Authorization codes are single-use and time-limited
- Ensure code is used immediately after receiving
- Check for URL encoding issues

#### **"Invalid state parameter"**
- State parameter must match between authorization and callback
- Check state storage and retrieval logic
- Verify state is not expired or reused

### **Debug Mode**
Set `NODE_ENV=development` to enable detailed OAuth logging and status information.

## 🚀 Future Enhancements

### **Planned Providers**
- **Facebook Login** - Social authentication with Facebook
- **GitHub OAuth** - Developer-focused authentication
- **Microsoft OAuth** - Enterprise Microsoft accounts
- **Apple Sign In** - iOS and web authentication

### **Advanced Features**
- **Multi-Factor Authentication** - Additional security layer
- **Account Merging** - Merge accounts with multiple OAuth providers
- **Conditional Access** - Role-based OAuth access control
- **SSO Integration** - Enterprise SSO provider integration

## 🎯 Integration Examples

### **React Integration**
```jsx
import React, { useState, useEffect } from 'react';

const OAuthLogin = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Get available providers
    fetch('/api/v1/auth/oauth/providers')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setProviders(data.data.providers);
        }
      });
  }, []);

  const handleOAuthLogin = async (provider) => {
    setLoading(true);
    try {
      // Get authorization URL
      const response = await fetch('/api/v1/auth/oauth/authorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          redirectUri: `${window.location.origin}/auth/callback`,
          scopes: ['openid', 'profile', 'email']
        })
      });

      const result = await response.json();
      if (result.success) {
        // Store state and redirect
        sessionStorage.setItem('oauth_state', result.data.state);
        sessionStorage.setItem('oauth_provider', provider);
        window.location.href = result.data.authUrl;
      }
    } catch (error) {
      console.error('OAuth error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="oauth-login">
      <h2>Sign in to Skira Enterprise</h2>
      {providers.map(provider => (
        <button
          key={provider}
          onClick={() => handleOAuthLogin(provider)}
          disabled={loading}
          className={`oauth-button ${provider}-button`}
        >
          Continue with {provider.charAt(0).toUpperCase() + provider.slice(1)}
        </button>
      ))}
    </div>
  );
};

export default OAuthLogin;
```

### **Vue.js Integration**
```vue
<template>
  <div class="oauth-login">
    <h2>Sign in to Skira Enterprise</h2>
    <button
      v-for="provider in providers"
      :key="provider"
      @click="handleOAuthLogin(provider)"
      :disabled="loading"
      :class="`oauth-button ${provider}-button`"
    >
      Continue with {{ capitalize(provider) }}
    </button>
  </div>
</template>

<script>
export default {
  name: 'OAuthLogin',
  data() {
    return {
      providers: [],
      loading: false
    };
  },
  async mounted() {
    try {
      const response = await fetch('/api/v1/auth/oauth/providers');
      const data = await response.json();
      if (data.success) {
        this.providers = data.data.providers;
      }
    } catch (error) {
      console.error('Failed to load OAuth providers:', error);
    }
  },
  methods: {
    async handleOAuthLogin(provider) {
      this.loading = true;
      try {
        const response = await fetch('/api/v1/auth/oauth/authorize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider,
            redirectUri: `${window.location.origin}/auth/callback`,
            scopes: ['openid', 'profile', 'email']
          })
        });

        const result = await response.json();
        if (result.success) {
          sessionStorage.setItem('oauth_state', result.data.state);
          sessionStorage.setItem('oauth_provider', provider);
          window.location.href = result.data.authUrl;
        }
      } catch (error) {
        console.error('OAuth error:', error);
      } finally {
        this.loading = false;
      }
    },
    capitalize(str) {
      return str.charAt(0).toUpperCase() + str.slice(1);
    }
  }
};
</script>
```

---

**🎉 The OAuth Authentication System is now complete and ready for enterprise deployment!**
