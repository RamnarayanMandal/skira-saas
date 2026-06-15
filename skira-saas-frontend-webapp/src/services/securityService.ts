/**
 * Security Service
 * Handles security monitoring, events, analytics, and threat management
 */

import { SecurityConfig } from '@/config/security';
import apiService from './api/apiService';

// Define interfaces for better type safety
export interface User {
  id: string;
  email?: string;
  fullName?: string;
  mobile?: string;
  authMethod?: string;
  organizationId?: string | null;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface VerifyOTPResponse {
  success: boolean;
  message: string;
  data?: {
    accessToken: string;
    refreshToken: string;
    user: User;
  };
}

// API Response interface for the actual response structure
interface ApiOTPResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    user: User;
  };
}

// The actual response from the API service
// interface ApiServiceResponse<T> {
//   success: boolean;
//   message: string;
//   data: T;
// }

interface OAuthProvider {
  id: string;
  name: string;
  displayName: string;
  icon: string;
  enabled: boolean;
  scopes: string[];
}

interface ApiKey {
  id: string;
  name: string;
  key: string;
  permissions: string[];
  expiresAt?: string;
  rateLimits?: { requestsPerMinute: number };
  isActive: boolean;
  createdAt: string;
  lastUsedAt?: string;
}

// Enhanced Security Service aligned with Postman Collection
export class SecurityService {
  private static instance: SecurityService;
  private rateLimitCache = new Map<string, { count: number; resetTime: number }>();

  private constructor() {}

  public static getInstance(): SecurityService {
    if (!SecurityService.instance) {
      SecurityService.instance = new SecurityService();
    }
    return SecurityService.instance;
  }

  // OTP Security - Aligned with Postman Collection
  async generateOTP(
    mobileNumber: string,
    fullName?: string
  ): Promise<{ success: boolean; userId?: string; message?: string }> {
    const endpoint = '/auth/otp/generate';

    // Rate limiting check
    if (!this.checkRateLimit('otp_generate', mobileNumber)) {
      return { success: false, message: 'Rate limit exceeded. Please try again in 15 minutes.' };
    }

    try {
      const response = await apiService.post(endpoint, {
        mobileNumber: this.sanitizePhoneNumber(mobileNumber),
        ...(fullName && { fullName: this.sanitizeInput(fullName) }),
      });

      if (response.data && typeof response.data === 'object' && 'userId' in response.data) {
        return { success: true, userId: (response.data as { userId: string }).userId };
      }

      return { success: true };
    } catch (error) {
      console.error('OTP generation failed:', error);
      return { success: false, message: 'Failed to generate OTP. Please try again.' };
    }
  }

  // authService.ts

  async verifyOTP(
    mobileNumber: string,
    otp: string
  ): Promise<{
    success: boolean;
    data?: {
      accessToken: string;
      refreshToken: string;
      user: User;
    };
    message?: string;
  }> {
    const endpoint = '/auth/otp/verify';

    if (!this.checkRateLimit('otp_verify', mobileNumber)) {
      return { success: false, message: 'Rate limit exceeded. Please try again in 15 minutes.' };
    }

    try {
      const response = (await apiService.post(endpoint, {
        mobileNumber: this.sanitizePhoneNumber(mobileNumber),
        otp: this.sanitizeOTP(otp),
      })) as ApiOTPResponse;

      console.log('🔍 Raw API response:', response);

      // Handle the actual API response structure
      if (response && response.success === true && response.data) {
        return {
          success: true,
          data: {
            accessToken: response.data.accessToken,
            refreshToken: response.data.refreshToken,
            user: response.data.user,
          },
          message: response.message,
        };
      }

      // Handle failure cases
      return {
        success: false,
        message: response?.message || 'Invalid OTP code.',
      };
    } catch (error) {
      console.error('OTP verification failed:', error);
      return { success: false, message: 'OTP verification failed. Please try again.' };
    }
  }

