/**
 * API Toast Integration
 * Provides toast notifications for API operations to enhance UX
 * Users always know what's happening with their requests
 */

import { toast } from '@/hooks/useToast';

export interface ApiToastConfig {
  showSuccess?: boolean;
  showError?: boolean;
  showLoading?: boolean;
  successMessage?: string;
  errorMessage?: string;
  loadingMessage?: string;
  silent?: boolean; // Don't show any toasts
}

/**
 * API operation wrapper with toast notifications
 */
export class ApiToastService {
  /**
   * Wrap an API operation with toast notifications
   */
  static async withToast<T>(operation: () => Promise<T>, config: ApiToastConfig = {}): Promise<T> {
    let loadingToastId: string | number | undefined;

    try {
      // Show loading toast
      if (!config.silent && config.showLoading !== false) {
        const loadingMessage = config.loadingMessage || 'Loading...';
        loadingToastId = toast.loading(loadingMessage);
      }

      // Execute the operation
      const result = await operation();

      // Dismiss loading toast
      if (loadingToastId) {
        toast.dismiss(loadingToastId);
      }

      // Show success toast
      if (!config.silent && config.showSuccess !== false) {
        const successMessage = config.successMessage || 'Operation completed successfully';
        toast.success(successMessage);
      }

      return result;
    } catch (error: unknown) {
      // Dismiss loading toast
      if (loadingToastId) {
        toast.dismiss(loadingToastId);
      }

      // Show error toast
      if (!config.silent && config.showError !== false) {
        const errorMessage = config.errorMessage || this.getErrorMessage(error);
        const errorDescription = this.getErrorDescription(error);

        toast.error(errorMessage, {
          description: errorDescription,
          duration: 6000,
        });
      }

      throw error;
    }
  }

