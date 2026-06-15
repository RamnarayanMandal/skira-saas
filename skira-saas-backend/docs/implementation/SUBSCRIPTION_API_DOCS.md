# 📚 Subscription Management API Documentation

## Overview
This document provides complete API reference for managing subscriptions including cancellation, upgrade, downgrade, and reactivation.

---

## 🔄 Cancel Subscription

**Endpoint:** `POST /api/v1/enterprise/payments/subscriptions/{subscriptionId}/cancel`

**Description:** Cancel an active subscription either immediately or at period end.

### Request Headers
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

### Request Body
```json
{
  "cancelAtPeriodEnd": true,
  "reason": "User requested cancellation"
}
```

### Parameters
- `cancelAtPeriodEnd` (boolean): 
  - `true` = Cancel at current period end
  - `false` = Cancel immediately
- `reason` (string, optional): Reason for cancellation

### Response
```json
{
  "success": true,
  "message": "Subscription will be canceled at period end",
  "data": {
    "subscription": {
      "id": "sub_123",
      "status": "ACTIVE",
      "cancelAtPeriodEnd": true,
      "currentPeriodEnd": "2024-02-23T10:00:00Z",
      "planId": "plan_123",
      "userId": "user_123"
    }
  }
}
```

---

## ⬆️ Upgrade Subscription

**Endpoint:** `PUT /api/v1/enterprise/payments/subscriptions/{subscriptionId}`

**Description:** Upgrade subscription to a higher tier plan.

### Request Headers
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

### Request Body
```json
{
  "planId": "new_plan_id",
  "metadata": {
    "upgradeReason": "Need more features",
    "previousPlan": "basic_plan"
  },
  "notes": {
    "upgradeDate": "2024-01-23"
  }
}
```

### Parameters
- `planId` (string, required): New plan ID to upgrade to
- `metadata` (object, optional): Additional metadata
- `notes` (object, optional): Internal notes

### Response
```json
{
  "success": true,
  "message": "Subscription updated successfully",
  "data": {
    "subscription": {
      "id": "sub_123",
      "status": "ACTIVE",
      "planId": "new_plan_id",
      "currentPeriodEnd": "2024-02-23T10:00:00Z",
      "metadata": {
        "upgradeReason": "Need more features",
        "previousPlan": "basic_plan"
      }
    }
  }
}
```

---

## ⬇️ Downgrade Subscription

**Endpoint:** `PUT /api/v1/enterprise/payments/subscriptions/{subscriptionId}`

**Description:** Downgrade subscription to a lower tier plan.

### Request Headers
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

### Request Body
```json
{
  "planId": "lower_plan_id",
  "metadata": {
    "downgradeReason": "Cost optimization",
    "previousPlan": "premium_plan"
  },
  "notes": {
    "downgradeDate": "2024-01-23"
  }
}
```

### Parameters
- `planId` (string, required): New plan ID to downgrade to
- `metadata` (object, optional): Additional metadata
- `notes` (object, optional): Internal notes

### Response
```json
{
  "success": true,
  "message": "Subscription updated successfully",
  "data": {
    "subscription": {
      "id": "sub_123",
      "status": "ACTIVE",
      "planId": "lower_plan_id",
      "currentPeriodEnd": "2024-02-23T10:00:00Z",
      "metadata": {
        "downgradeReason": "Cost optimization",
        "previousPlan": "premium_plan"
      }
    }
  }
}
```

---

## 🔄 Reactivate Cancelled Subscription

**Endpoint:** `PUT /api/v1/enterprise/payments/subscriptions/{subscriptionId}`

**Description:** Reactivate a cancelled subscription.

### Request Headers
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

### Request Body
```json
{
  "cancelAtPeriodEnd": false,
  "metadata": {
    "reactivationReason": "User changed mind",
    "reactivatedAt": "2024-01-23"
  }
}
```

### Parameters
- `cancelAtPeriodEnd` (boolean): Set to `false` to reactivate
- `metadata` (object, optional): Additional metadata

### Response
```json
{
  "success": true,
  "message": "Subscription updated successfully",
  "data": {
    "subscription": {
      "id": "sub_123",
      "status": "ACTIVE",
      "cancelAtPeriodEnd": false,
      "currentPeriodEnd": "2024-02-23T10:00:00Z"
    }
  }
}
```

---

## 📊 Get Subscription Details

**Endpoint:** `GET /api/v1/enterprise/payments/subscriptions/{subscriptionId}`

**Description:** Retrieve detailed information about a subscription.

### Request Headers
```
Authorization: Bearer {jwt_token}
```

### Request Body
```
None (GET request)
```

### Response
```json
{
  "success": true,
  "data": {
    "subscription": {
      "id": "sub_123",
      "status": "ACTIVE",
      "planId": "plan_123",
      "userId": "user_123",
      "currentPeriodStart": "2024-01-23T10:00:00Z",
      "currentPeriodEnd": "2024-02-23T10:00:00Z",
      "cancelAtPeriodEnd": false,
      "metadata": {},
      "plan": {
        "id": "plan_123",
        "name": "Premium Plan",
        "price": 999,
        "currency": "INR"
      }
    }
  }
}
```

---

## 📋 Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Subscription ID required"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authentication required"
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
  "message": "Failed to update subscription",
  "error": "Database connection error"
}
```

---

## 🔧 Implementation Notes

### Frontend Integration
1. Always include `Authorization` header with valid JWT token
2. Handle both success and error responses
3. Show loading states during API calls
4. Validate input data before sending requests

### Status Codes
- `ACTIVE`: Subscription is active and billing
- `CANCELLED`: Subscription is cancelled
- `PAST_DUE`: Payment failed, retry pending
- `TRIALING`: In trial period

### Best Practices
1. Use `cancelAtPeriodEnd: true` for better user experience
2. Store subscription metadata for analytics
3. Implement proper error handling
4. Show confirmation dialogs for destructive actions

---

## 📞 Support
For API support or questions, contact the development team.
