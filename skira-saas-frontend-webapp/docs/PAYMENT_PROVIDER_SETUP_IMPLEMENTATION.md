# Payment Provider Setup Implementation

## Overview

This document describes the implementation of the payment provider setup functionality for the Skira Enterprise SaaS platform. The implementation allows organizations to configure Razorpay payment gateway settings through a user-friendly interface.

## Features Implemented

### ✅ Payment Provider Setup Component

- **Status Display**: Shows current payment provider status (Active, Pending, Failed, Not Setup)
- **Setup Form**: Secure form for entering Razorpay API credentials
- **Validation**: Client-side validation for API key formats and required fields
- **Update/Remove**: Ability to update existing configuration or remove it entirely
- **Real-time Feedback**: Toast notifications for all operations

### ✅ Payment Provider Service

- **Setup Provider**: `setupPaymentProvider()` - Configure new payment provider
- **Get Status**: `getPaymentProviderStatus()` - Retrieve current provider status
- **Update Provider**: `updatePaymentProvider()` - Update existing configuration
- **Remove Provider**: `removePaymentProvider()` - Remove payment provider configuration

### ✅ React Hook Integration

- **usePaymentProvider**: Custom hook for managing payment provider state
- **React Query Integration**: Automatic caching and state management
- **Mutation Handling**: Optimistic updates and error handling

### ✅ API Integration

- **RESTful Endpoints**: Full CRUD operations for payment provider management
- **Authentication**: JWT token-based authentication
- **Error Handling**: Comprehensive error handling and user feedback

## Implementation Details

### 1. Service Layer (`src/services/paymentProviderService.ts`)

```typescript
export interface PaymentProviderConfig {
  provider: 'razorpay';
  organizationId: string;
  config: {
    keyId: string;
    keySecret: string;
    webhookSecret: string;
  };
}

export const paymentProviderService = {
  async setupPaymentProvider(config: PaymentProviderConfig): Promise<PaymentProviderSetupResponse>,
  async getPaymentProviderStatus(organizationId: string): Promise<PaymentProviderSetupResponse>,
  async updatePaymentProvider(config: PaymentProviderConfig): Promise<PaymentProviderSetupResponse>,
  async removePaymentProvider(organizationId: string): Promise<PaymentProviderSetupResponse>,
};
```

### 2. React Hook (`src/hooks/usePaymentProvider.ts`)

```typescript
export function usePaymentProvider(organizationId: string) {
  return {
    // Status
    providerStatus,
    isLoadingStatus,
    statusError,
    refetchStatus,

    // Mutations
    setupProvider,
    updateProvider,
    removeProvider,

    // Loading states
    isSettingUp,
    isUpdating,
    isRemoving,
  };
}
```

### 3. UI Component (`src/components/dashboard/billing/PaymentProviderSetup.tsx`)

The component provides:

- **Status Display**: Visual indicators for provider status
- **Setup Form**: Secure input fields for API credentials
- **Action Buttons**: Setup, Update, and Remove functionality
- **Validation**: Real-time form validation
- **Loading States**: Proper loading indicators

### 4. API Endpoints

```typescript
// API Configuration
PAYMENTS: {
  SETUP: '/api/enterprise/payments/setup',
  STATUS: (organizationId: string) => `/api/enterprise/payments/status/${organizationId}`,
}
```

**Available Endpoints:**

- `POST /api/enterprise/payments/setup` - Setup payment provider
- `GET /api/enterprise/payments/status/{organizationId}` - Get provider status
- `PUT /api/enterprise/payments/setup/{organizationId}` - Update provider
- `DELETE /api/enterprise/payments/setup/{organizationId}` - Remove provider

## Usage Examples

### 1. Setup Payment Provider

```typescript
import { usePaymentProvider } from "@/hooks/usePaymentProvider";

function MyComponent() {
  const { setupProvider } = usePaymentProvider(organizationId);

  const handleSetup = async () => {
    await setupProvider({
      provider: "razorpay",
      organizationId: "org_123",
      config: {
        keyId: "rzp_test_xxxxxxxx",
        keySecret: "xxxxxxxxxxxxxxxx",
        webhookSecret: "webhook_secret_key",
      },
    });
  };
}
```

### 2. Get Provider Status

```typescript
function MyComponent() {
  const { providerStatus, isLoadingStatus } = usePaymentProvider(organizationId);

  if (isLoadingStatus) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      Status: {providerStatus?.status}
      Message: {providerStatus?.message}
    </div>
  );
}
```

### 3. Update Provider Configuration

```typescript
function MyComponent() {
  const { updateProvider } = usePaymentProvider(organizationId);

  const handleUpdate = async () => {
    await updateProvider({
      provider: "razorpay",
      organizationId: "org_123",
      config: {
        keyId: "rzp_live_xxxxxxxx",
        keySecret: "new_secret",
        webhookSecret: "new_webhook_secret",
      },
    });
  };
}
```

## Backend Integration

The frontend expects the backend to implement these endpoints according to the following specification:

### Request/Response Format

```typescript
// Request
{
  provider: 'razorpay';
  organizationId: string;
  config: {
    keyId: string;
    keySecret: string;
    webhookSecret: string;
  };
}

// Response
{
  success: boolean;
  data?: {
    providerId: string;
    status: 'active' | 'pending' | 'failed';
    message: string;
  };
  error?: string;
}
```

### Backend Implementation Example

```javascript
// Setup Payment Provider
app.post("/api/enterprise/payments/setup", async (req, res) => {
  try {
    const { provider, organizationId, config } = req.body;

    // Validate organization exists
    // Validate Razorpay credentials
    // Store configuration securely
    // Test connection to Razorpay

    res.json({
      success: true,
      data: {
        providerId: "provider_123",
        status: "active",
        message: "Payment provider configured successfully",
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});
```

## Security Considerations

### 1. Credential Storage

- **Encryption**: All API keys and secrets should be encrypted at rest
- **Access Control**: Only authorized users can access payment provider settings
- **Audit Logging**: All changes should be logged for compliance

### 2. Validation

- **Key Format**: Validate Razorpay key format (starts with `rzp_`)
- **Test Connection**: Verify credentials work with Razorpay API
- **Organization Scope**: Ensure users can only configure their own organization

### 3. Error Handling

- **Secure Errors**: Don't expose sensitive information in error messages
- **Rate Limiting**: Implement rate limiting for setup attempts
- **Input Sanitization**: Sanitize all user inputs

## Testing

### 1. Unit Tests

- Service layer functions
- Hook behavior
- Component rendering

### 2. Integration Tests

- API endpoint integration
- Error handling scenarios
- Loading states

### 3. E2E Tests

- Complete setup flow
- Update and remove operations
- Error scenarios

## Future Enhancements

### 1. Multiple Providers

- Support for additional payment gateways (Stripe, PayPal, etc.)
- Provider comparison and selection

### 2. Advanced Configuration

- Webhook URL configuration
- Custom branding settings
- Advanced security options

### 3. Monitoring

- Payment provider health monitoring
- Automatic failover
- Performance metrics

## Conclusion

The payment provider setup implementation provides a comprehensive solution for organizations to configure and manage their Razorpay integration. The implementation follows best practices for security, user experience, and maintainability.

The modular architecture allows for easy extension to support additional payment providers and advanced features in the future.
