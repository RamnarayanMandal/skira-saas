# 🌐 Frontend Development Guide for Skira Backend Integration

## 📋 Overview

This comprehensive guide outlines all the frontend features that need to be developed to integrate with the **Skira Enterprise Backend API**. The backend provides a complete enterprise-grade authentication, organization management, API key management, and notification system.

## 🎯 Frontend Application Architecture

### Core Application Structure

```text
Frontend Application
├── Authentication Module
│   ├── Login/Registration Flow
│   ├── OTP Verification
│   ├── OAuth Social Login
│   └── Token Management
├── Organization Dashboard
│   ├── Organization Management
│   ├── Member Management
│   ├── Project Management
│   └── Settings
├── API Key Management
│   ├── Key Generation & Management
│   ├── Usage Analytics
│   ├── Security Settings
│   └── Documentation
├── User Profile
│   ├── Profile Management
│   ├── Notification Preferences
│   ├── Security Settings
│   └── Activity Logs
└── Admin Features
    ├── Security Dashboard
    ├── System Analytics
    ├── User Management
    └── System Health
```

## 🔐 Authentication & Onboarding Features

### 1. **Registration & Login Flow**

#### Components Needed:
- **Login Form Component** - Mobile number input with OTP generation
- **OTP Verification Component** - OTP input with timer and resend functionality
- **Social Login Component** - OAuth buttons for Google, GitHub, Microsoft, Apple
- **Registration Form Component** - Complete profile setup

#### API Integration Flow:

```typescript
// 1. Generate OTP
const generateOTP = async (mobileNumber: string) => {
  const response = await fetch('/api/v1/auth/otp/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      mobileNumber,
      fullName: userData.fullName // if registration
    })
  });
  return response.json();
};

// 2. Verify OTP
const verifyOTP = async (mobileNumber: string, otp: string) => {
  const response = await fetch('/api/v1/auth/otp/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mobileNumber, otp })
  });
  const result = await response.json();
  
  // Store tokens
  localStorage.setItem('accessToken', result.data.tokens.accessToken);
  localStorage.setItem('refreshToken', result.data.tokens.refreshToken);
  
  return result;
};

// 3. OAuth Social Login
const loginWithGoogle = () => {
  window.location.href = '/api/v1/auth/oauth/google/authorize';
};
```

#### Frontend Requirements:

**Form Validation:**
- Mobile number format validation (`+1234567890`)
- OTP format validation (6-digit numeric)
- Email validation for registration
- Password strength validation (if implementing password auth)

**UX Features:**
- OTP timer with countdown (15 minutes)
- Resend OTP functionality with rate limiting
- Loading states for all async operations
- Error handling and user feedback

### 2. **Enterprise Onboarding Flow**

#### Components Needed:
- **Organization Setup Component** - Organization creation and configuration
- **Team Invitation Component** - Invite team members with roles
- **API Key Setup Component** - Generate initial API keys
- **Onboarding Progress Component** - Track completion status

#### API Integration:

```typescript
// Complete Registration with Organization
const completeRegistration = async (registrationData) => {
  const response = await fetch('/api/v1/onboarding/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mobileNumber: '+1234567890',
      otp: '123456',
      fullName: 'John Doe',
      email: 'john@company.com',
      organizationName: 'Acme Corp',
      organizationSlug: 'acme-corp',
      industry: 'TECHNOLOGY',
      teamSize: '11-50',
      website: 'https://acme.com',
      useCase: 'Mobile app backend'
    })
  });
  return response.json();
};

// Get Onboarding Status
const getOnboardingStatus = async () => {
  const response = await fetch('/api/v1/onboarding/status', {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};
```

#### Frontend Features:
- **Multi-step Registration Wizard** - Progressive form with validation
- **Industry Selection** - Dropdown with predefined industries
- **Team Size Selection** - Radio buttons or dropdown
- **Progress Tracking** - Visual progress indicator
- **Auto-save** - Save progress on each step

## 🏢 Organization Management Features

### 1. **Organization Dashboard**

#### Components Needed:
- **Organization Overview Component** - Stats, member count, API usage
- **Member List Component** - Table with member roles and status
- **Project List Component** - Organization projects with environments
- **Usage Analytics Component** - Charts and metrics

#### API Integration:

