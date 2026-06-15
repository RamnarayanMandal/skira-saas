import { useAuthStore } from '@/store/authStore';
import { apiCache } from './apiCache';
import { API_CONFIG, RETRY_CONFIG } from './apiConfig';
import { ErrorInterceptor } from './apiInterceptors';
import type { ApiRequestConfig, ApiResponse } from './apiTypes';
import { networkHealthMonitor } from './networkHealth';

interface CustomApiError extends Error {
  status?: number;
  response?: {
    status: number;
    statusText: string;
    data: unknown;
  };
}

class ApiService {
  private readonly baseURL: string;

  constructor() {
    this.baseURL = API_CONFIG.baseURL;
  }

  async request<T>(endpoint: string, config: ApiRequestConfig = {}): Promise<ApiResponse<T>> {
    const url = this.buildUrl(endpoint);
    const requestId = crypto.randomUUID();

    try {
      // Check cache for GET requests
      if ((!config.method || config.method === 'GET') && API_CONFIG.cache.enabled) {
        const cached = this.checkCache<T>(url, config);
        if (cached) {
          return {
            success: true,
            data: cached,
          };
        }
      }

      // Execute request with retry logic
      const response = await this.executeWithRetry(url, config);

      // Handle errors
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        let errorDetails: unknown;

        try {
          const errorResponse = await response.json();
          if (errorResponse && typeof errorResponse === 'object') {
            const errorData = errorResponse as Record<string, unknown>;
            errorMessage =
              typeof errorData.message === 'string'
                ? errorData.message
                : typeof errorData.error === 'string'
                  ? errorData.error
                  : Array.isArray(errorData.errors) && errorData.errors.length > 0
                    ? errorData.errors[0]
                    : errorMessage;
            errorDetails = errorData;
          }
        } catch {
          errorMessage = response.statusText || `HTTP ${response.status}`;
        }

        const enhancedError = new Error(errorMessage);
        (enhancedError as CustomApiError).status = response.status;
        (enhancedError as CustomApiError).response = {
          status: response.status,
          statusText: response.statusText,
          data: errorDetails,
        };

        const error = await ErrorInterceptor.intercept(enhancedError);
        throw error;
      }

      // Parse response
      const data = await response.json();

      // Cache successful GET responses
      if ((!config.method || config.method === 'GET') && API_CONFIG.cache.enabled) {
        apiCache.set(url, data.data, config);
      }

      return data;
    } catch (error) {
      console.log('❌ API request failed:', {
        url,
        requestId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw await ErrorInterceptor.intercept(
        error instanceof Error ? error : new Error('Unknown error')
      );
    }
  }

  private async executeWithRetry(url: string, config: ApiRequestConfig): Promise<Response> {
    const retryConfig = this.getRetryConfig(url);
    let lastError: Error | null = null;

    // Check network health before making requests
    const networkStatus = networkHealthMonitor.getStatus();
    if (!networkStatus.isOnline) {
      throw new Error('Network is offline. Please check your internet connection.');
    }

    for (let attempt = 0; attempt <= retryConfig.retries; attempt++) {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          ...(config.headers as Record<string, string>),
        };

        const accessToken = this.getAccessToken();
        if (accessToken) {
          const urlPath = this.getUrlPathname(url);
          console.log(`Using access token for request: ${urlPath}`);
          headers['Authorization'] = `Bearer ${accessToken}`;
        } else {
          const urlPath = this.getUrlPathname(url);
          console.warn(`No access token available for request: ${urlPath}`);
          if (url.includes('/users/me') || url.includes('/subscriptions')) {
            console.error(
              'ERROR: Attempting to access protected endpoint without authentication token'
            );
          }
        }

        // Add timeout to fetch request
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

        const response = await fetch(url, {
          ...config,
          headers,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        // Handle 401 Unauthorized
        if (response.status === 401 && this.getRefreshToken() && attempt === 0) {
          console.log('🔄 Token expired, attempting refresh...');
          const newToken = await this.refreshAccessToken();
          if (newToken) {
            headers['Authorization'] = `Bearer ${newToken}`;
            continue;
          }
        }

        if (response.status === 401) {
          console.error(
            'ERROR: Authentication failed (401) for request:',
            this.getUrlPathname(url)
          );
          this.logout();
        }

        if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          return response;
        }

        if (response.ok) {
          return response;
        }

        if (attempt < retryConfig.retries) {
          const delay = networkHealthMonitor.getRecommendedRetryDelay();
          await this.delay(delay);
        }
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Network request failed');

        // Log network health status on error
        console.warn('🌐 Network health status:', networkHealthMonitor.getStatus());

        if (attempt < retryConfig.retries) {
          const delay = networkHealthMonitor.getRecommendedRetryDelay();
          await this.delay(delay);
        }
      }
    }

    throw lastError || new Error('Request failed after all retries');
  }

