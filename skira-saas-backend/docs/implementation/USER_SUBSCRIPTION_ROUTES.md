# 📱 User Subscription Routes Documentation

## Overview
This document contains all user-facing subscription routes that users interact with directly.

---

## 📋 **1. Get Available Plans**

**Route:** `GET /api/subscriptions/plans`

**Description:** Get all available subscription plans

**Headers:**
```
Content-Type: application/json
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "plan_basic_monthly",
      "name": "Basic Monthly",
      "price": 999,
      "currency": "INR",
      "apiLimit": 10000,
      "features": ["API Access", "Basic Support"]
    },
    {
      "id": "plan_pro_monthly", 
      "name": "Pro Monthly",
      "price": 1999,
      "currency": "INR",
      "apiLimit": 50000,
      "features": ["API Access", "Priority Support", "Analytics"]
    }
  ]
}
```

---

## 💰 **2. Calculate Subscription Cost**

**Route:** `POST /api/subscriptions/calculate-cost`

**Description:** Calculate subscription cost with taxes and discounts

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "planId": "plan_pro_monthly",
  "couponCode": "WELCOME10",
  "billingCycle": "monthly",
  "currency": "INR"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "planPrice": 1999,
    "discount": 200,
    "tax": 360,
    "total": 2159,
    "currency": "INR",
    "breakdown": {
      "subtotal": 1799,
      "discountPercent": 10,
      "taxPercent": 18
    }
  }
}
```

---

## 🎫 **3. Validate Coupon Code**

**Route:** `POST /api/subscriptions/validate-coupon`

**Description:** Validate a coupon code

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "couponCode": "WELCOME10",
  "planId": "plan_pro_monthly"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "valid": true,
    "coupon": {
      "code": "WELCOME10",
      "discountType": "percentage",
      "discountValue": 10,
      "expiresAt": "2024-12-31T23:59:59Z",
      "usageLimit": 100,
      "usedCount": 45
    },
    "message": "Coupon is valid"
  }
}
```

---

## 🚀 **4. Create Subscription**

**Route:** `POST /api/subscriptions/create`

**Description:** Create a new subscription

**Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "planId": "plan_pro_monthly",
  "customerDetails": {
    "email": "user@example.com",
    "name": "John Doe",
    "phone": "+919876543210"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription created successfully",
  "data": {
    "subscriptionId": "sub_123456789",
    "razorpaySubscriptionId": "sub_Razorpay123",
    "status": "ACTIVE",
    "shortUrl": "https://rzp.io/pay/123456"
  }
}
```

---

## 📊 **5. Get Subscription Status**

**Route:** `GET /api/subscriptions/status`

**Description:** Get user's current subscription status

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hasSubscription": true,
    "subscription": {
      "id": "sub_123456789",
      "status": "ACTIVE",
      "plan": {
        "id": "plan_pro_monthly",
        "name": "Pro Monthly",
        "price": 1999
      },
      "usage": {
        "currentPeriod": {
          "requests": 25000,
          "apiKeys": 12,
          "organizations": 3
        },
        "limits": {
          "requests": 50000,
          "apiKeys": 50,
          "organizations": 10
        }
      },
      "currentPeriodEnd": "2024-02-23T10:00:00Z"
    }
  }
}
```

---

## ❌ **6. Cancel Subscription**

**Route:** `POST /api/subscriptions/cancel`

**Description:** Cancel user's subscription

**Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "cancelAtPeriodEnd": true,
  "reason": "User requested cancellation"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription cancelled successfully",
  "data": {
    "subscriptionId": "sub_123456789",
    "cancelledAt": "2024-01-23T10:00:00Z",
    "effectiveDate": "2024-02-23T10:00:00Z"
  }
}
```

---

## 📈 **7. Get API Usage**

**Route:** `GET /api/subscriptions/usage`

**Description:** Get user's API usage statistics

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "currentUsage": 25000,
    "apiLimit": 50000,
    "usagePercentage": 50,
    "resetDate": "2024-02-23T10:00:00Z",
    "plan": {
      "name": "Pro Monthly",
      "price": 1999
    }
  }
}
```

---

## 🔄 **8. Get Current Subscription**

**Route:** `GET /api/subscriptions/current`

**Description:** Get detailed current subscription information

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "sub_123456789",
    "status": "ACTIVE",
    "plan": {
      "id": "plan_pro_monthly",
      "name": "Pro Monthly",
      "features": ["API Access", "Priority Support", "Analytics"]
    },
    "billingCycle": "monthly",
    "validFrom": "2024-01-23T10:00:00Z",
    "validUntil": "2024-02-23T10:00:00Z",
    "usage": {
      "currentPeriod": {
        "requests": 25000,
        "apiKeys": 12,
        "organizations": 3
      },
      "limits": {
        "requests": 50000,
        "apiKeys": 50,
        "organizations": 10
      }
    },
    "autoRenew": true,
    "nextBilling": "2024-02-23T10:00:00Z"
  }
}
```

---

## ⬆️ **9. Upgrade Subscription**

**Route:** `POST /api/subscriptions/upgrade`

**Description:** Upgrade current subscription to a higher plan

**Headers:**
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "newPlanId": "plan_enterprise_annual",
  "billingCycle": "annual",
  "couponCode": "UPGRADE15"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "upgradeSessionId": "upgrade_session_123456",
    "prorationAmount": 25999,
    "newPlan": {
      "id": "plan_enterprise_annual",
      "name": "Enterprise Annual"
    },
    "effectiveDate": "2024-01-23T10:00:00Z"
  }
}
```

---

## 📋 **Error Responses**

### 400 Bad Request
```json
{
  "success": false,
  "message": "Invalid plan ID"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "No active subscription"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Subscription not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## 🔧 **Implementation Notes**

### Authentication
- Most routes require `Authorization: Bearer {jwt_token}` header
- Token should be obtained from login endpoint

### Rate Limiting
- API calls are limited based on subscription plan
- Check usage endpoint to monitor limits

### Best Practices
1. Always handle both success and error responses
2. Show loading states during API calls
3. Validate input data before sending requests
4. Store subscription status locally for offline access

---

## 📞 **Support**
For API support or questions, contact the development team.