```typescript
// Get Organization Details
const getOrganization = async (orgId: string) => {
  const response = await fetch(`/api/v1/organizations/${orgId}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};

// List Organization Members
const getMembers = async (orgId: string, page = 1, search = '') => {
  const response = await fetch(`/api/v1/organizations/${orgId}/members?page=${page}&search=${search}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};

// Get Organization Analytics
const getAnalytics = async (orgId: string, timeRange = '30d') => {
  const response = await fetch(`/api/v1/organizations/${orgId}/analytics?timeRange=${timeRange}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};
```

### 2. **Member Management**

#### Components Needed:
- **Invite Member Modal** - Form to invite new members
- **Member Role Selector** - Dropdown with role descriptions
- **Member Actions Component** - Edit/Remove/Resend invitation actions
- **Role Permissions Component** - Display role capabilities

#### Role-Based Access Control:

```typescript
const USER_ROLES = {
  OWNER: {
    label: 'Owner',
    description: 'Full organization control',
    permissions: ['*']
  },
  ADMIN: {
    label: 'Admin', 
    description: 'Administrative functions and member management',
    permissions: ['read', 'write', 'manage_members', 'manage_projects']
  },
  DEVELOPER: {
    label: 'Developer',
    description: 'API key creation and project management', 
    permissions: ['read', 'write', 'create_api_keys', 'manage_projects']
  },
  MEMBER: {
    label: 'Member',
    description: 'Basic organization access',
    permissions: ['read']
  },
  BILLING: {
    label: 'Billing',
    description: 'Billing and analytics access',
    permissions: ['read', 'view_billing', 'view_analytics']
  },
  VIEWER: {
    label: 'Viewer',
    description: 'Read-only access',
    permissions: ['read']
  }
};

// Invite Member
const inviteMember = async (orgId: string, memberData) => {
  const response = await fetch(`/api/v1/organizations/${orgId}/members/invite`, {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: memberData.email,
      role: memberData.role,
      permissions: memberData.permissions
    })
  });
  return response.json();
};
```

### 3. **Project Management**

#### Components Needed:
- **Project Creation Form** - Create new projects with environments
- **Project List Component** - Display projects with status
- **Environment Selector** - Switch between DEV/STAGING/PROD
- **Project Settings Component** - Configure project details

#### API Integration:

```typescript
// Create Project
const createProject = async (orgId: string, projectData) => {
  const response = await fetch(`/api/v1/organizations/${orgId}/projects`, {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: projectData.name,
      description: projectData.description,
      environment: projectData.environment // DEVELOPMENT, STAGING, PRODUCTION, TESTING
    })
  });
  return response.json();
};
```

## 🔑 API Key Management Features

### 1. **API Key Dashboard**

#### Components Needed:
- **API Key List Component** - Table with key details and actions
- **Create Key Modal** - Form to create new API keys
- **Key Usage Chart Component** - Visual usage analytics
- **Key Security Settings** - IP whitelisting, rate limits, scopes

#### API Integration:

```typescript
// List API Keys
const getApiKeys = async (page = 1, environment = 'all') => {
  const response = await fetch(`/api/v1/api-keys?page=${page}&environment=${environment}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};

// Create API Key
const createApiKey = async (keyData) => {
  const response = await fetch('/api/v1/api-keys', {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: keyData.name,
      environment: keyData.environment,
      permissions: keyData.permissions,
      rateLimit: keyData.rateLimit,
      ipWhitelist: keyData.ipWhitelist,
      expiresAt: keyData.expiresAt
    })
  });
  return response.json();
};

// Get API Key Usage Analytics
const getKeyUsage = async (keyId: string, timeRange = '7d') => {
  const response = await fetch(`/api/v1/api-keys/${keyId}/usage?timeRange=${timeRange}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};
```

### 2. **Key Security Features**

#### Components Needed:
- **IP Whitelist Manager** - Add/remove IP addresses
- **Rate Limit Configuration** - Set request limits
- **Scope Permission Selector** - Choose API permissions
- **Key Regeneration Modal** - Regenerate compromised keys

#### Security Settings:

```typescript
const API_KEY_SCOPES = {
  READ: { label: 'Read', description: 'View data and resources' },
  WRITE: { label: 'Write', description: 'Create and modify resources' },
  DELETE: { label: 'Delete', description: 'Remove resources' },
  ADMIN: { label: 'Admin', description: 'Administrative functions' }
};

const ENVIRONMENT_TYPES = {
  DEVELOPMENT: { label: 'Development', color: 'blue', maxRate: 10000 },
  STAGING: { label: 'Staging', color: 'yellow', maxRate: 5000 },
  PRODUCTION: { label: 'Production', color: 'green', maxRate: 1000 },
  TESTING: { label: 'Testing', color: 'purple', maxRate: 10000 }
};
```

## 📨 Notification System Features

### 1. **Notification Center**

#### Components Needed:
- **Notification List Component** - Display notifications with status
- **Send Notification Modal** - Create and send notifications
- **Template Manager** - Create and manage notification templates
- **Delivery Analytics** - Track delivery success rates

#### API Integration:

```typescript
// Send Notification
const sendNotification = async (notificationData) => {
  const response = await fetch('/api/v1/notifications/send', {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      type: notificationData.type, // SMS, EMAIL, PUSH, IN_APP
      recipients: notificationData.recipients,
      template: notificationData.template,
      data: notificationData.data,
      priority: notificationData.priority // LOW, NORMAL, HIGH, URGENT
    })
  });
  return response.json();
};

