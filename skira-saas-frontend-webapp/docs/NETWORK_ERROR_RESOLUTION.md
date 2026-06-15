# Network Error Resolution Guide

## Overview

This guide provides a comprehensive solution for handling network errors in the Skira Enterprise frontend application. The solution includes enhanced retry logic, network health monitoring, and improved error handling for billing-related API calls.

## Problem Analysis

Based on the error logs, the application was experiencing:
- Network errors in API interceptors
- Failed retry attempts for billing history and usage statistics
- Authentication issues with access tokens
- Unstable network connectivity

## Solution Components

### 1. Network Health Monitor (`src/services/api/networkHealth.ts`)

**Purpose**: Proactively monitors network connectivity and provides real-time status updates.

**Key Features**:
- Continuous connectivity testing
- Latency measurement
- Failure tracking
- Automatic user notifications
- Online/offline event handling

**Usage**:
```typescript
import { networkHealthMonitor } from '@/services/api/networkHealth';

// Get current status
const status = networkHealthMonitor.getStatus();

// Start monitoring
networkHealthMonitor.startMonitoring(30000); // Check every 30 seconds

// Manual connectivity check
const tests = await networkHealthMonitor.checkConnectivity();
```

### 2. Enhanced Retry Utility (`src/services/api/enhancedRetry.ts`)

**Purpose**: Provides intelligent retry logic with network health awareness.

**Key Features**:
- Network health-aware retry delays
- Circuit breaker pattern
- Fallback mechanisms
- Configurable retry strategies

**Usage**:
```typescript
import { retryApiCall, enhancedRetry } from '@/services/api/enhancedRetry';

// Simple retry with defaults
const result = await retryApiCall(async () => {
  return await apiService.get('/api/endpoint');
});

// Custom retry configuration
const result = await enhancedRetry(async () => {
  return await apiService.get('/api/endpoint');
}, {
  maxAttempts: 5,
  baseDelay: 2000,
  shouldRetry: (error) => error.message.includes('Network error'),
});
```

### 3. Enhanced Billing Service (`src/services/billingService.ts`)

**Purpose**: Dedicated service for billing operations with enhanced error handling.

**Key Features**:
- Network health-aware retry logic
- Comprehensive error handling
- Fallback mechanisms
- Detailed logging

**Usage**:
```typescript
import { billingService } from '@/services/billingService';

// Get billing history with retry
const history = await billingService.getBillingHistory(1, 10);

// Get usage statistics
const usage = await billingService.getUsageStatistics();

// Get subscription status
const status = await billingService.getSubscriptionStatus();
```

### 4. React Query Hooks (`src/hooks/useBillingData.ts`)

**Purpose**: React Query integration with enhanced error handling and caching.

**Key Features**:
- Automatic retry with network health awareness
- Intelligent caching
- Real-time status updates
- Mutation support

**Usage**:
```typescript
import { useBillingHistory, useUsageStatistics } from '@/hooks/useBillingData';

function BillingComponent() {
  const { data: history, isLoading, error } = useBillingHistory(1, 10);
  const { data: usage } = useUsageStatistics();
  
  if (error) {
    return <div>Error: {error.message}</div>;
  }
  
  return <div>Billing data loaded successfully</div>;
}
```

### 5. Network Status Component (`src/components/ui/NetworkStatus.tsx`)

**Purpose**: Visual indicator of network connectivity status.

**Key Features**:
- Real-time status display
- Troubleshooting tips
- Manual connectivity checks
- User-friendly notifications

**Usage**:
```typescript
import { NetworkStatusIndicator } from '@/components/ui/NetworkStatus';

// Simple indicator
<NetworkStatusIndicator />

// Detailed view
<NetworkStatusIndicator showDetails={true} />
```

## Implementation Steps

### Step 1: Initialize Network Health Monitor

Add to your main application component or layout:

```typescript
import { networkHealthMonitor } from '@/services/api/networkHealth';

// In your App component or layout
useEffect(() => {
  // Start network health monitoring
  networkHealthMonitor.startMonitoring(30000);
  
  return () => {
    networkHealthMonitor.stopMonitoring();
  };
}, []);
```

### Step 2: Update API Service

The API service has been enhanced with:
- Network health checks before requests
- Improved timeout handling
- Better error logging
- Network-aware retry delays

### Step 3: Replace Existing Billing Calls

Replace direct API calls with the new billing service:

```typescript
// Before
const response = await apiService.get('/api/v1/subscriptions/billing/history');

// After
const history = await billingService.getBillingHistory(1, 10);
```

### Step 4: Use React Query Hooks

Replace manual data fetching with React Query hooks:

```typescript
// Before
const [data, setData] = useState(null);
const [loading, setLoading] = useState(false);

useEffect(() => {
  setLoading(true);
  apiService.get('/api/endpoint')
    .then(setData)
    .finally(() => setLoading(false));
}, []);

// After
const { data, isLoading } = useBillingHistory(1, 10);
```

