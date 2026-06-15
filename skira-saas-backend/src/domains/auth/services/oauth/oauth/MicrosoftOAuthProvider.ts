import { BaseOAuthProvider } from './BaseOAuthProvider';
import { OAuthTokens, OAuthUserProfile, OAuthExchangeResult } from './IOAuthProvider';

/**
 * Microsoft OAuth Provider
 *
 * Implements Microsoft OAuth 2.0 authentication flow
 */
export class MicrosoftOAuthProvider extends BaseOAuthProvider {
  readonly name = 'microsoft';
  protected readonly authorizationEndpoint =
    'https://login.microsoftonline.com/common/oauth2/v2.0/authorize';
  protected readonly tokenEndpoint = 'https://login.microsoftonline.com/common/oauth2/v2.0/token';
  protected readonly userInfoEndpoint = 'https://graph.microsoft.com/v1.0/me';
  protected readonly revokeEndpoint = 'https://login.microsoftonline.com/common/oauth2/v2.0/logout';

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
          redirect_uri: redirectUri,
          code,
          grant_type: 'authorization_code',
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
        scope: tokenData.scope || 'openid profile email User.Read',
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
        refreshToken: tokenData.refresh_token || refreshToken,
        expiresAt: this.parseTokenExpiration(tokenData.expires_in),
        scope: tokenData.scope || 'openid profile email User.Read',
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
          Accept: 'application/json',
        },
      });

      const profileData = response.data;

      const profile: OAuthUserProfile = {
        id: profileData.id,
        email: profileData.mail || profileData.userPrincipalName,
        name: profileData.displayName,
        firstName: profileData.givenName,
        lastName: profileData.surname,
        raw: {
          ...profileData,
          provider: 'microsoft',
          jobTitle: profileData.jobTitle,
          officeLocation: profileData.officeLocation,
          mobilePhone: profileData.mobilePhone,
          businessPhones: profileData.businessPhones,
        },
      };

      if (profileData.photo) {
        profile.avatar = 'https://graph.microsoft.com/v1.0/me/photo/$value';
      }

      return profile;
    } catch (error) {
      throw this.handleOAuthError(error, 'profile fetch');
    }
  }

  /**
   * Revoke access token
   */
  override async revokeToken(token: string): Promise<boolean> {
    try {
      await this.httpClient.post(`${this.revokeEndpoint}?token=${token}`);
      return true;
    } catch (error) {
      console.error('Failed to revoke Microsoft token:', error);
      return false;
    }
  }
}
