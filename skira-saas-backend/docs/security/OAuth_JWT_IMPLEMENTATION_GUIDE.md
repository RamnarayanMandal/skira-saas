# OAuth 2.0 & JWT Authentication Implementation Guide

## Overview

This guide provides comprehensive examples for implementing OAuth 2.0 and JWT authentication using the enterprise onboarding system. It covers all supported providers and authentication flows.

## Supported OAuth 2.0 Providers

### 1. Google OAuth 2.0

#### Configuration
```javascript
const googleConfig = {
  authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenUrl: 'https://oauth2.googleapis.com/token',
  scopes: ['openid', 'email', 'profile'],
  responseType: 'code',
  redirectUrl: 'https://yourapp.com/auth/callback'
};
```

#### Implementation Example
```javascript
// 1. Initiate OAuth flow
async function initiateGoogleAuth() {
  const response = await fetch('/api/v1/onboarding/setup-oauth', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer your_jwt_token',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      provider: 'google',
      redirectUrl: 'https://yourapp.com/auth/callback',
      scopes: ['openid', 'email', 'profile']
    })
  });
  
  const config = await response.json();
  
  // Redirect user to Google auth
  const authUrl = \`\${config.data.config.authUrl}?\` +
    \`client_id=\${process.env.GOOGLE_CLIENT_ID}&\` +
    \`redirect_uri=\${encodeURIComponent(config.data.config.redirectUrl)}&\` +
    \`scope=\${encodeURIComponent(config.data.config.scopes.join(' '))}&\` +
    \`response_type=code&\` +
    \`state=\${generateSecureState()}\`;
    
  window.location.href = authUrl;
}

// 2. Handle callback
async function handleGoogleCallback(code, state) {
  // Verify state parameter
  if (!verifyState(state)) {
    throw new Error('Invalid state parameter');
  }
  
  // Exchange code for tokens
  const tokenResponse = await fetch(googleConfig.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: googleConfig.redirectUrl,
      grant_type: 'authorization_code'
    })
  });
  
  const tokens = await tokenResponse.json();
  
  // Get user info
  const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: {
      'Authorization': \`Bearer \${tokens.access_token}\`
    }
  });
  
  const userInfo = await userResponse.json();
  
  // Create or link user account
  return await linkOAuthAccount({
    provider: 'google',
    providerId: userInfo.id,
    email: userInfo.email,
    name: userInfo.name,
    tokens
  });
}
```

### 2. GitHub OAuth 2.0

#### Configuration
```javascript
const githubConfig = {
  authUrl: 'https://github.com/login/oauth/authorize',
  tokenUrl: 'https://github.com/login/oauth/access_token',
  scopes: ['user:email'],
  responseType: 'code',
  redirectUrl: 'https://yourapp.com/auth/github/callback'
};
```

#### Implementation Example
```javascript
// Express.js route handler
app.get('/auth/github', (req, res) => {
  const state = generateSecureState();
  req.session.oauthState = state;
  
  const authUrl = \`\${githubConfig.authUrl}?\` +
    \`client_id=\${process.env.GITHUB_CLIENT_ID}&\` +
    \`redirect_uri=\${encodeURIComponent(githubConfig.redirectUrl)}&\` +
    \`scope=\${encodeURIComponent(githubConfig.scopes.join(' '))}&\` +
    \`state=\${state}\`;
    
  res.redirect(authUrl);
});

app.get('/auth/github/callback', async (req, res) => {
  const { code, state } = req.query;
  
  // Verify state
  if (state !== req.session.oauthState) {
    return res.status(400).json({ error: 'Invalid state parameter' });
  }
  
  try {
    // Exchange code for access token
    const tokenResponse = await fetch(githubConfig.tokenUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code
      })
    });
    
    const tokens = await tokenResponse.json();
    
    // Get user data
    const userResponse = await fetch('https://api.github.com/user', {
      headers: {
        'Authorization': \`Bearer \${tokens.access_token}\`,
        'User-Agent': 'YourApp'
      }
    });
    
    const userData = await userResponse.json();
    
    // Get user email (if not public)
    const emailResponse = await fetch('https://api.github.com/user/emails', {
      headers: {
        'Authorization': \`Bearer \${tokens.access_token}\`,
        'User-Agent': 'YourApp'
      }
    });
    
    const emails = await emailResponse.json();
    const primaryEmail = emails.find(email => email.primary)?.email;
    
    // Process authentication
    const user = await processOAuthLogin({
      provider: 'github',
      providerId: userData.id.toString(),
      email: primaryEmail || userData.email,
      name: userData.name || userData.login,
      username: userData.login,
      tokens
    });
    
    res.json({ success: true, user });
    
  } catch (error) {
    res.status(500).json({ error: 'Authentication failed' });
  }
});
```