  // OAuth Security - Aligned with Postman Collection
  async getOAuthProviders(): Promise<{
    success: boolean;
    providers?: OAuthProvider[];
    message?: string;
  }> {
    const endpoint = '/auth/oauth/providers';

    try {
      const response = await apiService.get(endpoint);
      return {
        success: true,
        providers: (response.data as { providers?: OAuthProvider[] })?.providers || [],
      };
    } catch (error) {
      console.error('Failed to get OAuth providers:', error);
      return { success: false, message: 'Failed to load OAuth providers.' };
    }
  }

  async getOAuthAuthorizationURL(
    provider: string,
    redirectUri: string,
    scopes: string[] = ['email', 'profile']
  ): Promise<{
    success: boolean;
    authUrl?: string;
    state?: string;
    message?: string;
  }> {
    const endpoint = '/auth/oauth/authorize';

    // Rate limiting check
    if (!this.checkRateLimit('oauth_auth', provider)) {
      return { success: false, message: 'Rate limit exceeded. Please try again later.' };
    }

    try {
      const response = await apiService.post(endpoint, {
        provider: this.sanitizeInput(provider),
        redirectUri: this.sanitizeURL(redirectUri),
        scopes: scopes.map(scope => this.sanitizeInput(scope)),
      });

      if (response.data && typeof response.data === 'object' && 'authUrl' in response.data) {
        return {
          success: true,
          authUrl: (response.data as { authUrl: string; state: string }).authUrl,
          state: (response.data as { authUrl: string; state: string }).state,
        };
      }

      return { success: false, message: 'Failed to generate authorization URL.' };
    } catch (error) {
      console.error('OAuth authorization failed:', error);
      return { success: false, message: 'OAuth authorization failed.' };
    }
  }

  async handleOAuthCallback(
    provider: string,
    code: string,
    redirectUri: string,
    state: string,
    isSignup: boolean = false
  ): Promise<{
    success: boolean;
    token?: string;
    refreshToken?: string;
    user?: User;
    message?: string;
  }> {
    const endpoint = isSignup ? '/auth/oauth/signup' : '/auth/oauth/signin';

    try {
      const response = await apiService.post(endpoint, {
        provider: this.sanitizeInput(provider),
        code: this.sanitizeInput(code),
        redirectUri: this.sanitizeURL(redirectUri),
        state: this.sanitizeInput(state),
      });

      if (
        response.data &&
        typeof response.data === 'object' &&
        'tokens' in response.data &&
        (response.data as { tokens?: { accessToken: string } }).tokens?.accessToken
      ) {
        return {
          success: true,
          token: (
            response.data as { tokens: { accessToken: string; refreshToken: string }; user: User }
          ).tokens.accessToken,
          refreshToken: (
            response.data as { tokens: { accessToken: string; refreshToken: string }; user: User }
          ).tokens.refreshToken,
          user: (
            response.data as { tokens: { accessToken: string; refreshToken: string }; user: User }
          ).user,
        };
      }

      return { success: false, message: 'OAuth authentication failed.' };
    } catch (error) {
      console.error('OAuth callback failed:', error);
      return { success: false, message: 'OAuth authentication failed.' };
    }
  }

  // API Key Security - Aligned with Postman Collection
  async createAPIKey(data: {
    name: string;
    permissions: string[];
    expiresAt?: string;
    rateLimits?: { requestsPerMinute: number };
  }): Promise<{ success: boolean; apiKey?: ApiKey; message?: string }> {
    const endpoint = '/api-keys';

    try {
      const sanitizedData = {
        name: this.sanitizeInput(data.name),
        permissions: data.permissions.map(p => this.sanitizeInput(p)),
        ...(data.expiresAt && { expiresAt: this.sanitizeInput(data.expiresAt) }),
        ...(data.rateLimits && {
          rateLimits: {
            requestsPerMinute: Math.min(
              data.rateLimits.requestsPerMinute,
              SecurityConfig.rateLimiting.apiKeys.requests
            ),
          },
        }),
      };

      const response = await apiService.post(endpoint, sanitizedData);
      return { success: true, apiKey: response.data as ApiKey };
    } catch (error) {
      console.error('API key creation failed:', error);
      return { success: false, message: 'Failed to create API key.' };
    }
  }

