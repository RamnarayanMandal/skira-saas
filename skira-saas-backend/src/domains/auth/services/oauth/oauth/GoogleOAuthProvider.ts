import { BaseOAuthProvider } from './BaseOAuthProvider';
import { OAuthTokens, OAuthUserProfile, OAuthExchangeResult } from './IOAuthProvider';

/**
 * Google OAuth Provider
 *
 * Implements Google OAuth 2.0 authentication flow
 */
export class GoogleOAuthProvider extends BaseOAuthProvider {
  readonly name = 'google';
  protected readonly authorizationEndpoint = 'https://accounts.google.com/o/oauth2/v2/auth';
  protected readonly tokenEndpoint = 'https://oauth2.googleapis.com/token';
  protected readonly userInfoEndpoint = 'https://www.googleapis.com/oauth2/v2/userinfo';
  protected readonly revokeEndpoint = 'https://oauth2.googleapis.com/revoke';

  /**
   * Exchange authorization code for tokens and user profile
   */
  async exchangeCodeForTokens(
    code: string,
    redirectUri: string,
    _state?: string,
    codeVerifier?: string,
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
          code_verifier: codeVerifier,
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
        scope: tokenData.scope,
        tokenType: tokenData.token_type || 'Bearer',
        idToken: tokenData.id_token,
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
        refreshToken: tokenData.refresh_token || refreshToken, // Keep old refresh token if not provided
        expiresAt: this.parseTokenExpiration(tokenData.expires_in),
        scope: tokenData.scope,
        tokenType: tokenData.token_type || 'Bearer',
        idToken: tokenData.id_token,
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
      const response = await this.httpClient.get(this.userInfoEndpoint, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = response.data;

      return {
        id: data.id,
        email: data.email,
        name: data.name,
        firstName: data.given_name,
        lastName: data.family_name,
        avatar: data.picture,
        profileUrl: data.link,
        locale: data.locale,
        verifiedEmail: data.verified_email,
        raw: data,
      };
    } catch (error) {
      throw this.handleOAuthError(error, 'user profile fetch');
    }
  }

  /**
   * Validate Google ID token (optional, for additional security)
   */
  async validateIdToken(idToken: string): Promise<any> {
    try {
      const response = await this.httpClient.get(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`,
      );

      const tokenInfo = response.data;

      // Validate token
      if (tokenInfo.aud !== this.config.clientId) {
        throw new Error('Invalid ID token audience');
      }

      if (tokenInfo.exp < Math.floor(Date.now() / 1000)) {
        throw new Error('ID token has expired');
      }

      return tokenInfo;
    } catch (error) {
      throw this.handleOAuthError(error, 'ID token validation');
    }
  }
}
