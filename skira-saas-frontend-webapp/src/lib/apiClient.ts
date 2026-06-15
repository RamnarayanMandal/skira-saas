import { useAuthStore } from '@/store/authStore';

// Rate limiting implementation
class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  private limits = {
    default: { requests: 100, window: 60000 }, // 100 requests per minute
    auth: { requests: 10, window: 60000 }, // 10 auth requests per minute
  };

  canMakeRequest(endpoint: string): boolean {
    const limit = endpoint.includes('/auth/') ? this.limits.auth : this.limits.default;
    const now = Date.now();
    const windowStart = now - limit.window;

    if (!this.requests.has(endpoint)) {
      this.requests.set(endpoint, []);
    }

    const requestTimes = this.requests.get(endpoint)!;
    const recentRequests = requestTimes.filter(time => time > windowStart);

    if (recentRequests.length >= limit.requests) {
      return false;
    }

    recentRequests.push(now);
    this.requests.set(endpoint, recentRequests);
    return true;
  }
}

const rateLimiter = new RateLimiter();

// Device fingerprinting for security
const generateDeviceFingerprint = (): string => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx?.fillText('fingerprint', 10, 50);

  const fingerprint = {
    userAgent: navigator.userAgent,
    language: navigator.language,
    platform:
      (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
        ?.platform || 'unknown',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    screen: `${screen.width}x${screen.height}`,
    canvas: canvas.toDataURL(),
    memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 'unknown',
    cores: navigator.hardwareConcurrency || 'unknown',
  };

  return btoa(JSON.stringify(fingerprint)).substring(0, 32);
};

const getAuthToken = () => {
  return useAuthStore.getState().accessToken;
};

// Enhanced request function with enterprise security
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api';
  const token = getAuthToken();
  const requestId = crypto.randomUUID();

  // Rate limiting check
  if (!rateLimiter.canMakeRequest(endpoint)) {
    throw new Error('Rate limit exceeded. Please try again later.');
  }

  // Enhanced security headers
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    'X-Request-ID': requestId,
    'X-Client-Version': import.meta.env.VITE_APP_VERSION || '1.0.0',
    'X-Timestamp': new Date().toISOString(),
    'X-Device-Fingerprint': generateDeviceFingerprint(),
  };

  // Add CSRF token from meta tag if available
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
  if (csrfToken) {
    defaultHeaders['X-CSRF-Token'] = csrfToken;
  }

  // Add Authorization header if token exists
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${baseUrl}${endpoint}`, config);

    // Handle token refresh for 401 errors
    if (response.status === 401 && token) {
      const refreshed = await refreshToken();
      if (refreshed) {
        // Retry with new token
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
        };
        const retryResponse = await fetch(`${baseUrl}${endpoint}`, config);

        if (!retryResponse.ok) {
          throw await handleErrorResponse(retryResponse, requestId);
        }

        return await retryResponse.json();
      }
    }

    if (!response.ok) {
      throw await handleErrorResponse(response, requestId);
    }

    return await response.json();
  } catch (error) {
    logSecurityEvent('api_request_failed', {
      endpoint,
      error: error instanceof Error ? error.message : 'Unknown error',
      requestId,
    });
    throw error;
  }
}

// Enhanced error handling
async function handleErrorResponse(response: Response, requestId: string): Promise<Error> {
  try {
    const errorData = await response.json();

    // Log security-relevant errors
    if (response.status === 403 || response.status === 401) {
      logSecurityEvent('unauthorized_access_attempt', {
        status: response.status,
        requestId,
        url: response.url,
      });
    }

    return new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
  } catch {
    return new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
}

// Token refresh with enhanced security
async function refreshToken(): Promise<boolean> {
  const { refreshToken: token, logout } = useAuthStore.getState();

  if (!token) {
    logout();
    return false;
  }

  try {
    const response = await fetch(`/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': crypto.randomUUID(),
        'X-Device-Fingerprint': generateDeviceFingerprint(),
      },
      body: JSON.stringify({ refreshToken: token }),
    });

    if (response.ok) {
      const result = await response.json();
      useAuthStore
        .getState()
        .login(result.data.user, result.data.accessToken, result.data.refreshToken);

      logSecurityEvent('token_refreshed', {
        userId: result.data.user.id,
        timestamp: new Date().toISOString(),
      });

      return true;
    } else {
      logout();
      logSecurityEvent('token_refresh_failed', {
        status: response.status,
        timestamp: new Date().toISOString(),
      });
      return false;
    }
  } catch (error) {
    logout();
    logSecurityEvent('token_refresh_error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
    return false;
  }
}

// Security event logging
function logSecurityEvent(event: string, details: Record<string, unknown>) {
  console.warn(`Security Event: ${event}`, details);

  // In production, send to security monitoring service
  if (import.meta.env.PROD) {
    fetch('/api/security/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event,
        details,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        fingerprint: generateDeviceFingerprint(),
      }),
    }).catch(console.error);
  }
}

// Export convenient methods for each HTTP verb
export const apiClient = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: 'GET' }),
  post: <T>(endpoint: string, body: unknown, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) }),
  put: <T>(endpoint: string, body: unknown, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
};