### 3. Microsoft Azure AD OAuth 2.0

#### Configuration
```javascript
const microsoftConfig = {
  authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
  tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
  scopes: ['openid', 'email', 'profile'],
  responseType: 'code',
  redirectUrl: 'https://yourapp.com/auth/microsoft/callback'
};
```

#### Implementation Example
```javascript
class MicrosoftOAuthService {
  async initiateAuth(req, res) {
    const state = crypto.randomBytes(32).toString('hex');
    const nonce = crypto.randomBytes(32).toString('hex');
    
    // Store state and nonce in session
    req.session.oauthState = state;
    req.session.oauthNonce = nonce;
    
    const authUrl = \`\${microsoftConfig.authUrl}?\` +
      \`client_id=\${process.env.MICROSOFT_CLIENT_ID}&\` +
      \`response_type=code&\` +
      \`redirect_uri=\${encodeURIComponent(microsoftConfig.redirectUrl)}&\` +
      \`scope=\${encodeURIComponent(microsoftConfig.scopes.join(' '))}&\` +
      \`state=\${state}&\` +
      \`nonce=\${nonce}\`;
      
    res.redirect(authUrl);
  }
  
  async handleCallback(req, res) {
    const { code, state } = req.query;
    
    if (state !== req.session.oauthState) {
      return res.status(400).json({ error: 'Invalid state parameter' });
    }
    
    try {
      // Exchange code for tokens
      const tokenResponse = await fetch(microsoftConfig.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: process.env.MICROSOFT_CLIENT_ID,
          client_secret: process.env.MICROSOFT_CLIENT_SECRET,
          code,
          redirect_uri: microsoftConfig.redirectUrl,
          grant_type: 'authorization_code'
        })
      });
      
      const tokens = await tokenResponse.json();
      
      // Decode ID token to get user info
      const idToken = jwt.decode(tokens.id_token);
      
      // Verify nonce
      if (idToken.nonce !== req.session.oauthNonce) {
        throw new Error('Invalid nonce');
      }
      
      const user = await this.processUser({
        provider: 'microsoft',
        providerId: idToken.sub,
        email: idToken.email,
        name: idToken.name,
        tokens
      });
      
      res.json({ success: true, user });
      
    } catch (error) {
      res.status(500).json({ error: 'Authentication failed' });
    }
  }
}
```

## JWT Token Management

### Token Structure
```javascript
// JWT Header
{
  "alg": "HS256",
  "typ": "JWT"
}

// JWT Payload
{
  "userId": "user_123",
  "email": "user@example.com",
  "organizationId": "org_456", 
  "role": "admin",
  "permissions": ["read", "write", "admin"],
  "sessionId": "session_789",
  "deviceId": "device_012",
  "iat": 1640995200,
  "exp": 1640998800,
  "iss": "your-api",
  "aud": "your-app"
}
```

### JWT Service Implementation
```javascript
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class JWTService {
  constructor() {
    this.accessTokenSecret = process.env.JWT_ACCESS_SECRET;
    this.refreshTokenSecret = process.env.JWT_REFRESH_SECRET;
    this.accessTokenExpiry = '15m';
    this.refreshTokenExpiry = '7d';
  }
  
  // Generate access token
  generateAccessToken(payload) {
    return jwt.sign(payload, this.accessTokenSecret, {
      expiresIn: this.accessTokenExpiry,
      issuer: 'your-api',
      audience: 'your-app'
    });
  }
  
  // Generate refresh token
  generateRefreshToken(payload) {
    return jwt.sign(payload, this.refreshTokenSecret, {
      expiresIn: this.refreshTokenExpiry,
      issuer: 'your-api',
      audience: 'your-app'
    });
  }
  
  // Verify access token
  verifyAccessToken(token) {
    try {
      return jwt.verify(token, this.accessTokenSecret, {
        issuer: 'your-api',
        audience: 'your-app'
      });
    } catch (error) {
      throw new Error('Invalid access token');
    }
  }
  
  // Verify refresh token
  verifyRefreshToken(token) {
    try {
      return jwt.verify(token, this.refreshTokenSecret, {
        issuer: 'your-api',
        audience: 'your-app'
      });
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }
  
  // Refresh tokens
  async refreshTokens(refreshToken) {
    const payload = this.verifyRefreshToken(refreshToken);
    
    // Check if refresh token is blacklisted
    const isBlacklisted = await this.isTokenBlacklisted(refreshToken);
    if (isBlacklisted) {
      throw new Error('Refresh token is blacklisted');
    }
    
    // Generate new tokens
    const newPayload = {
      userId: payload.userId,
      email: payload.email,
      organizationId: payload.organizationId,
      role: payload.role,
      permissions: payload.permissions,
      sessionId: payload.sessionId,
      deviceId: payload.deviceId
    };
    
    const newAccessToken = this.generateAccessToken(newPayload);
    const newRefreshToken = this.generateRefreshToken(newPayload);
    
    // Blacklist old refresh token
    await this.blacklistToken(refreshToken);
    
    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    };
  }
  
  // Blacklist token
  async blacklistToken(token) {
    const decoded = jwt.decode(token);
    const expiry = new Date(decoded.exp * 1000);
    
    // Store in Redis or database with expiry
    await redis.setex(\`blacklist:\${token}\`, 
      Math.floor((expiry - new Date()) / 1000), 
      'true'
    );
  }
  
  // Check if token is blacklisted
  async isTokenBlacklisted(token) {
    const result = await redis.get(\`blacklist:\${token}\`);
    return result === 'true';
  }
}
```

