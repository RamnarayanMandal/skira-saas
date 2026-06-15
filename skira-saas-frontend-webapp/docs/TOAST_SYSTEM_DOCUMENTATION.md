# Toast Notification System Documentation

## Overview

A comprehensive toast notification system built on Sonner with project-specific enhancements that provides **immediate user feedback** for all operations. Users always know what's happening in the application, leading to a significantly better UX.

## Features

### ✅ **Enhanced User Experience**

- **Immediate Feedback**: Users get instant visual confirmation for every action
- **Context-Aware Messages**: Smart messages based on operation type and context
- **Progress Indication**: Loading states for async operations
- **Error Guidance**: Helpful error messages with actionable solutions
- **Success Celebrations**: Positive reinforcement for completed actions

### 🎨 **Design Integration**

- **Theme-Aware**: Automatically adapts to light/dark mode
- **Z-Index Management**: Proper layering prevents UI conflicts
- **Responsive**: Works perfectly on all device sizes
- **Consistent Styling**: Matches the project's design system
- **Accessibility**: Screen reader compatible with proper ARIA support

### 🔧 **Developer Features**

- **Type-Safe**: Full TypeScript support with intelligent autocomplete
- **Pattern Library**: Pre-built patterns for common scenarios
- **Promise Integration**: Automatic loading/success/error states
- **Flexible API**: Simple to use, powerful when needed
- **Zero Configuration**: Works out of the box with sensible defaults

## Implementation

### 1. Basic Setup

The toaster is automatically included in the main layout:

```tsx
// src/components/layout/AppLayout.tsx
import { Toaster } from "@/components/ui/toaster";

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background">
      {/* Your app content */}
      <Toaster />
    </div>
  );
}
```

### 2. Basic Usage

```tsx
import { toast } from "@/hooks/useToast";

// Success notification
toast.success("Profile updated successfully");

// Error with description and action
toast.error("Failed to save changes", {
  description: "Please check your connection and try again.",
  action: {
    label: "Retry",
    onClick: () => retryOperation(),
  },
});

// Loading state
const loadingId = toast.loading("Saving changes...");
// Later dismiss it
toast.dismiss(loadingId);
```

### 3. API Integration Patterns

```tsx
import { ApiToastService } from "@/services/api/apiToastInterceptor";

// Automatic toast handling for API operations
const createApiKey = async () => {
  try {
    await ApiToastService.patterns.createApiKey(async () => {
      return await apiService.post("/api-keys", data);
    });
  } catch (error) {
    // Error toast automatically shown
  }
};

// Custom operation with toast wrapper
const saveProfile = async () => {
  await ApiToastService.withToast(
    () => apiService.put("/profile", profileData),
    {
      loadingMessage: "Saving your profile...",
      successMessage: "Profile saved successfully",
      errorMessage: "Failed to save profile",
    },
  );
};
```

### 4. Promise-Based Toasts

```tsx
// Automatic loading, success, and error handling
toast.promise(apiCall(), {
  loading: "Processing payment...",
  success: (data) => `Payment of $${data.amount} processed successfully`,
  error: (error) => `Payment failed: ${error.message}`,
});
```

## Toast Types and Usage

### Success Toasts ✅

**When to use**: Completed actions, successful operations, positive outcomes

```tsx
toast.success("Account created successfully", {
  description: "Welcome to the platform! Check your email for verification.",
});
```

**Examples**:

- User registration completed
- Data saved successfully
- Payment processed
- File uploaded
- Settings updated

### Error Toasts ❌

**When to use**: Failed operations, validation errors, system issues

```tsx
toast.error("Failed to create account", {
  description: "Please check your information and try again.",
  action: {
    label: "Contact Support",
    onClick: () => openSupportChat(),
  },
});
```

**Examples**:

- Network connection issues
- Validation failures
- Permission denied
- Server errors
- Rate limiting

### Warning Toasts ⚠️

**When to use**: Cautionary messages, potential issues, confirmations needed

```tsx
toast.warning("This action cannot be undone", {
  description: "Are you sure you want to delete your account?",
});
```

**Examples**:

- Destructive actions
- Data loss warnings
- Security alerts
- Deprecation notices

### Info Toasts ℹ️

**When to use**: General information, tips, status updates

```tsx
toast.info("New features available", {
  description: "Check out the latest updates in your dashboard.",
});
```

**Examples**:

- Feature announcements
- Helpful tips
- Status updates
- General notifications

### Loading Toasts ⏳

**When to use**: Long-running operations, async processes

```tsx
const loadingId = toast.loading("Processing your request...");

// Later, dismiss and show result
toast.dismiss(loadingId);
toast.success("Request completed!");
```

**Examples**:

- File uploads
- API calls
- Payment processing
- Data synchronization

## Pre-built Patterns

### Authentication

```tsx
// Login success
toast.patterns.authSuccess("Login");

// Authentication error
toast.patterns.authError("Invalid credentials");

// Permission denied
toast.patterns.permissionDenied("access admin panel");
```

### Data Operations

```tsx
// Data saved
toast.patterns.dataSaved("User profile");

// Data deleted
toast.patterns.dataDeleted("API key");

// Bulk operations
toast.patterns.bulkOperation("Exported", 25, "record");
```

