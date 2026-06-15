/**
 * OAuth Provider Interface
 *
 * This interface defines the contract for OAuth authentication providers.
 * All OAuth providers (Google, LinkedIn, Facebook, etc.) must implement this interface.
 */

export interface OAuthUserProfile {
  id: string;
  email?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  profileUrl?: string;
  locale?: string;
  verifiedEmail?: boolean;
  raw?: any; // Original provider response
}

export interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date | undefined;
  scope?: string;
  tokenType?: string;
  idToken?: string;
}

export interface OAuthAuthorizationUrl {
  url: string;
  state: string;
  codeVerifier?: string; // For PKCE
}

export interface OAuthExchangeResult {
  tokens: OAuthTokens;
  profile: OAuthUserProfile;
}

export interface IOAuthProvider {
  /**
   * Provider name (e.g., 'google', 'linkedin')
   */
  readonly name: string;

  /**
   * Generate authorization URL for OAuth flow
   */
  getAuthorizationUrl(redirectUri: string, scopes?: string[]): Promise<OAuthAuthorizationUrl>;

  /**
   * Exchange authorization code for tokens and user profile
   */
  exchangeCodeForTokens(
    code: string,
    redirectUri: string,
    state?: string,
    codeVerifier?: string
  ): Promise<OAuthExchangeResult>;

  /**
   * Refresh access token using refresh token
   */
  refreshTokens(refreshToken: string): Promise<OAuthTokens>;

  /**
   * Get user profile using access token
   */
  getUserProfile(accessToken: string): Promise<OAuthUserProfile>;

  /**
   * Revoke access token
   */
  revokeToken(token: string): Promise<boolean>;
}

export interface OAuthProviderConfig {
  clientId: string;
  clientSecret: string;
  scopes: string[];
  additionalParams?: Record<string, string>;
}

export interface OAuthProviderConstructor {
  new (config: OAuthProviderConfig): IOAuthProvider;
}