  /**
   * Promise-based toast for async operations
   */
  static promise<T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: unknown) => string);
    }
  ): void {
    toast.promise(promise, messages);
  }

  /**
   * Common API patterns with built-in toast messages
   */
  static readonly patterns = {
    // Authentication operations
    login: (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: 'Signing in...',
        successMessage: 'Welcome back!',
        errorMessage: 'Failed to sign in',
      }),

    register: (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: 'Creating account...',
        successMessage: 'Account created successfully',
        errorMessage: 'Failed to create account',
      }),

    // API key operations
    createApiKey: (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: 'Creating API key...',
        successMessage: 'API key created successfully',
        errorMessage: 'Failed to create API key',
      }),

    updateApiKey: (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: 'Updating API key...',
        successMessage: 'API key updated successfully',
        errorMessage: 'Failed to update API key',
      }),

    deleteApiKey: (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: 'Deleting API key...',
        successMessage: 'API key deleted successfully',
        errorMessage: 'Failed to delete API key',
      }),

    // Webhook operations
    createWebhook: (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: 'Creating webhook...',
        successMessage: 'Webhook created successfully',
        errorMessage: 'Failed to create webhook',
      }),

    updateWebhook: (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: 'Updating webhook...',
        successMessage: 'Webhook updated successfully',
        errorMessage: 'Failed to update webhook',
      }),

    deleteWebhook: (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: 'Deleting webhook...',
        successMessage: 'Webhook deleted successfully',
        errorMessage: 'Failed to delete webhook',
      }),

    // Billing operations
    processPayment: (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: 'Processing payment...',
        successMessage: 'Payment processed successfully',
        errorMessage: 'Failed to process payment',
      }),

    // Data operations
    saveData: (entity: string) => (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: `Saving ${entity}...`,
        successMessage: `${entity} saved successfully`,
        errorMessage: `Failed to save ${entity}`,
      }),

    deleteData: (entity: string) => (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: `Deleting ${entity}...`,
        successMessage: `${entity} deleted successfully`,
        errorMessage: `Failed to delete ${entity}`,
      }),

    loadData: (entity: string) => (operation: () => Promise<unknown>) =>
      ApiToastService.withToast(operation, {
        loadingMessage: `Loading ${entity}...`,
        showSuccess: false, // Usually don't show success for loading
        errorMessage: `Failed to load ${entity}`,
      }),
  };

  /**
   * Extract meaningful error message from error object
   */
  private static getErrorMessage(error: unknown): string {
    if (error && typeof error === 'object') {
      const err = error as Record<string, unknown>;

      // Check for direct message property
      if (typeof err.message === 'string') {
        return this.sanitizeErrorMessage(err.message);
      }

      // Check for HTTP response errors
      if (err.response && typeof err.response === 'object') {
        const response = err.response as Record<string, unknown>;

        // Try to get error message from response data
        if (response.data && typeof response.data === 'object') {
          const data = response.data as Record<string, unknown>;

          // Check for message in data
          if (typeof data.message === 'string') {
            return this.sanitizeErrorMessage(data.message);
          }

          // Check for error array
          if (Array.isArray(data.errors) && data.errors.length > 0) {
            return this.sanitizeErrorMessage(data.errors[0]);
          }

          // Check for error string
          if (typeof data.error === 'string') {
            return this.sanitizeErrorMessage(data.error);
          }

          // Check for details or description
          if (typeof data.details === 'string') {
            return data.details;
          }
        }

        if (typeof response.statusText === 'string') {
          return response.statusText;
        }
      }

      // Check for fetch Response object
      if (err instanceof Response) {
        return `HTTP ${err.status}: ${err.statusText}`;
      }

      // Check for other error formats
      if (typeof err.error === 'string') {
        return err.error;
      }

      if (typeof err.details === 'string') {
        return err.details;
      }
    }

    if (typeof error === 'string') {
      return error;
    }

    return 'An unexpected error occurred';
  }

  /**
   * Generate helpful error description
   */
  private static getErrorDescription(error: unknown): string {
    if (!navigator.onLine) {
      return 'Please check your internet connection and try again.';
    }

    let status: number | undefined;
    let errorData: Record<string, unknown> | undefined;

    if (error && typeof error === 'object') {
      const err = error as Record<string, unknown>;

      if (err.response && typeof err.response === 'object') {
        const response = err.response as Record<string, unknown>;
        status = typeof response.status === 'number' ? response.status : undefined;

        if (response.data && typeof response.data === 'object') {
          errorData = response.data as Record<string, unknown>;
        }
      } else if (typeof err.status === 'number') {
        status = err.status;
      }

      // Check for fetch Response object
      if (err instanceof Response) {
        status = err.status;
      }
    }

    // Check for specific error details first
    if (errorData) {
      // Look for validation errors
      if (Array.isArray(errorData.errors) && errorData.errors.length > 0) {
        return 'Please check the highlighted fields and try again.';
      }

      // Look for specific error types
      if (typeof errorData.details === 'string') {
        return errorData.details;
      }

      if (typeof errorData.description === 'string') {
        return errorData.description;
      }
    }

    // Fallback to status-based descriptions
    switch (status) {
      case 400:
        return 'Please check your input and try again.';
      case 401:
        return 'Please sign in to continue.';
      case 403:
        return "You don't have permission to perform this action.";
      case 404:
        return 'The requested resource could not be found.';
      case 409:
        return 'This request conflicts with existing data. Please check and try again.';
      case 422:
        return 'Please check your input for any validation errors.';
      case 429:
        return 'Too many requests. Please wait a moment before trying again.';
      case 500:
      case 502:
      case 503:
      case 504:
        return 'Our servers are experiencing issues. Please try again later.';
      default:
        return 'Please try again or contact support if the problem persists.';
    }
  }

  /**
   * Sanitize and improve error messages for better UX
   */
  private static sanitizeErrorMessage(message: string): string {
    // Common error message improvements
    const errorMappings = [
      {
        pattern: /user already exists|email already exists|account already exists/i,
        replacement: 'An account with this email already exists. Try signing in instead.',
      },
      {
        pattern: /mobile.*already.*registered|phone.*already.*exists/i,
        replacement: 'This mobile number is already registered. Try signing in instead.',
      },
      {
        pattern: /invalid credentials|invalid email or password|authentication failed/i,
        replacement: 'Invalid email or password. Please check your credentials and try again.',
      },
      {
        pattern: /invalid.*otp|invalid.*code|verification.*failed/i,
        replacement: 'Invalid verification code. Please check the code and try again.',
      },
      {
        pattern: /expired.*otp|expired.*code|code.*expired/i,
        replacement: 'Verification code has expired. Please request a new code.',
      },
      {
        pattern: /network.*error|connection.*failed|fetch.*failed/i,
        replacement: 'Connection failed. Please check your internet and try again.',
      },
      {
        pattern: /server.*error|internal.*error|500/i,
        replacement: 'Server is temporarily unavailable. Please try again in a moment.',
      },
      {
        pattern: /validation.*failed|invalid.*input/i,
        replacement: 'Please check your input and try again.',
      },
    ];

    let sanitizedMessage = message;

    for (const mapping of errorMappings) {
      if (mapping.pattern.test(message)) {
        sanitizedMessage = mapping.replacement;
        break;
      }
    }

    // Capitalize first letter and ensure it ends with a period
    sanitizedMessage = sanitizedMessage.charAt(0).toUpperCase() + sanitizedMessage.slice(1);
    if (!sanitizedMessage.endsWith('.')) {
      sanitizedMessage += '.';
    }

    return sanitizedMessage;
  }
}

export default ApiToastService;
