import crypto from 'crypto';
import axios, { AxiosInstance } from 'axios';
import {
  IOAuthProvider,
  OAuthProviderConfig,
  OAuthAuthorizationUrl,
  OAuthTokens,
  OAuthUserProfile,
} from './IOAuthProvider';
import { URLSearchParams } from 'url';

/**
 * Base OAuth Provider Class
 *
 * This abstract class provides common functionality for OAuth providers.
 * Specific providers (Google, LinkedIn, etc.) extend this class.
 */
export abstract class BaseOAuthProvider implements IOAuthProvider {
  protected config: OAuthProviderConfig;
  protected httpClient: AxiosInstance;

  constructor(config: OAuthProviderConfig) {
    this.config = config;
    this.httpClient = axios.create({
      timeout: 10000,
      headers: {
        'User-Agent': 'Skira-Enterprise-Backend/1.0',
      },
    });
  }

  abstract readonly name: string;
  protected abstract readonly authorizationEndpoint: string;
  protected abstract readonly tokenEndpoint: string;
  protected abstract readonly userInfoEndpoint: string;
  protected abstract readonly revokeEndpoint?: string;

  /**
   * Generate a secure random state parameter
   */
  protected generateState(): string {
    return crypto.randomBytes(32).toString('base64url');
  }

  /**
   * Generate PKCE code verifier and challenge
   */
  protected generatePKCE(): { codeVerifier: string; codeChallenge: string } {
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');

    return { codeVerifier, codeChallenge };
  }

  /**
   * Build authorization URL with common parameters
   */
  async getAuthorizationUrl(
    redirectUri: string,
    scopes?: string[],
  ): Promise<OAuthAuthorizationUrl> {
    const state = this.generateState();
    const { codeVerifier, codeChallenge } = this.generatePKCE();

    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      state,
      scope: (scopes || this.config.scopes).join(' '),
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      access_type: 'offline', // Request refresh token
      prompt: 'consent', // Force consent screen for refresh token
      ...this.config.additionalParams,
    });

    const url = `${this.authorizationEndpoint}?${params.toString()}`;

    return {
      url,
      state,
      codeVerifier,
    };
  }

  /**
   * Exchange authorization code for tokens (to be implemented by providers)
   */
  abstract exchangeCodeForTokens(
    code: string,
    redirectUri: string,
    state?: string,
    codeVerifier?: string
  ): Promise<{ tokens: OAuthTokens; profile: OAuthUserProfile }>;

  /**
   * Refresh access token (to be implemented by providers)
   */
  abstract refreshTokens(refreshToken: string): Promise<OAuthTokens>;

  /**
   * Get user profile (to be implemented by providers)
   */
  abstract getUserProfile(accessToken: string): Promise<OAuthUserProfile>;

  /**
   * Revoke token (to be implemented by providers)
   */
  async revokeToken(token: string): Promise<boolean> {
    if (!this.revokeEndpoint) {
      return false;
    }

    try {
      await this.httpClient.post(
        this.revokeEndpoint,
        { token },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );
      return true;
    } catch (error) {
      console.error(`Failed to revoke ${this.name} token:`, error);
      return false;
    }
  }

  /**
   * Handle OAuth error responses
   */
  protected handleOAuthError(error: any, context: string): Error {
    if (error.response?.data) {
      const errorData = error.response.data;
      const message =
        errorData.error_description || errorData.error || `${this.name} OAuth error in ${context}`;
      return new Error(`${this.name} OAuth Error: ${message}`);
    }
    return new Error(`${this.name} OAuth Error in ${context}: ${error.message}`);
  }

  /**
   * Validate required scopes
   */
  protected validateScopes(requiredScopes: string[], grantedScopes?: string): boolean {
    if (!grantedScopes) {
      return false;
    }

    const granted = grantedScopes.split(' ');
    return requiredScopes.every(scope => granted.includes(scope));
  }

  /**
   * Parse token expiration
   */
  protected parseTokenExpiration(expiresIn?: number): Date | undefined {
    if (!expiresIn) {
      return undefined;
    }
    return new Date(Date.now() + expiresIn * 1000);
  }
}