  async listAPIKeys(
    page: number = 1,
    limit: number = 10
  ): Promise<{ success: boolean; apiKeys?: ApiKey[]; message?: string }> {
    const endpoint = `/api-keys?page=${page}&limit=${Math.min(limit, SecurityConfig.rateLimiting.apiKeys.requests)}`;

    try {
      const response = await apiService.get(endpoint);
      return { success: true, apiKeys: (response.data as { apiKeys?: ApiKey[] })?.apiKeys || [] };
    } catch (error) {
      console.error('Failed to list API keys:', error);
      return { success: false, message: 'Failed to load API keys.' };
    }
  }

  async revokeAPIKey(apiKeyId: string): Promise<{ success: boolean; message?: string }> {
    const endpoint = `/api-keys/${this.sanitizeInput(apiKeyId)}/revoke`;

    try {
      await apiService.post(endpoint);
      return { success: true };
    } catch (error) {
      console.error('API key revocation failed:', error);
      return { success: false, message: 'Failed to revoke API key.' };
    }
  }

  // Enhanced Security Utilities
  private checkRateLimit(type: string, identifier: string): boolean {
    const key = `${type}:${identifier}`;
    const now = Date.now();
    const config = this.getRateLimitConfig(type);

    if (!config) return true;

    const cached = this.rateLimitCache.get(key);

    if (!cached || now > cached.resetTime) {
      this.rateLimitCache.set(key, { count: 1, resetTime: now + config.window });
      return true;
    }

    if (cached.count >= config.requests) {
      return false;
    }

    cached.count++;
    return true;
  }

  private getRateLimitConfig(type: string): { requests: number; window: number } | null {
    switch (type) {
      case 'otp_generate':
        return SecurityConfig.rateLimiting.otp.generate;
      case 'otp_verify':
        return SecurityConfig.rateLimiting.otp.verify;
      case 'oauth_auth':
        return SecurityConfig.rateLimiting.oauth;
      default:
        return SecurityConfig.rateLimiting.default;
    }
  }

  private sanitizeInput(input: string): string {
    if (!SecurityConfig.validation.sanitization.enabled) return input;

    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/\0/g, '') // Remove null bytes
      .substring(0, SecurityConfig.validation.maxInputLength);
  }

  private sanitizePhoneNumber(phone: string): string {
    if (SecurityConfig.validation.patterns.phone.test(phone)) {
      return phone;
    }
    throw new Error('Invalid phone number format');
  }

  private sanitizeOTP(otp: string): string {
    if (/^\d{6}$/.test(otp)) {
      return otp;
    }
    throw new Error('Invalid OTP format');
  }

  private sanitizeURL(url: string): string {
    if (SecurityConfig.validation.patterns.url.test(url)) {
      return url;
    }
    throw new Error('Invalid URL format');
  }

  // Security Headers Management
  getSecurityHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};

    // Add CSRF token if available
    const csrfToken = this.getCSRFToken();
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }

    // Add security headers
    headers['X-Requested-With'] = 'XMLHttpRequest';
    headers['X-Content-Type-Options'] = 'nosniff';

    return headers;
  }

  private getCSRFToken(): string | null {
    return localStorage.getItem('csrf_token') || sessionStorage.getItem('csrf_token');
  }

  // Audit Logging - DISABLED
  async logSecurityEvent(event: string, details: Record<string, unknown> = {}): Promise<void> {
    // Audit logging disabled to prevent unnecessary API calls
    console.log('🔒 Security event (audit disabled):', event, details);
    return;
  }
}

// Export singleton instance
export const securityService = SecurityService.getInstance();
export default securityService;
