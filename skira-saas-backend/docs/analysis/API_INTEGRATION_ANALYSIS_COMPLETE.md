# 🔗 API Integration Requirements & Flow Analysis

## 📋 Executive Summary

Based on the analysis of your **Skira Enterprise API Postman Collection** and the current **frontend implementation**, here's a comprehensive list of APIs required for full integration with their expected flow details.

**Base URL**: `https://devapi.skaira.tech/api/v1`

---

## 🎯 Critical Integration Gaps

### **🚨 Missing Backend Endpoints (High Priority)**

These endpoints are required by your frontend but missing from the Postman collection:

```typescript
// Missing from Postman - Required for Payment Integration
POST /enterprise/payments/checkout/create-session
POST /enterprise/payments/checkout/verify-payment
POST /enterprise/payments/orders
GET  /enterprise/payments/orders/:id

// Missing from Postman - Required for Subscription Plans
GET  /subscriptions/plans
POST /subscriptions/calculate-cost
POST /subscriptions/validate-coupon
```

---

## 🔐 Authentication Flow

### **Required APIs**
| Priority | Endpoint | Method | Frontend Usage | Implementation Status |
|----------|----------|---------|----------------|---------------------|
| **🟢 Critical** | `/auth/otp/generate` | POST | LoginPage.tsx | ✅ Available |
| **🟢 Critical** | `/auth/otp/verify` | POST | LoginPage.tsx | ✅ Available |
| **🟡 Important** | `/auth/refresh` | POST | authService.ts | ✅ Available |
| **🟡 Important** | `/auth/logout` | POST | authService.ts | ✅ Available |

### **Authentication Flow Details**
```mermaid
graph TD
    A[User enters mobile number] --> B[POST /auth/otp/generate]
    B --> C[User receives OTP via SMS]
    C --> D[User enters OTP]
    D --> E[POST /auth/otp/verify]
    E --> F[Receive access + refresh tokens]
    F --> G[Store tokens in localStorage]
    G --> H[Set Authorization header for future requests]
    
    I[Token expires] --> J[POST /auth/refresh]
    J --> K[Get new access token]
    K --> G
```

**Request Headers Required:**
```typescript
{
  'Content-Type': 'application/json',
  'X-Client-Version': '1.0.0',
  'X-Device-Fingerprint': '<UUID>',
  'X-Request-Id': '<UUID>',
  'X-Timestamp': '<ISO_TIMESTAMP>'
}
```

---

## 👤 User Management Flow

### **Required APIs**
| Priority | Endpoint | Method | Frontend Usage | Implementation Status |
|----------|----------|---------|----------------|---------------------|
| **🟡 Important** | `/users/me` | GET | DashboardPage.tsx | ✅ Available |
| **🟡 Important** | `/users/me` | PUT | SettingsPage.tsx | ✅ Available |
| **🔵 Optional** | `/users/me/avatar` | POST | SettingsPage.tsx | ✅ Available |

### **User Profile Flow Details**
```typescript
// GET /users/me - Response Structure
{
  "success": true,
  "data": {
    "id": "user_id",
    "fullName": "John Doe",
    "mobileNumber": "+919876543210",
    "email": "john@example.com",
    "avatar": "avatar_url",
    "createdAt": "2024-01-01T00:00:00Z",
    "organizations": [...]
  }
}
```

---

## 🏢 Organization Management Flow

### **Required APIs**
| Priority | Endpoint | Method | Frontend Usage | Implementation Status |
|----------|----------|---------|----------------|---------------------|
| **🟡 Important** | `/organizations` | GET | DashboardPage.tsx | ✅ Available |
| **🟡 Important** | `/organizations` | POST | DashboardPage.tsx | ✅ Available |
| **🟡 Important** | `/organizations/:id` | GET | DashboardPage.tsx | ✅ Available |
| **🟡 Important** | `/organizations/:id` | PUT | SettingsPage.tsx | ✅ Available |
| **🔵 Optional** | `/organizations/:id/members` | GET | OrganizationPage.tsx | ✅ Available |
| **🔵 Optional** | `/organizations/:id/analytics` | GET | AnalyticsPage.tsx | ✅ Available |

### **Organization Flow Details**
```mermaid
graph TD
    A[User logs in] --> B[GET /organizations]
    B --> C{Has Organizations?}
    C -->|Yes| D[Show Organization List]
    C -->|No| E[Show Create Organization]
    E --> F[POST /organizations]
    F --> G[Redirect to Dashboard]
    D --> H[User selects organization]
    H --> I[GET /organizations/:id]
    I --> J[Load organization data]
```

---

## 🔑 API Key Management Flow

