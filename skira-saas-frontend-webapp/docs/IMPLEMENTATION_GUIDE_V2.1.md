# Quick Implementation Guide

## Skira Enterprise API v2.1 Integration

### 🚀 Getting Started

#### 1. Import the New Services

```typescript
// Payment processing
import { paymentService } from "@/services/paymentService";

// Subscription management
import { subscriptionService } from "@/services/enhancedSubscriptionService";
```

#### 2. Basic Payment Flow

```typescript
// Calculate payment cost with GST
const costCalculation = await paymentService.calculateCost({
  planId: "plan_enterprise_annual",
  billingCycle: "annual",
  couponCode: "EARLY20",
  region: "IN",
});

// Create payment session
const paymentSession = await paymentService.createPaymentSession({
  planId: "plan_enterprise_annual",
  couponCode: "EARLY20",
  currency: "INR",
  billingCycle: "annual",
});

// Initialize Razorpay payment
await paymentService.initializeRazorpayPayment(
  paymentSession,
  (response) => {
    console.log("Payment successful:", response);
    // Handle success
  },
  (error) => {
    console.error("Payment failed:", error);
    // Handle error
  },
);
```

#### 3. Subscription Management

```typescript
// Get available plans
const plans = await subscriptionService.getAvailablePlans();

// Get current subscription
const currentSubscription = await subscriptionService.getCurrentSubscription();

// Validate coupon
const couponValidation = await subscriptionService.validateCoupon({
  couponCode: "EARLY20",
  planId: "plan_enterprise_annual",
  billingCycle: "annual",
});

// Upgrade subscription
const upgradeResult = await subscriptionService.upgradeSubscription({
  newPlanId: "plan_enterprise_annual",
  billingCycle: "annual",
  couponCode: "UPGRADE15",
});
```

#### 4. Usage Analytics

```typescript
// Get subscription usage
const usage = await subscriptionService.getSubscriptionUsage(subscriptionId);

// Format currency for display
const formattedPrice = subscriptionService.formatINRCurrency(amount);

// Check usage levels
const usageLevel = subscriptionService.getUsageLevel(used, limit);
```

### 🛠️ Configuration

#### Environment Variables

```env
# API Configuration
VITE_API_BASE_URL=https://devapi.skaira.tech/api/v1
VITE_API_VERSION=v1

# Razorpay Configuration
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
VITE_RAZORPAY_KEY_SECRET=your_key_secret

# India Specific
VITE_DEFAULT_CURRENCY=INR
VITE_GST_RATE=18
VITE_COUNTRY_CODE=IN
```

#### API Endpoints Available

```typescript
// Payment endpoints
API_ENDPOINTS.PAYMENTS.CALCULATE; // POST /payments/calculate
API_ENDPOINTS.PAYMENTS.SESSION; // POST /payments/session
API_ENDPOINTS.PAYMENTS.VERIFY; // POST /payments/verify

// Subscription endpoints
API_ENDPOINTS.SUBSCRIPTIONS.PLANS; // GET /subscriptions/plans
API_ENDPOINTS.SUBSCRIPTIONS.CURRENT; // GET /subscriptions/current
API_ENDPOINTS.SUBSCRIPTIONS.UPGRADE; // POST /subscriptions/upgrade
API_ENDPOINTS.SUBSCRIPTIONS.CANCEL; // POST /subscriptions/cancel

// Coupon endpoints
API_ENDPOINTS.COUPONS.VALIDATE; // POST /coupons/validate

// Analytics endpoints
API_ENDPOINTS.ANALYTICS.USAGE; // GET /analytics/usage

// Notification endpoints
API_ENDPOINTS.NOTIFICATIONS.SMS; // POST /notifications/sms/send

// Health endpoints
API_ENDPOINTS.HEALTH.STATUS; // GET /health
```

### 📱 Frontend Integration Examples

#### React Component Example

