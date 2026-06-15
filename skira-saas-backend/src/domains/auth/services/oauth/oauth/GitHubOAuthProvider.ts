import { BaseOAuthProvider } from './BaseOAuthProvider';
import { OAuthTokens, OAuthUserProfile, OAuthExchangeResult } from './IOAuthProvider';

/**
 * GitHub OAuth Provider
 *
 * Implements GitHub OAuth 2.0 authentication flow
 */
export class GitHubOAuthProvider extends BaseOAuthProvider {
  readonly name = 'github';
  protected readonly authorizationEndpoint = 'https://github.com/login/oauth/authorize';
  protected readonly tokenEndpoint = 'https://github.com/login/oauth/access_token';
  protected readonly userInfoEndpoint = 'https://api.github.com/user';
  protected readonly userEmailsEndpoint = 'https://api.github.com/user/emails';
  protected readonly revokeEndpoint = 'https://api.github.com/applications/';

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
          redirect_uri: redirectUri,
        },
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        },
      );

      const tokenData = tokenResponse.data;

      const tokens: OAuthTokens = {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt: this.parseTokenExpiration(tokenData.expires_in),
        scope: tokenData.scope || 'read:user,user:email',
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
  async refreshTokens(_refreshToken: string): Promise<OAuthTokens> {
    // GitHub doesn't support refresh tokens in the standard OAuth flow
    // This method is included for interface compliance but will throw an error
    throw new Error(
      'GitHub OAuth does not support refresh tokens in the standard flow. Use GitHub Apps for refresh token support.',
    );
  }

  /**
   * Get user profile using access token
   */
  async getUserProfile(accessToken: string): Promise<OAuthUserProfile> {
    try {
      // First, get the user profile
      const profileResponse = await this.httpClient.get(this.userInfoEndpoint, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github.v3+json',
          'User-Agent': 'Skira-App',
        },
      });

      const profileData = profileResponse.data;

      // Then, get the user's email addresses
      let primaryEmail = profileData.email;

      try {
        const emailsResponse = await this.httpClient.get(this.userEmailsEndpoint, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/vnd.github.v3+json',
            'User-Agent': 'Skira-App',
          },
        });

        const emails = emailsResponse.data;
        const primaryEmailObj = emails.find((email: any) => email.primary && email.verified);
        if (primaryEmailObj) {
          primaryEmail = primaryEmailObj.email;
        }
      } catch (emailError) {
        // If email fetch fails, use the email from profile
        console.warn('Failed to fetch GitHub emails:', emailError);
      }

      return {
        id: profileData.id.toString(),
        email: primaryEmail,
        name: profileData.name || profileData.login,
        avatar: profileData.avatar_url,
        profileUrl: profileData.html_url,
        raw: {
          ...profileData,
          provider: 'github',
          login: profileData.login,
          bio: profileData.bio,
          location: profileData.location,
          company: profileData.company,
          blog: profileData.blog,
          public_repos: profileData.public_repos,
          followers: profileData.followers,
          following: profileData.following,
        },
      };
    } catch (error) {
      throw this.handleOAuthError(error, 'profile fetch');
    }
  }

  /**
   * Revoke access token
   */
  override async revokeToken(_token: string): Promise<boolean> {
    // GitHub doesn't provide a standard token revocation endpoint
    // The token will expire naturally
    console.warn('GitHub OAuth does not support token revocation in the standard flow');
    return true;
  }
}
