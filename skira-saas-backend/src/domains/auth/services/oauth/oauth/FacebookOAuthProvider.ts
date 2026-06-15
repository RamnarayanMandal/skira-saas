import { BaseOAuthProvider } from './BaseOAuthProvider';
import { OAuthTokens, OAuthUserProfile, OAuthExchangeResult } from './IOAuthProvider';

/**
 * Facebook OAuth Provider
 *
 * Implements Facebook OAuth 2.0 authentication flow
 */
export class FacebookOAuthProvider extends BaseOAuthProvider {
  readonly name = 'facebook';
  protected readonly authorizationEndpoint = 'https://www.facebook.com/v18.0/dialog/oauth';
  protected readonly tokenEndpoint = 'https://graph.facebook.com/v18.0/oauth/access_token';
  protected readonly userInfoEndpoint = 'https://graph.facebook.com/me';
  protected readonly revokeEndpoint = 'https://graph.facebook.com/v18.0/me/permissions';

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
          redirect_uri: redirectUri,
          code,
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
        scope: tokenData.scope || 'email,public_profile',
        tokenType: tokenData.token_type || 'Bearer',
      };

      // Get user profile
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
          grant_type: 'fb_exchange_token',
          fb_exchange_token: refreshToken,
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
        scope: tokenData.scope || 'email,public_profile',
        tokenType: tokenData.token_type || 'Bearer',
      };
    } catch (error) {
      throw this.handleOAuthError(error, 'token refresh');
    }
  }

  /**
   * Get user profile using access token
   */
  async getUserProfile(accessToken: string): Promise<OAuthUserProfile> {
    try {
      const response = await this.httpClient.get(
        `${this.userInfoEndpoint}?fields=id,name,email,picture.type(large)&access_token=${accessToken}`,
      );

      const profileData = response.data;

      return {
        id: profileData.id,
        email: profileData.email,
        name: profileData.name,
        avatar: profileData.picture?.data?.url,
        raw: {
          ...profileData,
          provider: 'facebook',
        },
      };
    } catch (error) {
      throw this.handleOAuthError(error, 'profile fetch');
    }
  }

  /**
   * Revoke access token
   */
  override async revokeToken(token: string): Promise<boolean> {
    try {
      await this.httpClient.delete(`${this.revokeEndpoint}?access_token=${token}`);
      return true;
    } catch (error) {
      console.error('Failed to revoke Facebook token:', error);
      return false;
    }
  }
}