```tsx
import React, { useState, useEffect } from "react";
import { paymentService } from "@/services/paymentService";
import { subscriptionService } from "@/services/enhancedSubscriptionService";

export const CheckoutComponent: React.FC = () => {
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [costCalculation, setCostCalculation] = useState(null);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const availablePlans = await subscriptionService.getAvailablePlans();
      setPlans(availablePlans);
    } catch (error) {
      console.error("Failed to load plans:", error);
    }
  };

  const calculateCost = async () => {
    if (!selectedPlan) return;

    try {
      const calculation = await paymentService.calculateCost({
        planId: selectedPlan.id,
        billingCycle: "annual",
        couponCode: couponCode || undefined,
        region: "IN",
      });
      setCostCalculation(calculation);
    } catch (error) {
      console.error("Cost calculation failed:", error);
    }
  };

  const initiatePayment = async () => {
    if (!selectedPlan) return;

    try {
      const paymentSession = await paymentService.createPaymentSession({
        planId: selectedPlan.id,
        couponCode: couponCode || undefined,
        currency: "INR",
        billingCycle: "annual",
      });

      await paymentService.initializeRazorpayPayment(
        paymentSession,
        (response) => {
          // Payment successful
          console.log("Payment completed:", response);
          // Redirect to success page or refresh subscription
        },
        (error) => {
          // Payment failed
          console.error("Payment failed:", error);
        },
      );
    } catch (error) {
      console.error("Payment initiation failed:", error);
    }
  };

  return (
    <div className="checkout-container">
      {/* Plan selection */}
      <div className="plans-grid">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`plan-card ${selectedPlan?.id === plan.id ? "selected" : ""}`}
            onClick={() => setSelectedPlan(plan)}
          >
            <h3>{plan.name}</h3>
            <p>
              {subscriptionService.formatINRCurrency(plan.pricing.annual)}/year
            </p>
            <ul>
              {plan.features.map((feature, index) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Coupon code */}
      <div className="coupon-section">
        <input
          type="text"
          placeholder="Enter coupon code"
          value={couponCode}
          onChange={(e) => setCouponCode(e.target.value)}
        />
        <button onClick={calculateCost}>Apply & Calculate</button>
      </div>

      {/* Cost breakdown */}
      {costCalculation && (
        <div className="cost-breakdown">
          <h4>Cost Breakdown</h4>
          <div>
            Base Amount:{" "}
            {paymentService.formatINRCurrency(costCalculation.baseAmount)}
          </div>
          {costCalculation.discount && (
            <div>
              Discount: -
              {paymentService.formatINRCurrency(
                costCalculation.discount.amount,
              )}
            </div>
          )}
          <div>
            GST (18%):{" "}
            {paymentService.formatINRCurrency(costCalculation.taxes.gst)}
          </div>
          <div className="total">
            Total:{" "}
            {paymentService.formatINRCurrency(costCalculation.totalAmount)}
          </div>
        </div>
      )}

      {/* Payment button */}
      <button
        className="payment-button"
        onClick={initiatePayment}
        disabled={!selectedPlan}
      >
        Pay with Razorpay
      </button>
    </div>
  );
};
```

### 🔧 Error Handling

#### Common Error Patterns

```typescript
try {
  const result = await paymentService.calculateCost(request);
  // Handle success
} catch (error) {
  if (error.status === 400) {
    // Invalid request data
  } else if (error.status === 401) {
    // Authentication required
  } else if (error.status === 403) {
    // Permission denied
  } else if (error.status === 429) {
    // Rate limit exceeded
  } else {
    // General error
  }
}
```

#### Retry Logic for Failed Payments

```typescript
const retryPayment = async (
  paymentSession: PaymentSessionResponse,
  maxRetries = 3,
) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await paymentService.initializeRazorpayPayment(paymentSession);
      break; // Success, exit retry loop
    } catch (error) {
      if (attempt === maxRetries) {
        throw error; // Final attempt failed
      }
      // Wait before retry
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
};
```

### 📊 Monitoring & Analytics

#### Usage Tracking

```typescript
// Get usage analytics
const analytics = await apiService.get(API_ENDPOINTS.ANALYTICS.USAGE, {
  params: {
    period: "30d",
    organizationId: currentOrg.id,
  },
});

// Monitor subscription usage
const subscription = await subscriptionService.getCurrentSubscription();
if (subscription) {
  const usage = await subscriptionService.getSubscriptionUsage(subscription.id);
  const apiUsageLevel = subscriptionService.getUsageLevel(
    usage.usage.apiCalls.used,
    usage.usage.apiCalls.limit,
  );

  if (apiUsageLevel.level === "warning") {
    // Show usage warning to user
  }
}
```

### 🎯 Best Practices

#### 1. Error Handling

- Always wrap API calls in try-catch blocks
- Provide meaningful error messages to users
- Implement retry logic for transient failures
- Log errors for debugging and monitoring

#### 2. Performance

- Use caching for subscription plans and user data
- Implement loading states for better UX
- Debounce rapid API calls (e.g., coupon validation)
- Use pagination for large data sets

#### 3. Security

- Validate all user inputs before API calls
- Never expose sensitive data in client-side code
- Use HTTPS for all API communications
- Implement proper authentication checks

#### 4. User Experience

- Show loading indicators during API calls
- Provide clear feedback for user actions
- Handle offline scenarios gracefully
- Use optimistic updates where appropriate

### 🔄 Testing

#### Unit Tests Example

```typescript
import { paymentService } from "@/services/paymentService";

describe("PaymentService", () => {
  test("should calculate cost with GST", async () => {
    const request = {
      planId: "plan_test",
      billingCycle: "annual",
      region: "IN",
    };

    const result = await paymentService.calculateCost(request);

    expect(result.taxes.gst).toBeGreaterThan(0);
    expect(result.totalAmount).toBeGreaterThan(result.baseAmount);
  });

  test("should format INR currency correctly", () => {
    const formatted = paymentService.formatINRCurrency(1000);
    expect(formatted).toBe("₹1,000");
  });
});
```

#### Integration Tests

```typescript
describe("Payment Integration", () => {
  test("complete payment flow", async () => {
    // 1. Calculate cost
    const costCalc = await paymentService.calculateCost(testRequest);
    expect(costCalc.totalAmount).toBeGreaterThan(0);

    // 2. Create payment session
    const session =
      await paymentService.createPaymentSession(testSessionRequest);
    expect(session.sessionId).toBeDefined();

    // 3. Verify payment (mock)
    const verification =
      await paymentService.verifyPayment(mockVerificationData);
    expect(verification.verified).toBe(true);
  });
});
```

This implementation guide provides everything needed to integrate the new v2.1 API endpoints with full Indian market compliance and enterprise features.