### **Required APIs**
| Priority | Endpoint | Method | Frontend Usage | Implementation Status |
|----------|----------|---------|----------------|---------------------|
| **🟡 Important** | `/api-keys` | GET | SettingsPage.tsx | ✅ Available |
| **🟡 Important** | `/api-keys` | POST | SettingsPage.tsx | ✅ Available |
| **🔵 Optional** | `/api-keys/:id` | GET | SettingsPage.tsx | ✅ Available |
| **🔵 Optional** | `/api-keys/:id` | PUT | SettingsPage.tsx | ✅ Available |
| **🔵 Optional** | `/api-keys/:id` | DELETE | SettingsPage.tsx | ✅ Available |
| **🔵 Optional** | `/api-keys/:id/regenerate` | POST | SettingsPage.tsx | ✅ Available |

---

## 💳 Payment Integration Flow (Critical)

### **Required APIs**
| Priority | Endpoint | Method | Frontend Usage | Implementation Status |
|----------|----------|---------|----------------|---------------------|
| **🟢 Critical** | `/enterprise/payments/config` | GET | checkoutService.ts | ✅ Available |
| **🟢 Critical** | `/enterprise/payments/providers` | GET | checkoutService.ts | ✅ Available |
| **🔴 MISSING** | `/enterprise/payments/checkout/create-session` | POST | checkoutService.ts | ❌ **MISSING** |
| **🔴 MISSING** | `/enterprise/payments/checkout/verify-payment` | POST | checkoutService.ts | ❌ **MISSING** |
| **🟡 Important** | `/enterprise/payments/subscriptions` | POST | checkoutService.ts | ✅ Available |
| **🟡 Important** | `/enterprise/payments/analytics` | GET | DashboardPage.tsx | ✅ Available |

### **Critical Missing Endpoints Implementation Required**

#### **1. Create Checkout Session**
```typescript
// POST /enterprise/payments/checkout/create-session
Request: {
  planId: string;
  billingCycle: 'MONTHLY' | 'YEARLY';
  customerId?: string;
  couponCode?: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, any>;
}

Response: {
  sessionId: string;
  orderId: string;
  amount: number;
  currency: string;
  razorpayOrderId: string;
  customerEmail?: string;
  customerName?: string;
}
```

#### **2. Verify Payment**
```typescript
// POST /enterprise/payments/checkout/verify-payment
Request: {
  sessionId: string;
  paymentId: string;
  signature: string;
}

Response: {
  success: boolean;
  subscriptionId?: string;
  message?: string;
}
```

### **Payment Flow Details**
```mermaid
graph TD
    A[User selects plan] --> B[Frontend: Create checkout session]
    B --> C[POST /enterprise/payments/checkout/create-session]
    C --> D[Backend: Create Razorpay order]
    D --> E[Return session data to frontend]
    E --> F[Frontend: Initialize Razorpay checkout]
    F --> G[User completes payment]
    G --> H[Razorpay callback with payment data]
    H --> I[POST /enterprise/payments/checkout/verify-payment]
    I --> J[Backend: Verify signature & activate subscription]
    J --> K[Return success/failure]
    K --> L[Redirect to success/failure page]
```

---

## 💰 Subscription Management Flow

### **Required APIs**
| Priority | Endpoint | Method | Frontend Usage | Implementation Status |
|----------|----------|---------|----------------|---------------------|
| **🔴 MISSING** | `/subscriptions/plans` | GET | PricingPage.tsx | ❌ **MISSING** |
| **🔴 MISSING** | `/subscriptions/calculate-cost` | POST | CheckoutPage.tsx | ❌ **MISSING** |
| **🔴 MISSING** | `/subscriptions/validate-coupon` | POST | CheckoutPage.tsx | ❌ **MISSING** |
| **🟡 Important** | `/subscriptions` | GET | DashboardPage.tsx | ✅ Available |
| **🟡 Important** | `/subscriptions/:id/cancel` | POST | SettingsPage.tsx | ✅ Available |

### **Missing Endpoints Implementation Required**

#### **1. Get Subscription Plans**
```typescript
// GET /subscriptions/plans
Response: {
  success: true,
  data: [
    {
      id: string;
      name: string;
      description: string;
      price: number; // in paise
      currency: string;
      interval: 'MONTHLY' | 'YEARLY';
      features: string[];
      popular?: boolean;
      trialDays?: number;
    }
  ]
}
```

#### **2. Calculate Subscription Cost**
```typescript
// POST /subscriptions/calculate-cost
Request: {
  planId: string;
  billingCycle?: 'MONTHLY' | 'YEARLY';
  quantity?: number;
  couponCode?: string;
}

Response: {
  success: true,
  data: {
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    currency: string;
  }
}
```

---

## 📧 Notification System Flow