// Get Notification History
const getNotificationHistory = async (page = 1, status = 'all') => {
  const response = await fetch(`/api/v1/notifications/history?page=${page}&status=${status}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};

// Get Notification Analytics
const getNotificationAnalytics = async (timeRange = '30d') => {
  const response = await fetch(`/api/v1/notifications/analytics?timeRange=${timeRange}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};
```

### 2. **Template Management**

#### Components Needed:
- **Template Editor** - Rich text editor for templates
- **Variable Inserter** - Add dynamic variables to templates
- **Template Preview** - Preview templates with sample data
- **Template Categories** - Organize templates by type

#### Template System:

```typescript
const NOTIFICATION_TYPES = {
  SMS: { label: 'SMS', icon: 'phone', maxLength: 160 },
  EMAIL: { label: 'Email', icon: 'mail', maxLength: null },
  PUSH: { label: 'Push', icon: 'bell', maxLength: 120 },
  IN_APP: { label: 'In-App', icon: 'app', maxLength: 500 }
};

const TEMPLATE_CATEGORIES = {
  AUTHENTICATION: { label: 'Authentication', color: 'blue' },
  MARKETING: { label: 'Marketing', color: 'green' },
  TRANSACTIONAL: { label: 'Transactional', color: 'orange' },
  SYSTEM: { label: 'System', color: 'gray' }
};

// Create Template
const createTemplate = async (templateData) => {
  const response = await fetch('/api/v1/notifications/templates', {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: templateData.name,
      type: templateData.type,
      category: templateData.category,
      subject: templateData.subject, // for EMAIL
      body: templateData.body,
      variables: templateData.variables // {{VARIABLE}} placeholders
    })
  });
  return response.json();
};
```

## 👤 User Profile & Settings Features

### 1. **Profile Management**

#### Components Needed:
- **Profile Information Form** - Edit basic profile details
- **Avatar Upload Component** - Profile picture management
- **Security Settings** - Password, 2FA, device management
- **Activity Timeline** - User activity logs

#### API Integration:

```typescript
// Get User Profile
const getUserProfile = async () => {
  const response = await fetch('/api/v1/users/me', {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};

// Update Profile
const updateProfile = async (profileData) => {
  const response = await fetch('/api/v1/users/me', {
    method: 'PUT',
    headers: { 
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(profileData)
  });
  return response.json();
};
```

### 2. **Notification Preferences**

#### Components Needed:
- **Preference Settings Form** - Enable/disable notification types
- **Channel Configuration** - Configure SMS, email, push preferences
- **Frequency Settings** - Set notification frequency limits

#### API Integration:

```typescript
// Get Notification Preferences
const getNotificationPreferences = async () => {
  const response = await fetch('/api/v1/notifications/preferences', {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};

// Update Preferences
const updateNotificationPreferences = async (preferences) => {
  const response = await fetch('/api/v1/notifications/preferences', {
    method: 'PUT',
    headers: { 
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(preferences)
  });
  return response.json();
};
```

## 🛡️ Security & Admin Features

### 1. **Security Dashboard** (Admin Only)

#### Components Needed:
- **Security Events Table** - Display security incidents
- **Threat Analytics Chart** - Visualize security metrics
- **IP Management Component** - Block/unblock IP addresses
- **Security Alerts** - Real-time security notifications

#### API Integration:

```typescript
// Get Security Events
const getSecurityEvents = async (page = 1, level = 'all') => {
  const response = await fetch(`/api/v1/security/events?page=${page}&level=${level}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};

// Get Security Analytics
const getSecurityAnalytics = async (timeRange = '30d') => {
  const response = await fetch(`/api/v1/security/analytics?timeRange=${timeRange}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};

// Block IP Address
const blockIP = async (ipAddress: string, reason: string) => {
  const response = await fetch('/api/v1/security/block-ip', {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ ipAddress, reason })
  });
  return response.json();
};
```

## 🔄 Token Management & Authentication Context

### Authentication Context Implementation:

```typescript
import React, { createContext, useContext, useReducer, useEffect } from 'react';

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  tokens: Tokens | null;
  loading: boolean;
}

const AuthContext = createContext<AuthState | null>(null);

const authReducer = (state: AuthState, action: any) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      localStorage.setItem('accessToken', action.payload.accessToken);
      localStorage.setItem('refreshToken', action.payload.refreshToken);
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        tokens: action.payload.tokens,
        loading: false
      };
    case 'LOGOUT':
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        tokens: null,
        loading: false
      };
    case 'TOKEN_REFRESHED':
      localStorage.setItem('accessToken', action.payload.accessToken);
      return {
        ...state,
        tokens: action.payload,
        loading: false
      };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    isAuthenticated: false,
    user: null,
    tokens: null,
    loading: true
  });

  // Auto-refresh tokens
  useEffect(() => {
    const refreshToken = async () => {
      const token = localStorage.getItem('refreshToken');
      if (token) {
        try {
          const response = await fetch('/api/v1/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: token })
          });
          
          if (response.ok) {
            const result = await response.json();
            dispatch({ type: 'TOKEN_REFRESHED', payload: result.data });
          } else {
            dispatch({ type: 'LOGOUT' });
          }
        } catch (error) {
          dispatch({ type: 'LOGOUT' });
        }
      }
      dispatch({ type: 'SET_LOADING', payload: false });
    };

    refreshToken();

    // Set up automatic token refresh
    const interval = setInterval(refreshToken, 14 * 60 * 1000); // 14 minutes
    return () => clearInterval(interval);
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
};
```

## 📡 API Client & Request Interceptors

### API Client Implementation:

```typescript
class ApiClient {
  private baseURL: string;
  private accessToken: string | null;

