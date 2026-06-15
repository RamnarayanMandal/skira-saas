import { BaseOAuthProvider } from './BaseOAuthProvider';
import { OAuthTokens, OAuthUserProfile, OAuthExchangeResult } from './IOAuthProvider';

/**
 * Apple OAuth Provider
 *
 * Implements Apple Sign in with Apple OAuth 2.0 authentication flow
 */
export class AppleOAuthProvider extends BaseOAuthProvider {
  readonly name = 'apple';
  protected readonly authorizationEndpoint = 'https://appleid.apple.com/auth/authorize';
  protected readonly tokenEndpoint = 'https://appleid.apple.com/auth/token';
  protected readonly userInfoEndpoint = ''; // Apple doesn't provide a user info endpoint
  protected readonly revokeEndpoint = ''; // Apple doesn't provide a standard revoke endpoint

  /**
   * Exchange authorization code for tokens and user profile
   */
  async exchangeCodeForTokens(
    code: string,
    redirectUri: string,
    _state?: string,
    _codeVerifier?: string,
  ): Promise<OAuthExchangeResult> {
    try {
      // Exchange code for tokens
      const tokenResponse = await this.httpClient.post(
        this.tokenEndpoint,
        {
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
          code,
          grant_type: 'authorization_code',
          redirect_uri: redirectUri,
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      const tokenData = tokenResponse.data;

      const tokens: OAuthTokens = {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt: this.parseTokenExpiration(tokenData.expires_in),
        scope: tokenData.scope || 'name email',
        tokenType: tokenData.token_type || 'Bearer',
        idToken: tokenData.id_token,
      };

      // Get user profile (Apple provides limited info)
      const profile = await this.getUserProfile(tokens.accessToken);

      return { tokens, profile };
    } catch (error) {
      throw this.handleOAuthError(error, 'token exchange');
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshTokens(refreshToken: string): Promise<OAuthTokens> {
    try {
      const response = await this.httpClient.post(
        this.tokenEndpoint,
        {
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      const tokenData = response.data;

      return {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token || refreshToken,
        expiresAt: this.parseTokenExpiration(tokenData.expires_in),
        scope: tokenData.scope || 'name email',
        tokenType: tokenData.token_type || 'Bearer',
        idToken: tokenData.id_token,
      };
    } catch (error) {
      throw this.handleOAuthError(error, 'token refresh');
    }
  }

  /**
   * Get user profile using access token
   * Note: Apple doesn't provide a user info endpoint like other OAuth providers.
   * User information is typically provided in the ID token or during initial authorization.
   */
  async getUserProfile(_accessToken: string): Promise<OAuthUserProfile> {
    // Apple doesn't provide a user info endpoint
    // The user information should be captured during the initial authorization flow
    // and passed through the state parameter or stored temporarily

    return {
      id: 'apple_user', // This would be extracted from the ID token
      email: '', // Email would be provided during initial auth if user grants permission
      name: '', // Name would be provided during initial auth if user grants permission
      raw: {
        provider: 'apple',
        note: 'Apple Sign in with Apple provides limited user information. User details are typically provided only during the initial authorization.',
      },
    };
  }

  /**
   * Revoke access token
   */
  override async revokeToken(_token: string): Promise<boolean> {
    // Apple doesn't provide a standard token revocation endpoint
    // The token will expire naturally
    console.warn('Apple OAuth does not support token revocation in the standard flow');
    return true;
  }

  /**
   * Apple-specific method to handle user information from the initial authorization
   */
  public async handleAppleUserInfo(userInfo: any): Promise<OAuthUserProfile> {
    return {
      id: userInfo.sub || 'apple_user',
      email: userInfo.email,
      name: userInfo.name
        ? `${userInfo.name.firstName || ''} ${userInfo.name.lastName || ''}`.trim()
        : '',
      raw: {
        ...userInfo,
        provider: 'apple',
      },
    };
  }
}
