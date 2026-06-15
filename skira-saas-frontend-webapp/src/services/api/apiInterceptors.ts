/**
 * API Interceptors
 * Request and response interceptors for authentication, logging, error handling
 */

import { SecurityConfig, SecurityUtils } from '@/config/security';
import { toast } from '@/hooks/useToast';
import { CSRFManager, InputSanitizer } from '@/lib/security';
import { useAuthStore } from '@/store/authStore';

// Enhanced API Response Types
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  timestamp: string;
  requestId: string;
}

// Enhanced Request Configuration
interface RequestConfig extends RequestInit {
  skipAuth?: boolean;
  skipErrorHandling?: boolean;
  retryCount?: number;
  timeout?: number;
  certificatePinning?: boolean;
}

// Enhanced API Client Configuration
const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://devapi.skaira.tech',
  timeout: 30000,
  retryAttempts: 3,
  retryDelay: 1000,
  maxConcurrentRequests: 10,
  enableCertificatePinning: SecurityConfig.certificatePinning.enabled,
  securityHeaders: SecurityUtils.getSecurityHeaders(),
} as const;

// Request Queue for Rate Limiting
class RequestQueue {
  private queue: Array<() => Promise<void>> = [];
  private running = 0;
  private maxConcurrent = API_CONFIG.maxConcurrentRequests;

  async add<T>(requestFn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          this.running++;
          const result = await requestFn();
          resolve(result);
        } catch (error) {
          reject(error);
        } finally {
          this.running--;
          this.processQueue();
        }
      });

      this.processQueue();
    });
  }

  private processQueue(): void {
    if (this.running < this.maxConcurrent && this.queue.length > 0) {
      const request = this.queue.shift();
      if (request) {
        request();
      }
    }
  }
}

const requestQueue = new RequestQueue();

// Enhanced Request Interceptor
class RequestInterceptor {
  static async intercept(
    url: string,
    config: RequestConfig = {}
  ): Promise<{ url: string; config: RequestConfig }> {
    const enhancedConfig: RequestConfig = {
      ...config,
      headers: {
        ...API_CONFIG.securityHeaders,
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-Client-Version': import.meta.env.VITE_APP_VERSION || '1.0.0',
        'X-Client-Platform': 'web',
        'X-Client-Timestamp': new Date().toISOString(),
        ...config.headers,
      },
    };

    // Add authentication token
    if (!config.skipAuth) {
      const token = useAuthStore.getState().accessToken;
      if (token) {
        enhancedConfig.headers = {
          ...enhancedConfig.headers,
          Authorization: `Bearer ${token}`,
        };
      }
    }

    // Add CSRF token for state-changing requests
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(config.method || 'GET')) {
      try {
        const csrfToken = await CSRFManager.getInstance().getToken();
        if (csrfToken) {
          enhancedConfig.headers = {
            ...enhancedConfig.headers,
            'X-CSRF-Token': csrfToken,
          };
        }
      } catch (error) {
        console.warn('Failed to get CSRF token:', error);
      }
    }

    // Certificate pinning validation
    if (config.certificatePinning !== false && API_CONFIG.enableCertificatePinning) {
      const hostname = new URL(url, window.location.origin).hostname;
      // Certificate pinning validation would be implemented here
      console.debug(`Certificate pinning validation for ${hostname}`);
    }

    // Input sanitization for request body
    if (enhancedConfig.body && typeof enhancedConfig.body === 'string') {
      try {
        const bodyData = JSON.parse(enhancedConfig.body);
        const sanitizedBody = this.sanitizeRequestBody(bodyData);
        enhancedConfig.body = JSON.stringify(sanitizedBody);
      } catch (error) {
        console.warn('Failed to sanitize request body:', error);
      }
    }

    return { url, config: enhancedConfig };
  }

  private static sanitizeRequestBody(data: unknown): unknown {
    if (typeof data === 'string') {
      return InputSanitizer.sanitizeXss(data);
    }

    if (Array.isArray(data)) {
      return data.map(item => this.sanitizeRequestBody(item));
    }

    if (typeof data === 'object' && data !== null) {
      const sanitized: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(data)) {
        const sanitizedKey = InputSanitizer.sanitizeXss(key);
        sanitized[sanitizedKey] = this.sanitizeRequestBody(value);
      }
      return sanitized;
    }

    return data;
  }
}

