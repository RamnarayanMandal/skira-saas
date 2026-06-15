import { PrismaClient, User, AuthMethod } from '@prisma/client';
import { OAuthProviderFactory } from './OAuthProviderFactory';
import { OAuthUserProfile, OAuthTokens } from './IOAuthProvider';
import { userService } from '../../../../user/services/user.service';
import { generateTokens } from '../../../../../shared/utils/jwt';
import { authLogger } from '../../../../../lib/logger';

const prisma = new PrismaClient({
  log: ['error'], // Only log errors, disable query logging
});

export interface OAuthSignupRequest {
  provider: string;
  code: string;
  redirectUri: string;
  state?: string;
  codeVerifier?: string;
}

export interface OAuthSigninRequest {
  provider: string;
  code: string;
  redirectUri: string;
  state?: string;
  codeVerifier?: string;
}

export interface OAuthResponse {
  success: boolean;
  message: string;
  user?: any;
  tokens?: {
    accessToken: string;
    refreshToken: string;
  };
  isNewUser?: boolean;
}

export interface OAuthAuthUrlResponse {
  success: boolean;
  message: string;
  data?: {
    authUrl: string;
    state: string;
    provider: string;
  };
}

/**
 * OAuth Service
 *
 * Handles OAuth authentication flows for third-party providers
 */
export class OAuthService {
  private readonly logger = authLogger;