### Network Issues

```tsx
// Network error with retry
toast.patterns.networkError();

// Feature not available
toast.patterns.featureUnavailable("Advanced analytics");
```

### Validation

```tsx
// Form validation error
toast.patterns.validationError("Please fill in all required fields");
```

## Configuration Options

### Global Configuration

```tsx
<Toaster
  position="bottom-right"
  limit={3}
  closeButton={true}
  richColors={true}
/>
```

### Per-Toast Configuration

```tsx
toast.success("Operation completed", {
  duration: 5000, // Auto-dismiss after 5 seconds
  dismissible: true, // Can be manually dismissed
  description: "Additional context",
  action: {
    label: "View Details",
    onClick: () => navigateToDetails(),
  },
});
```

## Best Practices

### ✅ Do's

1. **Be Specific**: Use clear, actionable messages

   ```tsx
   // Good
   toast.success('API key "Production Key" created successfully');

   // Avoid
   toast.success("Success");
   ```

2. **Provide Context**: Include helpful descriptions

   ```tsx
   toast.error("Failed to upload file", {
     description: "File size must be less than 10MB",
   });
   ```

3. **Use Appropriate Types**: Match toast type to the situation

   ```tsx
   // Destructive action - use warning
   toast.warning("This will delete all your data");

   // Completed action - use success
   toast.success("Backup completed");
   ```

4. **Include Actions When Helpful**:
   ```tsx
   toast.error("Connection lost", {
     action: {
       label: "Retry",
       onClick: () => retryConnection(),
     },
   });
   ```

### ❌ Don'ts

1. **Don't Overuse**: Avoid toast fatigue with too many notifications
2. **Don't Use for Critical Errors**: Use modal dialogs for errors requiring immediate attention
3. **Don't Make Messages Too Long**: Keep them concise and scannable
4. **Don't Forget Accessibility**: Always include meaningful descriptions

## Real-World Examples

### API Key Creation

```tsx
const createApiKey = async (keyData) => {
  await ApiToastService.patterns.createApiKey(async () => {
    const response = await apiService.post("/api-keys", keyData);

    // Additional success toast with key info
    toast.success("API key created", {
      description: `Key "${keyData.name}" is ready for use`,
      action: {
        label: "Copy Key",
        onClick: () => copyToClipboard(response.data.key),
      },
    });

    return response;
  });
};
```

### Form Validation

```tsx
const handleFormSubmit = async (data) => {
  // Validation errors
  if (!data.email) {
    toast.patterns.validationError("Email address is required");
    return;
  }

  // Success with next steps
  await ApiToastService.patterns.saveData("profile")(async () => {
    return await updateProfile(data);
  });

  toast.info("Profile updated", {
    description: "Your changes will be visible within a few minutes",
  });
};
```

### File Upload

```tsx
const uploadFile = async (file) => {
  // Validation
  if (file.size > 10 * 1024 * 1024) {
    toast.warning("File too large", {
      description: "Please select a file smaller than 10MB",
    });
    return;
  }

  // Upload with progress
  toast.promise(uploadFileToServer(file), {
    loading: `Uploading ${file.name}...`,
    success: (result) => `${file.name} uploaded successfully`,
    error: (error) => `Failed to upload ${file.name}: ${error.message}`,
  });
};
```

## Performance Considerations

- **Automatic Cleanup**: Toasts auto-dismiss to prevent memory leaks
- **Z-Index Management**: Proper layering prevents performance issues
- **Minimal Re-renders**: Optimized for React performance
- **Lightweight Bundle**: Minimal impact on bundle size

## Browser Support

- ✅ Chrome/Edge 90+
- ✅ Firefox 90+
- ✅ Safari 14+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Migration from Other Toast Libraries

### From react-hot-toast

```tsx
// Before
import toast from "react-hot-toast";
toast.success("Success!");

// After
import { toast } from "@/hooks/useToast";
toast.success("Success!");
```

### From react-toastify

```tsx
// Before
import { toast } from "react-toastify";
toast.success("Success!");

// After
import { toast } from "@/hooks/useToast";
toast.success("Success!");
```

## Troubleshooting

### Toast Not Appearing

1. Ensure `<Toaster />` is included in your layout
2. Check z-index conflicts
3. Verify theme setup

### Styling Issues

1. Check CSS custom properties are loaded
2. Verify theme provider is configured
3. Ensure proper color scheme setup

### TypeScript Errors

1. Update TypeScript to latest version
2. Check import paths
3. Verify Sonner types are installed

---

## Quick Reference

### Import

```tsx
import { toast } from "@/hooks/useToast";
import { ApiToastService } from "@/services/api/apiToastInterceptor";
```

### Common Patterns

```tsx
// Basic success
toast.success("Done!");

// Error with action
toast.error("Failed", { action: { label: "Retry", onClick: retry } });

// API operation
ApiToastService.patterns.createApiKey(() => apiCall());

// Promise-based
toast.promise(promise, { loading: "...", success: "Done!", error: "Failed" });
```

This toast system ensures users always know what's happening in your application, leading to a much better user experience! 🎉