// Enhanced Response Interceptor
class ResponseInterceptor {
  static async intercept(response: Response): Promise<Response> {
    // Log response for security monitoring
    this.logResponse(response);

    // Check for security headers
    this.validateSecurityHeaders(response);

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      const delay = retryAfter ? parseInt(retryAfter) * 1000 : 5000;

      toast.error('Too many requests', {
        description: `Please wait ${Math.ceil(delay / 1000)} seconds before trying again.`,
      });

      throw new Error('Rate limit exceeded');
    }

    // Handle authentication errors
    if (response.status === 401) {
      useAuthStore.getState().logout();
      toast.error('Session expired', {
        description: 'Please sign in again to continue.',
      });
      throw new Error('Authentication required');
    }

    // Handle forbidden errors
    if (response.status === 403) {
      toast.error('Access denied', {
        description: 'You do not have permission to perform this action.',
      });
      throw new Error('Access denied');
    }

    // Handle server errors
    if (response.status >= 500) {
      toast.error('Server error', {
        description: 'Something went wrong on our end. Please try again later.',
      });
      throw new Error('Server error');
    }

    return response;
  }

  private static logResponse(response: Response): void {
    const logData = {
      url: response.url,
      status: response.status,
      statusText: response.statusText,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
    };

    // Log security-relevant responses
    if (response.status >= 400) {
      console.warn('🔒 API Security Event:', logData);
    }

    // Log to security monitoring service if available - DISABLED
    // Audit logging disabled to prevent unnecessary API calls
    // if (SecurityConfig.audit.enabled) {
    //   try {
    //     fetch('/api/audit/api-request', {
    //       method: 'POST',
    //       headers: { 'Content-Type': 'application/json' },
    //       body: JSON.stringify(logData),
    //     }).catch(() => {
    //       // Silently fail if audit service is unavailable
    //     });
    //   } catch {
    //     // Ignore audit logging errors
    //   }
    // }
  }

  private static validateSecurityHeaders(response: Response): void {
    const requiredHeaders = SecurityConfig.headers.required;
    const missingHeaders: string[] = [];

    for (const header of requiredHeaders) {
      if (!response.headers.has(header)) {
        missingHeaders.push(header);
      }
    }

    if (missingHeaders.length > 0) {
      console.warn('Missing security headers:', missingHeaders);
    }

    // Validate CSP header
    const cspHeader = response.headers.get('Content-Security-Policy');
    if (!cspHeader && SecurityConfig.csp.reportOnly) {
      console.warn('Missing Content-Security-Policy header');
    }
  }
}

// Enhanced Error Interceptor
class ErrorInterceptor {
  static async intercept(error: unknown): Promise<never> {
    // Log error for security monitoring
    this.logError(error);

    // Type guard to check if error is an Error object
    if (error instanceof Error) {
      // Handle network errors
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        toast.error('Network error', {
          description: 'Please check your internet connection and try again.',
        });
        throw new Error('Network error');
      }

      // Handle timeout errors
      if (error.name === 'AbortError') {
        toast.error('Request timeout', {
          description: 'The request took too long to complete. Please try again.',
        });
        throw new Error('Request timeout');
      }

      // Handle certificate errors
      if (error.message?.includes('certificate') || error.message?.includes('SSL')) {
        toast.error('Security error', {
          description: 'There was a security issue with the connection. Please contact support.',
        });
        throw new Error('Certificate error');
      }
    }