  constructor(baseURL: string = '/api/v1') {
    this.baseURL = baseURL;
    this.accessToken = localStorage.getItem('accessToken');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.accessToken && { 'Authorization': `Bearer ${this.accessToken}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (response.status === 401) {
        // Token expired, try to refresh
        await this.refreshToken();
        // Retry request with new token
        config.headers = {
          ...config.headers,
          'Authorization': `Bearer ${this.accessToken}`
        };
        const retryResponse = await fetch(url, config);
        return retryResponse.json();
      }
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Request failed');
      }
      
      return response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  private async refreshToken(): Promise<void> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${this.baseURL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    if (response.ok) {
      const result = await response.json();
      this.accessToken = result.data.accessToken;
      localStorage.setItem('accessToken', result.data.accessToken);
      localStorage.setItem('refreshToken', result.data.refreshToken);
    } else {
      // Refresh failed, redirect to login
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
    }
  }

  // API Methods
  public get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  public post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  public put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  public delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
```

## 📊 Real-time Features & WebSocket Integration

### Real-time Notifications:

```typescript
class NotificationService {
  private socket: WebSocket | null = null;

  connect(accessToken: string) {
    this.socket = new WebSocket(`ws://localhost:3000/notifications?token=${accessToken}`);
    
    this.socket.onmessage = (event) => {
      const notification = JSON.parse(event.data);
      this.handleNotification(notification);
    };
  }

  private handleNotification(notification: any) {
    // Display toast notification
    // Update notification count
    // Trigger UI updates
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}
```

## 🎨 UI/UX Considerations

### Design System Components:

1. **Authentication Components**
   - Modern login forms with social login options
   - OTP input with auto-focus and paste support
   - Progress indicators for multi-step flows

2. **Dashboard Components**
   - Responsive grid layouts for metrics
   - Interactive charts using Chart.js or D3
   - Data tables with sorting, filtering, pagination

3. **Form Components**
   - Form validation with real-time feedback
   - Auto-save functionality
   - Loading states and error handling

4. **Navigation**
   - Sidebar navigation with role-based menu items
   - Breadcrumb navigation
   - Quick actions and search

### Responsive Design:
- Mobile-first approach
- Tablet and desktop optimizations
- Touch-friendly interactions
- Offline support where applicable

## 🚀 Development Best Practices

### State Management:
- Use Context API or Redux for global state
- Local state for component-specific data
- Optimistic updates for better UX

### Error Handling:
- Global error boundary components
- User-friendly error messages
- Retry mechanisms for failed requests

### Performance:
- Code splitting for large applications
- Lazy loading for components and routes
- Caching strategies for API responses
- Debounced search and inputs

### Security:
- Secure token storage (consider HttpOnly cookies)
- XSS protection for user inputs
- CSRF protection for state-changing operations
- Input validation on frontend and backend

## 📚 Required Third-party Libraries

### Core Libraries:
- **React/Vue/Angular** - Frontend framework
- **React Router/Vue Router** - Client-side routing
- **Axios/Fetch** - HTTP client
- **React Query/SWR** - Data fetching and caching

### UI Libraries:
- **Material-UI/Ant Design/Chakra UI** - Component library
- **React Hook Form/Formik** - Form management
- **Chart.js/Recharts** - Data visualization
- **React Toastify** - Notifications

### Utility Libraries:
- **Date-fns/Moment.js** - Date manipulation
- **Lodash** - Utility functions
- **Yup/Zod** - Schema validation
- **Socket.io** - Real-time communication

## 🔗 Backend API Endpoints Summary

### Authentication
- `POST /api/v1/auth/otp/generate` - Generate OTP
- `POST /api/v1/auth/otp/verify` - Verify OTP
- `POST /api/v1/auth/refresh` - Refresh tokens
- `POST /api/v1/auth/logout` - Logout

### Users
- `GET /api/v1/users/me` - Get user profile
- `PUT /api/v1/users/me` - Update profile

### Organizations
- `GET /api/v1/organizations` - List organizations
- `POST /api/v1/organizations` - Create organization
- `GET /api/v1/organizations/{id}` - Get organization
- `GET /api/v1/organizations/{id}/members` - List members
- `POST /api/v1/organizations/{id}/members/invite` - Invite member

### API Keys
- `GET /api/v1/api-keys` - List API keys
- `POST /api/v1/api-keys` - Create API key
- `GET /api/v1/api-keys/{id}/usage` - Get usage analytics
- `DELETE /api/v1/api-keys/{id}` - Revoke API key

### Notifications
- `POST /api/v1/notifications/send` - Send notification
- `GET /api/v1/notifications/history` - Get history
- `GET /api/v1/notifications/preferences` - Get preferences
- `PUT /api/v1/notifications/preferences` - Update preferences

### Security (Admin)
- `GET /api/v1/security/events` - Security events
- `GET /api/v1/security/analytics` - Security analytics
- `POST /api/v1/security/block-ip` - Block IP

## 🎯 Implementation Roadmap

### Phase 1: Core Authentication (Week 1-2)
1. Set up project structure and routing
2. Implement login/registration flow
3. Add OTP verification
4. Set up token management and auth context

### Phase 2: Dashboard & Organizations (Week 3-4)
1. Create organization dashboard
2. Implement member management
3. Add project management features
4. Build analytics components

### Phase 3: API Key Management (Week 5-6)
1. Create API key dashboard
2. Implement key creation and management
3. Add usage analytics
4. Build security settings

### Phase 4: Advanced Features (Week 7-8)
1. Add notification management
2. Implement admin security features
3. Add real-time updates
4. Polish UI/UX and add animations

### Phase 5: Testing & Optimization (Week 9-10)
1. Write unit and integration tests
2. Performance optimization
3. Security auditing
4. Documentation and deployment

This comprehensive guide provides everything needed to build a modern, enterprise-grade frontend application that seamlessly integrates with the Skira Backend API system.

---
*Frontend Development Guide - Created: August 3, 2025*
*Compatible with: Skira Enterprise Backend API v1.0*
*Framework Agnostic: React, Vue, Angular examples provided*
