import { IOAuthProvider, OAuthProviderConfig } from './IOAuthProvider';
import { GoogleOAuthProvider } from './GoogleOAuthProvider';
import { LinkedInOAuthProvider } from './LinkedInOAuthProvider';
import { FacebookOAuthProvider } from './FacebookOAuthProvider';
import { GitHubOAuthProvider } from './GitHubOAuthProvider';
import { MicrosoftOAuthProvider } from './MicrosoftOAuthProvider';
import { AppleOAuthProvider } from './AppleOAuthProvider';
import { authLogger } from '../../../../../lib/logger';

/**
 * OAuth Provider Factory
 *
 * Centralized factory for creating and managing OAuth providers.
 * This makes it easy to add new providers in the future.
 */
export class OAuthProviderFactory {
  private static providers: Map<string, IOAuthProvider> = new Map();

  /**
   * Supported OAuth providers
   */
  public static readonly SUPPORTED_PROVIDERS = {
    GOOGLE: 'google',
    LINKEDIN: 'linkedin',
    FACEBOOK: 'facebook',
    GITHUB: 'github',
    MICROSOFT: 'microsoft',
    APPLE: 'apple',
  } as const;

  /**
   * Initialize all OAuth providers with their configurations
   */
  public static initialize(configs: Record<string, OAuthProviderConfig>): void {
    // Clear existing providers
    this.providers.clear();

    // Initialize Google provider
    if (configs['google']) {
      this.providers.set(
        this.SUPPORTED_PROVIDERS.GOOGLE,
        new GoogleOAuthProvider(configs['google']),
      );
    }

    // Initialize LinkedIn provider
    if (configs['linkedin']) {
      this.providers.set(
        this.SUPPORTED_PROVIDERS.LINKEDIN,
        new LinkedInOAuthProvider(configs['linkedin']),
      );
    }

    // Initialize Facebook provider
    if (configs['facebook']) {
      this.providers.set(
        this.SUPPORTED_PROVIDERS.FACEBOOK,
        new FacebookOAuthProvider(configs['facebook']),
      );
    }

    // Initialize GitHub provider
    if (configs['github']) {
      this.providers.set(
        this.SUPPORTED_PROVIDERS.GITHUB,
        new GitHubOAuthProvider(configs['github']),
      );
    }

    // Initialize Microsoft provider
    if (configs['microsoft']) {
      this.providers.set(
        this.SUPPORTED_PROVIDERS.MICROSOFT,
        new MicrosoftOAuthProvider(configs['microsoft']),
      );
    }

    // Initialize Apple provider
    if (configs['apple']) {
      this.providers.set(this.SUPPORTED_PROVIDERS.APPLE, new AppleOAuthProvider(configs['apple']));
    }

    // Log initialized providers
    const initializedProviders = Array.from(this.providers.keys());
    authLogger.info('OAuth providers initialized', {
      providers: initializedProviders,
    });
  }

  /**
   * Get OAuth provider by name
   */
  public static getProvider(providerName: string): IOAuthProvider {
    const provider = this.providers.get(providerName.toLowerCase());

    if (!provider) {
      throw new Error(`OAuth provider '${providerName}' not found or not configured`);
    }

    return provider;
  }

  /**
   * Get all available providers
   */
  public static getAvailableProviders(): string[] {
    return Array.from(this.providers.keys());
  }

  /**
   * Check if a provider is available
   */
  public static isProviderAvailable(providerName: string): boolean {
    return this.providers.has(providerName.toLowerCase());
  }

  /**
   * Get provider configuration requirements
   */
  public static getProviderRequirements(): Record<string, string[]> {
    return {
      [this.SUPPORTED_PROVIDERS.GOOGLE]: [
        'clientId',
        'clientSecret',
        'scopes: ["openid", "profile", "email"]',
      ],
      [this.SUPPORTED_PROVIDERS.LINKEDIN]: [
        'clientId',
        'clientSecret',
        'scopes: ["openid", "profile", "email"]',
      ],
      [this.SUPPORTED_PROVIDERS.FACEBOOK]: [
        'clientId',
        'clientSecret',
        'scopes: ["email", "public_profile"]',
      ],
      [this.SUPPORTED_PROVIDERS.GITHUB]: [
        'clientId',
        'clientSecret',
        'scopes: ["read:user", "user:email"]',
      ],
      [this.SUPPORTED_PROVIDERS.MICROSOFT]: [
        'clientId',
        'clientSecret',
        'scopes: ["openid", "profile", "email", "User.Read"]',
      ],
      [this.SUPPORTED_PROVIDERS.APPLE]: ['clientId', 'clientSecret', 'scopes: ["name", "email"]'],
    };
  }