### Step 5: Add Network Status Indicator

Add the network status component to your layout:

```typescript
import { NetworkStatusIndicator } from '@/components/ui/NetworkStatus';

function Layout() {
  return (
    <div>
      <header>
        <NetworkStatusIndicator />
      </header>
      {/* Rest of your layout */}
    </div>
  );
}
```

## Error Handling Best Practices

### 1. Network Error Detection

```typescript
const isNetworkError = (error: Error) => {
  return error.message.includes('Network error') ||
         error.message.includes('fetch') ||
         error.message.includes('timeout');
};
```

### 2. Retry Strategy

```typescript
const retryConfig = {
  maxAttempts: 3,
  baseDelay: 2000,
  shouldRetry: (error: Error) => {
    // Don't retry on authentication errors
    if (error.message.includes('Authentication required')) {
      return false;
    }
    
    // Retry on network errors and server errors
    return isNetworkError(error) || 
           error.message.includes('500') ||
           error.message.includes('502') ||
           error.message.includes('503');
  },
};
```

### 3. User Feedback

```typescript
import { toast } from '@/components/ui/use-toast';

// Show appropriate messages based on error type
if (isNetworkError(error)) {
  toast({
    title: 'Network Error',
    description: 'Please check your internet connection and try again.',
    variant: 'destructive',
  });
} else {
  toast({
    title: 'Request Failed',
    description: error.message,
    variant: 'destructive',
  });
}
```

## Monitoring and Debugging

### 1. Network Health Logs

The network health monitor provides detailed logging:

```typescript
// Check current status
console.log('Network Status:', networkHealthMonitor.getStatus());

// Manual connectivity test
const tests = await networkHealthMonitor.checkConnectivity();
console.log('Connectivity Tests:', tests);
```

### 2. API Request Logs

Enhanced logging in the API service:

```typescript
// Request logs include network health status
console.log('🌐 Network health status:', networkHealthMonitor.getStatus());
console.log('📡 API request:', { url, method, headers });
```

### 3. React Query DevTools

Use React Query DevTools for debugging:

```typescript
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

function App() {
  return (
    <>
      {/* Your app */}
      <ReactQueryDevtools initialIsOpen={false} />
    </>
  );
}
```

## Configuration

### Environment Variables

Update your environment configuration:

```env
# API Configuration
VITE_API_TIMEOUT=30000
VITE_API_RETRY_ATTEMPTS=3
VITE_API_RETRY_DELAY=2000

# Network Health
VITE_NETWORK_HEALTH_INTERVAL=30000
VITE_NETWORK_HEALTH_TIMEOUT=5000
```

### API Configuration

The API configuration has been enhanced with network-aware settings:

```typescript
export const API_CONFIG = {
  timeout: 30000,
  retries: 3,
  retryDelay: 2000,
  // ... other settings
};
```

## Testing

### 1. Network Error Simulation

Test network error handling by:
- Disconnecting from the internet
- Using browser dev tools to simulate slow network
- Using browser dev tools to simulate offline mode

### 2. Retry Logic Testing

Verify retry behavior:
- Monitor console logs for retry attempts
- Check that retry delays increase exponentially
- Verify that authentication errors don't retry

### 3. User Experience Testing

Test user feedback:
- Verify toast notifications appear appropriately
- Check that network status indicator updates correctly
- Ensure troubleshooting tips are helpful

## Troubleshooting

### Common Issues

1. **Network errors persist**: Check if the backend API is accessible
2. **Retry loops**: Verify retry configuration and error detection logic
3. **Authentication issues**: Ensure tokens are valid and refresh logic works
4. **Performance issues**: Monitor retry delays and adjust as needed

### Debug Commands

```typescript
// Check network health
console.log(networkHealthMonitor.getStatus());

// Test connectivity
networkHealthMonitor.checkConnectivity().then(console.log);

// Check API configuration
console.log(API_CONFIG);
```

## Conclusion

This comprehensive solution addresses network connectivity issues by:

1. **Proactive Monitoring**: Network health monitor detects issues before they affect users
2. **Intelligent Retry**: Enhanced retry logic with network awareness
3. **Better UX**: Clear status indicators and helpful error messages
4. **Robust Error Handling**: Comprehensive error handling with fallbacks
5. **Performance Optimization**: Smart caching and request optimization

The solution is designed to be:
- **Reliable**: Handles various network conditions gracefully
- **User-friendly**: Provides clear feedback and troubleshooting guidance
- **Maintainable**: Well-structured code with comprehensive documentation
- **Scalable**: Can be extended for other API endpoints and services

By implementing these components, your application will be more resilient to network issues and provide a better user experience during connectivity problems.