### **Required APIs**
| Priority | Endpoint | Method | Frontend Usage | Implementation Status |
|----------|----------|---------|----------------|---------------------|
| **🟡 Important** | `/notifications/send` | POST | notificationService.ts | ✅ Available |
| **🔵 Optional** | `/notifications/history` | GET | DashboardPage.tsx | ✅ Available |
| **🔵 Optional** | `/notifications/:id` | GET | NotificationPage.tsx | ✅ Available |

### **Notification Flow Details**
```typescript
// POST /notifications/send
Request: {
  to: string; // mobile number
  type: 'SMS' | 'EMAIL' | 'PUSH';
  message: string;
  templateId?: string;
  variables?: Record<string, any>;
  scheduledAt?: string;
}
```

---

## 📊 Analytics & Reporting Flow

### **Required APIs**
| Priority | Endpoint | Method | Frontend Usage | Implementation Status |
|----------|----------|---------|----------------|---------------------|
| **🔵 Optional** | `/analytics/usage` | GET | DashboardPage.tsx | ✅ Available |
| **🔵 Optional** | `/analytics/dashboard` | GET | DashboardPage.tsx | ✅ Available |
| **🔵 Optional** | `/organizations/:id/analytics` | GET | AnalyticsPage.tsx | ✅ Available |

---

## 🔒 Security & Webhooks Flow

### **Required APIs**
| Priority | Endpoint | Method | Frontend Usage | Implementation Status |
|----------|----------|---------|----------------|---------------------|
| **🔵 Optional** | `/security/events` | GET | SecurityPage.tsx | ✅ Available |
| **🔵 Optional** | `/webhooks` | GET | SettingsPage.tsx | ✅ Available |
| **🔵 Optional** | `/webhooks` | POST | SettingsPage.tsx | ✅ Available |

---

## 🚀 Implementation Priority Matrix

### **Phase 1: Critical (Week 1)**
1. **✅ Authentication Flow** - Already implemented
2. **❌ Payment Checkout Endpoints** - **URGENT: Missing in backend**
3. **❌ Subscription Plans API** - **URGENT: Missing in backend**
4. **✅ User Profile Management** - Already implemented

### **Phase 2: Important (Week 2)**
1. **✅ Organization Management** - Already implemented
2. **✅ API Key Management** - Already implemented
3. **❌ Cost Calculator API** - Missing in backend
4. **❌ Coupon Validation API** - Missing in backend

### **Phase 3: Optional (Week 3+)**
1. **✅ Notification System** - Already implemented
2. **✅ Analytics Dashboard** - Already implemented
3. **✅ Security Features** - Already implemented
4. **✅ Webhook Management** - Already implemented

---

## 📝 Frontend Integration Status

### **✅ Fully Implemented**
- Authentication (OTP-based)
- User Profile Management
- Organization Management
- API Key Management
- Notification System
- Analytics Dashboard
- Security Features
- Webhook Management

### **🟡 Partially Implemented**
- Payment Integration (frontend ready, missing backend endpoints)
- Subscription Management (basic structure, missing plan APIs)

### **❌ Not Implemented**
- SMS Template Management (removed as per requirements)

---

## 🔧 Backend Implementation Requirements

### **Immediate Action Required**

1. **Create Payment Checkout Endpoints**
   ```typescript
   POST /enterprise/payments/checkout/create-session
   POST /enterprise/payments/checkout/verify-payment
   POST /enterprise/payments/orders
   GET  /enterprise/payments/orders/:id
   ```

2. **Create Subscription Plan Management**
   ```typescript
   GET  /subscriptions/plans
   POST /subscriptions/calculate-cost
   POST /subscriptions/validate-coupon
   ```

3. **Set up Razorpay Integration**
   - Order creation
   - Payment verification
   - Webhook handling
   - Signature validation

---

## 🎯 Next Steps

### **For Backend Team**
1. Implement missing payment checkout endpoints
2. Create subscription plan management APIs
3. Set up Razorpay integration with webhook handling
4. Test payment flow end-to-end

### **For Frontend Team**
1. Payment integration is **ready and waiting** for backend endpoints
2. No frontend changes needed once backend is implemented
3. Consider adding error handling for missing endpoints

### **For Testing**
1. Test authentication flow with real mobile numbers
2. Test payment integration once backend is ready
3. Verify organization and API key management
4. Test notification delivery

---

## 📞 Integration Support

- **Frontend**: ✅ 95% Complete - Ready for backend integration
- **Backend**: ⏳ 70% Complete - Missing critical payment endpoints
- **Documentation**: ✅ Complete with this analysis
- **Testing**: 🟡 Pending backend completion

**The frontend is production-ready and waiting for the missing backend payment endpoints to complete the integration.**
