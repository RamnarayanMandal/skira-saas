import { BaseOAuthProvider } from './BaseOAuthProvider';
import { OAuthTokens, OAuthUserProfile, OAuthExchangeResult } from './IOAuthProvider';

/**
 * LinkedIn OAuth Provider
 *
 * Implements LinkedIn OAuth 2.0 authentication flow
 */
export class LinkedInOAuthProvider extends BaseOAuthProvider {
  readonly name = 'linkedin';
  protected readonly authorizationEndpoint = 'https://www.linkedin.com/oauth/v2/authorization';
  protected readonly tokenEndpoint = 'https://www.linkedin.com/oauth/v2/accessToken';
  protected readonly userInfoEndpoint = 'https://api.linkedin.com/v2/userinfo';
  protected readonly profileEndpoint = 'https://api.linkedin.com/v2/people/~';
  protected readonly revokeEndpoint = 'https://www.linkedin.com/oauth/v2/revoke';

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
          grant_type: 'authorization_code',
          code,
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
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
        scope: tokenData.scope,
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
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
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
        scope: tokenData.scope,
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
      // Use the new userinfo endpoint (preferred)
      const response = await this.httpClient.get(this.userInfoEndpoint, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = response.data;

      return {
        id: data.sub,
        email: data.email,
        name: data.name,
        firstName: data.given_name,
        lastName: data.family_name,
        avatar: data.picture,
        profileUrl: data.profile,
        locale: data.locale,
        verifiedEmail: data.email_verified,
        raw: data,
      };
    } catch (error) {
      // Fallback to legacy profile endpoint if userinfo fails
      try {
        const fallbackResponse = await this.getLegacyProfile(accessToken);
        return fallbackResponse;
      } catch (fallbackError) {
        throw this.handleOAuthError(error, 'user profile fetch');
      }
    }
  }

  /**
   * Get user profile using legacy LinkedIn API (fallback)
   */
  private async getLegacyProfile(accessToken: string): Promise<OAuthUserProfile> {
    try {
      // Get basic profile
      const profileResponse = await this.httpClient.get(
        `${this.profileEndpoint}?projection=(id,firstName,lastName,profilePicture(displayImage~:playableStreams))`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      // Get email address (requires separate API call)
      const emailResponse = await this.httpClient.get(
        'https://api.linkedin.com/v2/emailAddress?q=members&projection=(elements*(handle~))',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const profileData = profileResponse.data;
      const emailData = emailResponse.data;

      // Extract profile picture URL
      let avatar = '';
      if (profileData.profilePicture?.displayImage?.elements?.length > 0) {
        const pictures = profileData.profilePicture.displayImage.elements;
        avatar = pictures[pictures.length - 1]?.identifiers?.[0]?.identifier || '';
      }

      // Extract email
      const email = emailData.elements?.[0]?.handle?.emailAddress || '';

      // Construct full name
      const firstName = profileData.firstName?.localized?.en_US || '';
      const lastName = profileData.lastName?.localized?.en_US || '';
      const name = `${firstName} ${lastName}`.trim();

      return {
        id: profileData.id,
        email,
        name,
        firstName,
        lastName,
        avatar,
        profileUrl: `https://www.linkedin.com/in/${profileData.id}`,
        verifiedEmail: true, // LinkedIn email is always verified
        raw: { profile: profileData, email: emailData },
      };
    } catch (error) {
      throw this.handleOAuthError(error, 'legacy profile fetch');
    }
  }
}