  /**
   * Validate provider configuration
   */
  public static validateConfig(providerName: string, config: OAuthProviderConfig): boolean {
    if (!config.clientId || !config.clientSecret) {
      return false;
    }

    // Provider-specific validation
    switch (providerName.toLowerCase()) {
      case this.SUPPORTED_PROVIDERS.GOOGLE:
        return this.validateGoogleConfig(config);
      case this.SUPPORTED_PROVIDERS.LINKEDIN:
        return this.validateLinkedInConfig(config);
      case this.SUPPORTED_PROVIDERS.FACEBOOK:
        return this.validateFacebookConfig(config);
      case this.SUPPORTED_PROVIDERS.GITHUB:
        return this.validateGitHubConfig(config);
      case this.SUPPORTED_PROVIDERS.MICROSOFT:
        return this.validateMicrosoftConfig(config);
      case this.SUPPORTED_PROVIDERS.APPLE:
        return this.validateAppleConfig(config);
      default:
        return true;
    }
  }

  /**
   * Validate Google OAuth configuration
   */
  private static validateGoogleConfig(config: OAuthProviderConfig): boolean {
    const requiredScopes = ['openid', 'profile', 'email'];
    return requiredScopes.every(scope => config.scopes.includes(scope));
  }

  /**
   * Validate LinkedIn OAuth configuration
   */
  private static validateLinkedInConfig(config: OAuthProviderConfig): boolean {
    const requiredScopes = ['openid', 'profile', 'email'];
    return requiredScopes.every(scope => config.scopes.includes(scope));
  }

  /**
   * Validate Facebook OAuth configuration
   */
  private static validateFacebookConfig(config: OAuthProviderConfig): boolean {
    const requiredScopes = ['email', 'public_profile'];
    return requiredScopes.every(scope => config.scopes.includes(scope));
  }

  /**
   * Validate GitHub OAuth configuration
   */
  private static validateGitHubConfig(config: OAuthProviderConfig): boolean {
    const requiredScopes = ['read:user', 'user:email'];
    return requiredScopes.every(scope => config.scopes.includes(scope));
  }

  /**
   * Validate Microsoft OAuth configuration
   */
  private static validateMicrosoftConfig(config: OAuthProviderConfig): boolean {
    const requiredScopes = ['openid', 'profile', 'email', 'User.Read'];
    return requiredScopes.every(scope => config.scopes.includes(scope));
  }

  /**
   * Validate Apple OAuth configuration
   */
  private static validateAppleConfig(config: OAuthProviderConfig): boolean {
    const requiredScopes = ['name', 'email'];
    return requiredScopes.every(scope => config.scopes.includes(scope));
  }

  /**
   * Get default scopes for a provider
   */
  public static getDefaultScopes(providerName: string): string[] {
    switch (providerName.toLowerCase()) {
      case this.SUPPORTED_PROVIDERS.GOOGLE:
        return ['openid', 'profile', 'email'];
      case this.SUPPORTED_PROVIDERS.LINKEDIN:
        return ['openid', 'profile', 'email'];
      case this.SUPPORTED_PROVIDERS.FACEBOOK:
        return ['email', 'public_profile'];
      case this.SUPPORTED_PROVIDERS.GITHUB:
        return ['read:user', 'user:email'];
      case this.SUPPORTED_PROVIDERS.MICROSOFT:
        return ['openid', 'profile', 'email', 'User.Read'];
      case this.SUPPORTED_PROVIDERS.APPLE:
        return ['name', 'email'];
      default:
        return ['profile', 'email'];
    }
  }

  /**
   * Create a provider instance dynamically (for testing or custom configs)
   */
  public static createProvider(providerName: string, config: OAuthProviderConfig): IOAuthProvider {
    if (!this.validateConfig(providerName, config)) {
      throw new Error(`Invalid configuration for OAuth provider '${providerName}'`);
    }

    switch (providerName.toLowerCase()) {
      case this.SUPPORTED_PROVIDERS.GOOGLE:
        return new GoogleOAuthProvider(config);
      case this.SUPPORTED_PROVIDERS.LINKEDIN:
        return new LinkedInOAuthProvider(config);
      case this.SUPPORTED_PROVIDERS.FACEBOOK:
        return new FacebookOAuthProvider(config);
      case this.SUPPORTED_PROVIDERS.GITHUB:
        return new GitHubOAuthProvider(config);
      case this.SUPPORTED_PROVIDERS.MICROSOFT:
        return new MicrosoftOAuthProvider(config);
      case this.SUPPORTED_PROVIDERS.APPLE:
        return new AppleOAuthProvider(config);
      default:
        throw new Error(`Unsupported OAuth provider '${providerName}'`);
    }
  }
}