  private async refreshAccessToken(): Promise<string | null> {
    try {
      const refreshToken = this.getRefreshToken();
      if (!refreshToken) {
        console.error('No refresh token available');
        return null;
      }

      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (response.ok) {
        const data = await response.json();
        const newAccessToken = data.accessToken;
        const currentUser = useAuthStore.getState().user;
        if (currentUser) {
          useAuthStore
            .getState()
            .login(currentUser, newAccessToken, data.refreshToken || refreshToken);
        }
        console.log('✅ Token refreshed successfully');
        return newAccessToken;
      } else {
        console.error('Token refresh failed:', response.status);
        this.logout();
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      this.logout();
    }
    return null;
  }

  private buildUrl(endpoint: string): string {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
    // If baseURL starts with '/' (relative URL for proxy), construct properly
    if (this.baseURL.startsWith('/')) {
      return `${this.baseURL}/${cleanEndpoint}`;
    }
    return `${this.baseURL}/${cleanEndpoint}`;
  }

  private checkCache<T>(url: string, config: ApiRequestConfig): T | null {
    if (!API_CONFIG.cache.enabled) return null;

    const cacheKey = this.generateCacheKey(url, config);
    const cached = apiCache.get<T>(cacheKey);

    if (cached && !this.isCacheExpired(cached)) {
      return cached;
    }

    return null;
  }

  private generateCacheKey(url: string, config: ApiRequestConfig): string {
    const params = new URLSearchParams();
    if (config.params) {
      Object.entries(config.params).forEach(([key, value]) => {
        params.append(key, String(value));
      });
    }
    const queryString = params.toString();
    return queryString ? `${url}?${queryString}` : url;
  }

  private isCacheExpired(cached: { timestamp?: number }): boolean {
    if (!cached.timestamp) return true;
    const now = Date.now();
    const cacheAge = now - cached.timestamp;
    const maxAge = API_CONFIG.cache.defaultTtl || 60 * 60 * 1000;
    return cacheAge > maxAge;
  }

  private getRetryConfig(url: string) {
    if (url.includes('/auth/')) {
      return RETRY_CONFIG.AUTH;
    }
    if (url.includes('/upload/')) {
      return RETRY_CONFIG.UPLOADS;
    }
    return RETRY_CONFIG.DEFAULT;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private getUrlPathname(url: string): string {
    try {
      // If it's already a full URL, use URL constructor
      if (url.startsWith('http://') || url.startsWith('https://')) {
        return new URL(url).pathname;
      }
      // If it's a relative URL, just return it as is
      return url;
    } catch {
      // Fallback: try to extract pathname from relative URL
      return url.startsWith('/') ? url : `/${url}`;
    }
  }

  async get<T>(endpoint: string, config?: ApiRequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'GET' });
  }

  async post<T>(
    endpoint: string,
    data?: unknown,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(
    endpoint: string,
    data?: unknown,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(
    endpoint: string,
    data?: unknown,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string, config?: ApiRequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'DELETE' });
  }

  setAccessToken(accessToken: string | null): void {
    if (accessToken) {
      // Only update the access token in the store, don't trigger login again
      useAuthStore.setState(state => ({
        ...state,
        accessToken,
        isAuthenticated: true,
      }));
    } else {
      this.logout();
    }
  }

  getAccessToken(): string | null {
    return useAuthStore.getState().accessToken;
  }

  getRefreshToken(): string | null {
    return useAuthStore.getState().refreshToken;
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  logout(): void {
    useAuthStore.getState().logout();
    console.log('👋 User logged out');
  }
}

export const apiService = new ApiService();
export default apiService;