### Authentication Middleware
```javascript
const jwtService = new JWTService();

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }
    
    const token = authHeader.substring(7);
    
    // Check if token is blacklisted
    const isBlacklisted = await jwtService.isTokenBlacklisted(token);
    if (isBlacklisted) {
      return res.status(401).json({ error: 'Token is blacklisted' });
    }
    
    // Verify token
    const payload = jwtService.verifyAccessToken(token);
    
    // Attach user info to request
    req.user = {
      userId: payload.userId,
      email: payload.email,
      organizationId: payload.organizationId,
      role: payload.role,
      permissions: payload.permissions,
      sessionId: payload.sessionId,
      deviceId: payload.deviceId
    };
    
    next();
    
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    return res.status(401).json({ error: 'Invalid token' });
  }
}
```

## Complete Authentication Flow Examples

### React.js Frontend Integration

#### Authentication Context
```javascript
import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      localStorage.setItem('accessToken', action.payload.accessToken);
      localStorage.setItem('refreshToken', action.payload.refreshToken);
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        tokens: action.payload.tokens
      };
    case 'LOGOUT':
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        tokens: null
      };
    case 'TOKEN_REFRESHED':
      localStorage.setItem('accessToken', action.payload.accessToken);
      localStorage.setItem('refreshToken', action.payload.refreshToken);
      return {
        ...state,
        tokens: action.payload
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    isAuthenticated: false,
    user: null,
    tokens: null,
    loading: true
  });
  
  // API client with automatic token refresh
  const apiClient = {
    async request(url, options = {}) {
      const token = localStorage.getItem('accessToken');
      
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': \`Bearer \${token}\`,
          ...options.headers
        }
      });
      
      if (response.status === 401) {
        // Try to refresh token
        const refreshed = await this.refreshTokens();
        if (refreshed) {
          // Retry original request
          return this.request(url, options);
        } else {
          // Redirect to login
          dispatch({ type: 'LOGOUT' });
          window.location.href = '/login';
          return;
        }
      }
      
      return response;
    },
    
    async refreshTokens() {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) return false;
      
      try {
        const response = await fetch('/api/v1/auth/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken })
        });
        
        if (response.ok) {
          const tokens = await response.json();
          dispatch({ type: 'TOKEN_REFRESHED', payload: tokens.data });
          return true;
        }
      } catch (error) {
        console.error('Token refresh failed:', error);
      }
      
      return false;
    }
  };
  
  // OAuth login functions
  const loginWithGoogle = () => {
    window.location.href = '/api/v1/auth/oauth/google/authorize';
  };
  
  const loginWithGitHub = () => {
    window.location.href = '/api/v1/auth/oauth/github/authorize';
  };
  
  const loginWithOTP = async (mobileNumber, otp) => {
    try {
      const response = await fetch('/api/v1/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobileNumber, otp })
      });
      
      if (response.ok) {
        const result = await response.json();
        dispatch({ type: 'LOGIN_SUCCESS', payload: result.data });
        return result;
      } else {
        throw new Error('OTP verification failed');
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };
  
  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await fetch('/api/v1/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken })
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: 'LOGOUT' });
    }
  };
  
  return (
    <AuthContext.Provider value={{
      ...state,
      apiClient,
      loginWithGoogle,
      loginWithGitHub,
      loginWithOTP,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

#### OAuth Callback Handler
```javascript
// components/OAuthCallback.jsx
import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const OAuthCallback = () => {
  const { dispatch } = useAuth();
  
  useEffect(() => {
    const handleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');
      const error = urlParams.get('error');
      
      if (error) {
        console.error('OAuth error:', error);
        window.location.href = '/login?error=oauth_failed';
        return;
      }
      
      if (code && state) {
        try {
          // The backend handles the code exchange
          const response = await fetch(\`/api/v1/auth/oauth/callback?code=\${code}&state=\${state}\`, {
            method: 'GET'
          });
          
          if (response.ok) {
            const result = await response.json();
            dispatch({ type: 'LOGIN_SUCCESS', payload: result.data });
            window.location.href = '/dashboard';
          } else {
            throw new Error('OAuth callback failed');
          }
        } catch (error) {
          console.error('OAuth callback error:', error);
          window.location.href = '/login?error=oauth_failed';
        }
      }
    };
    
    handleCallback();
  }, [dispatch]);
  
  return <div>Processing authentication...</div>;
};

export default OAuthCallback;
```

### Node.js Backend Integration

#### Complete Authentication Service
```javascript
class AuthenticationService {
  constructor() {
    this.jwtService = new JWTService();
    this.otpService = new OTPService();
    this.sessionService = new SessionService();
  }
  
  // OTP-based authentication
  async authenticateWithOTP(mobileNumber, otp, deviceInfo) {
    // Verify OTP
    const otpValid = await this.otpService.verifyOTP(mobileNumber, otp);
    if (!otpValid) {
      throw new Error('Invalid OTP');
    }
    
    // Get or create user
    let user = await User.findOne({ mobileNumber });
    if (!user) {
      user = await User.create({ 
        mobileNumber,
        isActive: true,
        createdAt: new Date()
      });
    }
    
    // Create session
    const session = await this.sessionService.createSession({
      userId: user.id,
      deviceInfo,
      ipAddress: deviceInfo.ipAddress
    });
    
    // Generate tokens
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      organizationId: user.organizationId,
      role: user.role,
      permissions: user.permissions,
      sessionId: session.id,
      deviceId: deviceInfo.deviceId
    };
    
    const accessToken = this.jwtService.generateAccessToken(tokenPayload);
    const refreshToken = this.jwtService.generateRefreshToken(tokenPayload);
    
    return {
      user,
      tokens: { accessToken, refreshToken },
      session
    };
  }
  
  // OAuth authentication
  async authenticateWithOAuth(provider, oauthData) {
    const { providerId, email, name, tokens } = oauthData;
    
    // Check if OAuth account exists
    let oauthAccount = await OAuthAccount.findOne({
      provider,
      providerId
    });
    
    let user;
    
    if (oauthAccount) {
      // Existing OAuth account
      user = await User.findById(oauthAccount.userId);
      
      // Update OAuth tokens
      await OAuthAccount.updateOne(
        { _id: oauthAccount._id },
        { 
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          lastUsedAt: new Date()
        }
      );
    } else {
      // New OAuth account - check if user exists by email
      user = await User.findOne({ email });
      
      if (!user) {
        // Create new user
        user = await User.create({
          email,
          fullName: name,
          isActive: true,
          createdAt: new Date()
        });
      }
      
      // Create OAuth account link
      await OAuthAccount.create({
        userId: user.id,
        provider,
        providerId,
        email,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        createdAt: new Date()
      });
    }
    
    // Generate JWT tokens
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      organizationId: user.organizationId,
      role: user.role,
      permissions: user.permissions
    };
    
    const accessToken = this.jwtService.generateAccessToken(tokenPayload);
    const refreshToken = this.jwtService.generateRefreshToken(tokenPayload);
    
    return {
      user,
      tokens: { accessToken, refreshToken }
    };
  }
}
```

## Security Best Practices

### Environment Variables
```bash
# .env
JWT_ACCESS_SECRET=your_super_secure_access_token_secret_min_32_chars
JWT_REFRESH_SECRET=your_super_secure_refresh_token_secret_min_32_chars

# OAuth Provider Credentials
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

MICROSOFT_CLIENT_ID=your_microsoft_client_id
MICROSOFT_CLIENT_SECRET=your_microsoft_client_secret

# Redis for token blacklisting
REDIS_URL=redis://localhost:6379

# Session security
SESSION_SECRET=your_session_secret_min_32_chars
```

### Token Security
1. **Use secure secrets**: Minimum 32 characters, cryptographically random
2. **Short-lived access tokens**: 15 minutes or less
3. **Implement token rotation**: Rotate refresh tokens on each use
4. **Token blacklisting**: Blacklist tokens on logout
5. **Secure token storage**: HTTPOnly cookies for web, secure storage for mobile

### OAuth Security
1. **State parameter**: Always use and verify state parameter
2. **Nonce**: Use nonce for OpenID Connect flows
3. **PKCE**: Implement PKCE for public clients
4. **Secure redirect URIs**: Validate redirect URIs strictly
5. **Scope limitation**: Request minimum required scopes

This comprehensive guide provides everything needed to implement robust OAuth 2.0 and JWT authentication in your applications using the enterprise onboarding system.