  /**
   * Get authorization URL for OAuth provider
   */
  async getAuthorizationUrl(
    provider: string,
    redirectUri: string,
    scopes?: string[],
  ): Promise<OAuthAuthUrlResponse> {
    try {
      this.logger.info('Getting OAuth authorization URL', {
        metadata: { provider, redirectUri },
      });

      const oauthProvider = OAuthProviderFactory.getProvider(provider);
      const authResult = await oauthProvider.getAuthorizationUrl(redirectUri, scopes);

      this.logger.info('OAuth authorization URL generated', {
        metadata: {
          provider,
          state: authResult.state,
        },
      });

      return {
        success: true,
        message: 'Authorization URL generated successfully',
        data: {
          authUrl: authResult.url,
          state: authResult.state,
          provider,
        },
      };
    } catch (error) {
      this.logger.error('Failed to get OAuth authorization URL', {
        metadata: { provider },
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return {
        success: false,
        message: `Failed to generate authorization URL for ${provider}`,
      };
    }
  }

  /**
   * Handle OAuth signup (create new user or link existing account)
   */
  async handleOAuthSignup(request: OAuthSignupRequest): Promise<OAuthResponse> {
    try {
      this.logger.info('Processing OAuth signup', {
        metadata: {
          provider: request.provider,
          hasCode: !!request.code,
        },
      });

      const oauthProvider = OAuthProviderFactory.getProvider(request.provider);
      const { tokens, profile } = await oauthProvider.exchangeCodeForTokens(
        request.code,
        request.redirectUri,
        request.state,
        request.codeVerifier,
      );

      // Check if user already exists with this email
      let user: User | null = null;
      let isNewUser = false;

      if (profile.email) {
        user = await userService.findByEmail(profile.email);
      }

      if (!user) {
        // Create new user
        const createResult = await this.createOAuthUser(profile, request.provider);
        if (!createResult.success) {
          return {
            success: false,
            message: createResult.message,
          };
        }
        user = createResult.user!;
        isNewUser = true;

        this.logger.info('New OAuth user created', {
          metadata: {
            userId: user.id,
            provider: request.provider,
            email: profile.email,
          },
        });
      } else {
        this.logger.info('Existing user found for OAuth signup', {
          metadata: {
            userId: user.id,
            provider: request.provider,
            email: profile.email,
          },
        });
      }

      // Create or update OAuth account
      await this.createOrUpdateOAuthAccount(user.id, request.provider, profile, tokens);

      // Generate JWT tokens
      const jwtTokens = generateTokens(user.id, profile.email || user.email || user.mobile!);

      // Get user profile
      const userProfile = await userService.getUserProfile(user.id);

      this.logger.info('OAuth signup successful', {
        metadata: {
          userId: user.id,
          provider: request.provider,
          isNewUser,
        },
      });

      return {
        success: true,
        message: isNewUser ? 'Account created successfully' : 'Account linked successfully',
        user: userProfile,
        tokens: jwtTokens,
        isNewUser,
      };
    } catch (error) {
      this.logger.error('OAuth signup failed', {
        metadata: { provider: request.provider },
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return {
        success: false,
        message: `OAuth signup failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  /**
   * Handle OAuth signin
   */
  async handleOAuthSignin(request: OAuthSigninRequest): Promise<OAuthResponse> {
    try {
      this.logger.info('Processing OAuth signin', {
        metadata: {
          provider: request.provider,
          hasCode: !!request.code,
        },
      });

      const oauthProvider = OAuthProviderFactory.getProvider(request.provider);
      const { tokens, profile } = await oauthProvider.exchangeCodeForTokens(
        request.code,
        request.redirectUri,
        request.state,
        request.codeVerifier,
      );

      // Find existing OAuth account
      // TODO: Uncomment after Prisma client regeneration
      const oauthAccount = null; // await prisma.oAuthAccount.findUnique({
      // where: {
      //   provider_providerUserId: {
      //     provider: request.provider,
      //     providerUserId: profile.id,
      //   },
      // },
      // include: {
      //   user: true,
      // },
      // });

      if (!oauthAccount) {
        // Try to find user by email if OAuth account doesn't exist
        if (profile.email) {
          const existingUser = await userService.findByEmail(profile.email);
          if (existingUser) {
            // Link this OAuth account to existing user
            await this.createOrUpdateOAuthAccount(
              existingUser.id,
              request.provider,
              profile,
              tokens,
            );

            // Generate JWT tokens
            const jwtTokens = generateTokens(existingUser.id, profile.email);
            const userProfile = await userService.getUserProfile(existingUser.id);

            this.logger.info('OAuth account linked to existing user', {
              metadata: {
                userId: existingUser.id,
                provider: request.provider,
              },
            });

            return {
              success: true,
              message: 'Signin successful and account linked',
              user: userProfile,
              tokens: jwtTokens,
              isNewUser: false,
            };
          }
        }

        return {
          success: false,
          message: 'No account found. Please sign up first.',
        };
      }

      // Update OAuth account with fresh tokens
      await this.createOrUpdateOAuthAccount(oauthAccount.userId, request.provider, profile, tokens);

      // Check if user account is active
      if (!oauthAccount.user.isActive) {
        return {
          success: false,
          message: 'Account is deactivated',
        };
      }

      // Generate JWT tokens
      const jwtTokens = generateTokens(
        oauthAccount.user.id,
        profile.email || oauthAccount.user.email || oauthAccount.user.mobile!,
      );

      // Get user profile
      const userProfile = await userService.getUserProfile(oauthAccount.user.id);

      this.logger.info('OAuth signin successful', {
        metadata: {
          userId: oauthAccount.user.id,
          provider: request.provider,
        },
      });

      return {
        success: true,
        message: 'Signin successful',
        user: userProfile,
        tokens: jwtTokens,
        isNewUser: false,
      };
    } catch (error) {
      this.logger.error('OAuth signin failed', {
        metadata: { provider: request.provider },
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return {
        success: false,
        message: `OAuth signin failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  /**
   * Create new user from OAuth profile
   */
  private async createOAuthUser(
    profile: OAuthUserProfile,
    provider: string,
  ): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      if (!profile.email) {
        return {
          success: false,
          message: 'Email is required for OAuth registration',
        };
      }

      const authMethod = this.getAuthMethodForProvider(provider);

      const newUser = await prisma.user.create({
        data: {
          email: profile.email,
          fullName: profile.name || `${profile.firstName || ''} ${profile.lastName || ''}`.trim(),
          authMethod,
          isActive: true,
        },
      });

      return {
        success: true,
        message: 'User created successfully',
        user: newUser,
      };
    } catch (error) {
      this.logger.error('Failed to create OAuth user', {
        metadata: { provider },
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return {
        success: false,
        message: 'Failed to create user account',
      };
    }
  }

  /**
   * Create or update OAuth account
   */
  private async createOrUpdateOAuthAccount(
    userId: string,
    provider: string,
    profile: OAuthUserProfile,
    tokens: OAuthTokens,
  ): Promise<void> {
    // TODO: Uncomment after Prisma client regeneration
    // OAuth account creation temporarily disabled
    return;
  }

  /**
   * Get auth method enum for provider
   */
  private getAuthMethodForProvider(provider: string): AuthMethod {
    switch (provider.toLowerCase()) {
      case 'google':
        return AuthMethod.GOOGLE;
      // TODO: Uncomment after Prisma client regeneration
      // case 'linkedin':
      //   return AuthMethod.LINKEDIN;
      // case 'facebook':
      //   return AuthMethod.FACEBOOK;
      // case 'github':
      //   return AuthMethod.GITHUB;
      // case 'microsoft':
      //   return AuthMethod.MICROSOFT;
      // case 'apple':
      //   return AuthMethod.APPLE;
      default:
        return AuthMethod.PASSWORD; // Fallback
    }
  }

  /**
   * Get available OAuth providers
   */
  getAvailableProviders(): string[] {
    return OAuthProviderFactory.getAvailableProviders();
  }

  /**
   * Revoke OAuth tokens for a user
   */
  async revokeOAuthTokens(userId: string, provider: string): Promise<boolean> {
    // TODO: Uncomment after Prisma client regeneration
    // OAuth token revocation temporarily disabled
    return false;
  }
}

// Export singleton instance
export const oauthService = new OAuthService();
