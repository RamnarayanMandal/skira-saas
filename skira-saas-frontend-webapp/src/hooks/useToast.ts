/**
 * Toast Utility Hook
 * Provides consistent toast notifications with project-specific styling and patterns
 * Enhances UX by providing immediate feedback for user actions
 */

import { toast as sonnerToast, ExternalToast } from 'sonner';
import { MouseEvent } from 'react';

export interface ToastAction {
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}

export interface ToastOptions extends Omit<ExternalToast, 'action' | 'cancel'> {
  /**
   * Auto dismiss timeout in milliseconds
   * @default 4000
   */
  duration?: number;

  /**
   * Whether the toast can be dismissed by user
   * @default true
   */
  dismissible?: boolean;

  /**
   * Action button configuration
   */
  action?: ToastAction;

  /**
   * Cancel button configuration
   */
  cancel?: ToastAction;
}

/**
 * Toast Utility Hook
 * Provides consistent toast notifications with project-specific styling and patterns
 * Enhances UX by providing immediate feedback for user actions
 */

/**
 * Enhanced toast utilities for better UX
 */
export const toast = {
  /**
   * Show a success toast
   * Used for: Successful API operations, form submissions, data saves
   */
  success: (message: string, options?: ExternalToast) => {
    return sonnerToast.success(message, {
      duration: 4000,
      dismissible: true,
      ...options,
    });
  },

  /**
   * Show an error toast
   * Used for: API errors, validation errors, network issues
   */
  error: (message: string, options?: ExternalToast) => {
    return sonnerToast.error(message, {
      duration: 6000, // Longer duration for errors
      dismissible: true,
      ...options,
    });
  },

  /**
   * Show a warning toast
   * Used for: Non-critical issues, deprecation notices, cautionary messages
   */
  warning: (message: string, options?: ExternalToast) => {
    return sonnerToast.warning(message, {
      duration: 5000,
      dismissible: true,
      ...options,
    });
  },

  /**
   * Show an info toast
   * Used for: General information, tips, status updates
   */
  info: (message: string, options?: ExternalToast) => {
    return sonnerToast.info(message, {
      duration: 4000,
      dismissible: true,
      ...options,
    });
  },

  /**
   * Show a loading toast
   * Used for: Long-running operations, API calls, file uploads
   */
  loading: (message: string, options?: ExternalToast) => {
    return sonnerToast.loading(message, {
      dismissible: false,
      ...options,
    });
  },

  /**
   * Show a custom toast
   * Used for: Complex layouts, custom icons, special cases
   */
  custom: (message: string, options?: ExternalToast) => {
    return sonnerToast(message, {
      duration: 4000,
      dismissible: true,
      ...options,
    });
  },

  /**
   * Dismiss a specific toast by ID
   */
  dismiss: (toastId?: string | number) => {
    return sonnerToast.dismiss(toastId);
  },

  /**
   * Promise-based toast for async operations
   * Automatically shows loading, success, or error states
   */
  promise: <T>(
    promise: Promise<T>,
    {
      loading: loadingMessage,
      success: successMessage,
      error: errorMessage,
    }: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: unknown) => string);
    },
    options?: ExternalToast
  ) => {
    return sonnerToast.promise(promise, {
      loading: loadingMessage,
      success: successMessage,
      error: errorMessage,
      ...options,
    });
  },

  // Common UX patterns for this project
  patterns: {
    /**
     * API operation feedback
     */
    apiSuccess: (operation: string, entity?: string) => {
      const message = entity
        ? `${entity} ${operation} successfully`
        : `${operation} completed successfully`;
      return toast.success(message);
    },

    apiError: (operation: string, error?: string) => {
      const message = error
        ? `Failed to ${operation}: ${error}`
        : `Failed to ${operation}. Please try again.`;
      return toast.error(message, {
        action: {
          label: 'Retry',
          onClick: () => window.location.reload(),
        },
      });
    },

    /**
     * Form validation feedback
     */
    validationError: (message: string) => {
      return toast.error(message, {
        duration: 5000,
      });
    },

    /**
     * Authentication feedback
     */
    authSuccess: (action: string) => {
      return toast.success(`${action} successful`, {
        description: 'Redirecting you to your dashboard...',
      });
    },

    authError: (message: string) => {
      return toast.error('Authentication failed', {
        description: message,
        duration: 6000,
      });
    },

    /**
     * Data operation feedback
     */
    dataSaved: (entity: string) => {
      return toast.success(`${entity} saved`, {
        description: 'Your changes have been saved successfully.',
      });
    },

    dataDeleted: (entity: string) => {
      return toast.success(`${entity} deleted`, {
        description: 'The item has been permanently removed.',
      });
    },

    /**
     * Network status feedback
     */
    networkError: () => {
      return toast.error('Connection lost', {
        description: 'Please check your internet connection and try again.',
        duration: 8000,
        action: {
          label: 'Retry',
          onClick: () => window.location.reload(),
        },
      });
    },

    /**
     * Permission feedback
     */
    permissionDenied: (action?: string) => {
      const message = action ? `You don't have permission to ${action}` : 'Permission denied';
      return toast.error(message, {
        description: 'Contact your administrator for access.',
        duration: 6000,
      });
    },

    /**
     * Feature availability feedback
     */
    featureUnavailable: (feature: string) => {
      return toast.info(`${feature} coming soon`, {
        description: 'This feature will be available in a future update.',
      });
    },

    /**
     * Bulk operation feedback
     */
    bulkOperation: (operation: string, count: number, entity: string) => {
      return toast.success(`${operation} completed`, {
        description: `${count} ${entity}${count !== 1 ? 's' : ''} ${operation.toLowerCase()}.`,
      });
    },
  },
};

export default toast;