    // Re-throw the error if it's already handled
    throw error;
  }

  private static logError(error: unknown): void {
    const errorData = {
      message: error instanceof Error ? error.message : String(error),
      name: error instanceof Error ? error.name : 'UnknownError',
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      url: (error as { url?: string })?.url || window.location.href,
      userAgent: navigator.userAgent,
    };

    console.error('🔒 API Error:', errorData);

    // Log to security monitoring service if available - DISABLED
    // Audit logging disabled to prevent unnecessary API calls
    // if (SecurityConfig.audit.enabled) {
    //   try {
    //     fetch('/api/audit/api-error', {
    //       method: 'POST',
    //       headers: { 'Content-Type': 'application/json' },
    //       body: JSON.stringify(errorData),
    //     }).catch(() => {
    //       // Silently fail if audit service is unavailable
    //     });
    //   } catch {
    //     // Ignore audit logging errors
    //   }
    // }
  }
}

// Enhanced Retry Logic
class RetryManager {
  static async withRetry<T>(
    requestFn: () => Promise<T>,
    retryCount: number = API_CONFIG.retryAttempts,
    delay: number = API_CONFIG.retryDelay
  ): Promise<T> {
    let lastError: unknown;

    for (let attempt = 0; attempt <= retryCount; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;

        // Don't retry on certain errors
        if (this.shouldNotRetry(error)) {
          throw error;
        }

        // Wait before retrying (exponential backoff)
        if (attempt < retryCount) {
          const waitTime = delay * Math.pow(2, attempt);
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }
    }

    throw lastError;
  }

  private static shouldNotRetry(error: unknown): boolean {
    // Don't retry on authentication errors
    if (error instanceof Error) {
      if (error.message === 'Authentication required') return true;
      if (error.message === 'Access denied') return true;

      // Don't retry on network errors
      if (error.name === 'TypeError' && error.message.includes('fetch')) return true;
    }

    // Don't retry on client errors (4xx)
    const errorWithStatus = error as { status?: number };
    if (errorWithStatus.status && errorWithStatus.status >= 400 && errorWithStatus.status < 500)
      return true;

    return false;
  }
}

// Enhanced API Client
class EnhancedApiClient {
  static async request<T>(url: string, config: RequestConfig = {}): Promise<ApiResponse<T>> {
    return requestQueue.add(async () => {
      const { url: enhancedUrl, config: enhancedConfig } = await RequestInterceptor.intercept(
        url,
        config
      );

      // Add timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(
        () => controller.abort(),
        enhancedConfig.timeout || API_CONFIG.timeout
      );
      enhancedConfig.signal = controller.signal;

      try {
        const response = await RetryManager.withRetry(async () => {
          const res = await fetch(enhancedUrl, enhancedConfig);
          return await ResponseInterceptor.intercept(res);
        }, enhancedConfig.retryCount);

        clearTimeout(timeoutId);

        // Parse response
        const data = await response.json();

        // Validate response structure
        if (!this.isValidResponse(data)) {
          throw new Error('Invalid response format');
        }

        return data as ApiResponse<T>;
      } catch (error) {
        clearTimeout(timeoutId);
        await ErrorInterceptor.intercept(error);
        throw error;
      }
    });
  }

  private static isValidResponse(data: unknown): data is ApiResponse<unknown> {
    return (
      typeof data === 'object' &&
      data !== null &&
      typeof (data as Record<string, unknown>).success === 'boolean' &&
      typeof (data as Record<string, unknown>).timestamp === 'string' &&
      typeof (data as Record<string, unknown>).requestId === 'string'
    );
  }
}

// Enhanced HTTP Methods
export const apiClient = {
  get: <T>(url: string, config?: RequestConfig) =>
    EnhancedApiClient.request<T>(url, { ...config, method: 'GET' }),

  post: <T>(url: string, data?: unknown, config?: RequestConfig) =>
    EnhancedApiClient.request<T>(url, {
      ...config,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T>(url: string, data?: unknown, config?: RequestConfig) =>
    EnhancedApiClient.request<T>(url, {
      ...config,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T>(url: string, data?: unknown, config?: RequestConfig) =>
    EnhancedApiClient.request<T>(url, {
      ...config,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T>(url: string, config?: RequestConfig) =>
    EnhancedApiClient.request<T>(url, { ...config, method: 'DELETE' }),
};

// Export interceptors for external use
export {
  EnhancedApiClient,
  ErrorInterceptor,
  RequestInterceptor,
  ResponseInterceptor,
  RetryManager,
};

export default apiClient;
