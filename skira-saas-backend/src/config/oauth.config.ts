import { OAuthProviderConfig } from '../domains/auth/services/oauth/oauth/IOAuthProvider';
import { OAuthProviderFactory } from '../domains/auth/services/oauth/oauth/OAuthProviderFactory';
import { systemLogger } from '../lib/logger';

/**
 * OAuth Configuration Management
 *
 * Centralized configuration for OAuth providers with environment-based settings
 */
export interface OAuthConfig {
  enabled: boolean;
  providers: {
    google?: OAuthProviderConfig;
    linkedin?: OAuthProviderConfig;
    facebook?: OAuthProviderConfig;
    github?: OAuthProviderConfig;
    microsoft?: OAuthProviderConfig;
    apple?: OAuthProviderConfig;
  };
}

/**
 * Load OAuth configuration from environment variables
 */
export function loadOAuthConfig(): OAuthConfig {
  const config: OAuthConfig = {
    enabled: process.env['OAUTH_ENABLED'] === 'true',
    providers: {},
  };

  // Google OAuth configuration
  if (process.env['GOOGLE_CLIENT_ID'] && process.env['GOOGLE_CLIENT_SECRET']) {
    config.providers.google = {
      clientId: process.env['GOOGLE_CLIENT_ID'],
      clientSecret: process.env['GOOGLE_CLIENT_SECRET'],
      scopes: process.env['GOOGLE_SCOPES']?.split(',') || ['openid', 'profile', 'email'],
      additionalParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    };
  }

  // LinkedIn OAuth configuration
  if (process.env['LINKEDIN_CLIENT_ID'] && process.env['LINKEDIN_CLIENT_SECRET']) {
    config.providers.linkedin = {
      clientId: process.env['LINKEDIN_CLIENT_ID'],
      clientSecret: process.env['LINKEDIN_CLIENT_SECRET'],
      scopes: process.env['LINKEDIN_SCOPES']?.split(',') || ['openid', 'profile', 'email'],
      additionalParams: {},
    };
  }

  // Facebook OAuth configuration
  if (process.env['FACEBOOK_CLIENT_ID'] && process.env['FACEBOOK_CLIENT_SECRET']) {
    config.providers.facebook = {
      clientId: process.env['FACEBOOK_CLIENT_ID'],
      clientSecret: process.env['FACEBOOK_CLIENT_SECRET'],
      scopes: process.env['FACEBOOK_SCOPES']?.split(',') || ['email', 'public_profile'],
      additionalParams: {},
    };
  }

  // GitHub OAuth configuration
  if (process.env['GITHUB_CLIENT_ID'] && process.env['GITHUB_CLIENT_SECRET']) {
    config.providers.github = {
      clientId: process.env['GITHUB_CLIENT_ID'],
      clientSecret: process.env['GITHUB_CLIENT_SECRET'],
      scopes: process.env['GITHUB_SCOPES']?.split(',') || ['read:user', 'user:email'],
      additionalParams: {},
    };
  }

  // Microsoft OAuth configuration
  if (process.env['MICROSOFT_CLIENT_ID'] && process.env['MICROSOFT_CLIENT_SECRET']) {
    config.providers.microsoft = {
      clientId: process.env['MICROSOFT_CLIENT_ID'],
      clientSecret: process.env['MICROSOFT_CLIENT_SECRET'],
      scopes: process.env['MICROSOFT_SCOPES']?.split(',') || [
        'openid',
        'profile',
        'email',
        'User.Read',
      ],
      additionalParams: {},
    };
  }

  // Apple OAuth configuration
  if (process.env['APPLE_CLIENT_ID'] && process.env['APPLE_CLIENT_SECRET']) {
    config.providers.apple = {
      clientId: process.env['APPLE_CLIENT_ID'],
      clientSecret: process.env['APPLE_CLIENT_SECRET'],
      scopes: process.env['APPLE_SCOPES']?.split(',') || ['name', 'email'],
      additionalParams: {},
    };
  }

  return config;
}

/**
 * Initialize OAuth providers with loaded configuration
 */
export function initializeOAuthProviders(): void {
  try {
    const config = loadOAuthConfig();

    if (!config.enabled) {
      systemLogger.info('OAuth authentication is disabled', {
        event: 'oauth_disabled',
      });
      return;
    }

    // Validate and initialize providers
    const validProviders: Record<string, OAuthProviderConfig> = {};

    // Validate Google configuration
    if (config.providers['google']) {
      if (OAuthProviderFactory.validateConfig('google', config.providers['google'])) {
        validProviders['google'] = config.providers['google'];
        systemLogger.info('Google OAuth provider configured', {
          event: 'oauth_provider_configured',
          provider: 'google',
        });
      } else {
        systemLogger.warn('Google OAuth configuration is invalid', {
          event: 'oauth_config_invalid',
          provider: 'google',
        });
      }
    }

    // Validate LinkedIn configuration
    if (config.providers['linkedin']) {
      if (OAuthProviderFactory.validateConfig('linkedin', config.providers['linkedin'])) {
        validProviders['linkedin'] = config.providers['linkedin'];
        systemLogger.info('LinkedIn OAuth provider configured', {
          event: 'oauth_provider_configured',
          provider: 'linkedin',
        });
      } else {
        systemLogger.warn('LinkedIn OAuth configuration is invalid', {
          event: 'oauth_config_invalid',
          provider: 'linkedin',
        });
      }
    }

    // Validate Facebook configuration
    if (config.providers['facebook']) {
      if (OAuthProviderFactory.validateConfig('facebook', config.providers['facebook'])) {
        validProviders['facebook'] = config.providers['facebook'];
        systemLogger.info('Facebook OAuth provider configured', {
          event: 'oauth_provider_configured',
          provider: 'facebook',
        });
      } else {
        systemLogger.warn('Facebook OAuth configuration is invalid', {
          event: 'oauth_config_invalid',
          provider: 'facebook',
        });
      }
    }

    // Validate GitHub configuration
    if (config.providers['github']) {
      if (OAuthProviderFactory.validateConfig('github', config.providers['github'])) {
        validProviders['github'] = config.providers['github'];
        systemLogger.info('GitHub OAuth provider configured', {
          event: 'oauth_provider_configured',
          provider: 'github',
        });
      } else {
        systemLogger.warn('GitHub OAuth configuration is invalid', {
          event: 'oauth_config_invalid',
          provider: 'github',
        });
      }
    }

    // Validate Microsoft configuration
    if (config.providers['microsoft']) {
      if (OAuthProviderFactory.validateConfig('microsoft', config.providers['microsoft'])) {
        validProviders['microsoft'] = config.providers['microsoft'];
        systemLogger.info('Microsoft OAuth provider configured', {
          event: 'oauth_provider_configured',
          provider: 'microsoft',
        });
      } else {
        systemLogger.warn('Microsoft OAuth configuration is invalid', {
          event: 'oauth_config_invalid',
          provider: 'microsoft',
        });
      }
    }

    // Validate Apple configuration
    if (config.providers['apple']) {
      if (OAuthProviderFactory.validateConfig('apple', config.providers['apple'])) {
        validProviders['apple'] = config.providers['apple'];
        systemLogger.info('Apple OAuth provider configured', {
          event: 'oauth_provider_configured',
          provider: 'apple',
        });
      } else {
        systemLogger.warn('Apple OAuth configuration is invalid', {
          event: 'oauth_config_invalid',
          provider: 'apple',
        });
      }
    }

    // Initialize the factory with valid providers
    OAuthProviderFactory.initialize(validProviders);

    const providerCount = Object.keys(validProviders).length;
    systemLogger.info('OAuth authentication initialized', {
      event: 'oauth_initialized',
      providerCount,
    });

    if (providerCount === 0) {
      systemLogger.warn('No OAuth providers are configured', {
        event: 'oauth_no_providers',
        message: 'OAuth endpoints will not be available',
      });
    }
  } catch (error) {
    systemLogger.error('Failed to initialize OAuth providers', error, {
      event: 'oauth_initialization_failed',
    });
    throw error;
  }
}

/**
 * Get OAuth configuration for development/testing
 */
export function getOAuthConfigTemplate(): Record<string, string> {
  return {
    // OAuth General Settings
    OAUTH_ENABLED: 'true',

    // Google OAuth Settings
    GOOGLE_CLIENT_ID: 'your-google-client-id.googleusercontent.com',
    GOOGLE_CLIENT_SECRET: 'your-google-client-secret',
    GOOGLE_SCOPES: 'openid,profile,email',

    // LinkedIn OAuth Settings
    LINKEDIN_CLIENT_ID: 'your-linkedin-client-id',
    LINKEDIN_CLIENT_SECRET: 'your-linkedin-client-secret',
    LINKEDIN_SCOPES: 'openid,profile,email',

    // Facebook OAuth Settings
    FACEBOOK_CLIENT_ID: 'your-facebook-client-id',
    FACEBOOK_CLIENT_SECRET: 'your-facebook-client-secret',
    FACEBOOK_SCOPES: 'email,public_profile',

    // GitHub OAuth Settings
    GITHUB_CLIENT_ID: 'your-github-client-id',
    GITHUB_CLIENT_SECRET: 'your-github-client-secret',
    GITHUB_SCOPES: 'read:user,user:email',

    // Microsoft OAuth Settings
    MICROSOFT_CLIENT_ID: 'your-microsoft-client-id',
    MICROSOFT_CLIENT_SECRET: 'your-microsoft-client-secret',
    MICROSOFT_SCOPES: 'openid,profile,email,User.Read',

    // Apple OAuth Settings
    APPLE_CLIENT_ID: 'your-apple-client-id',
    APPLE_CLIENT_SECRET: 'your-apple-client-secret',
    APPLE_SCOPES: 'name,email',
  };
}

/**
 * Validate OAuth environment configuration
 */
export function validateOAuthEnv(): { valid: boolean; missing: string[]; warnings: string[] } {
  const missing: string[] = [];
  const warnings: string[] = [];

  // Check if OAuth is enabled
  if (process.env['OAUTH_ENABLED'] !== 'true') {
    warnings.push('OAuth is disabled (OAUTH_ENABLED != true)');
  }

  // Check Google configuration
  if (process.env['GOOGLE_CLIENT_ID'] || process.env['GOOGLE_CLIENT_SECRET']) {
    if (!process.env['GOOGLE_CLIENT_ID']) {
      missing.push('GOOGLE_CLIENT_ID');
    }
    if (!process.env['GOOGLE_CLIENT_SECRET']) {
      missing.push('GOOGLE_CLIENT_SECRET');
    }
  } else {
    warnings.push(
      'Google OAuth not configured (missing GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET)',
    );
  }

  // Check LinkedIn configuration
  if (process.env['LINKEDIN_CLIENT_ID'] || process.env['LINKEDIN_CLIENT_SECRET']) {
    if (!process.env['LINKEDIN_CLIENT_ID']) {
      missing.push('LINKEDIN_CLIENT_ID');
    }
    if (!process.env['LINKEDIN_CLIENT_SECRET']) {
      missing.push('LINKEDIN_CLIENT_SECRET');
    }
  } else {
    warnings.push(
      'LinkedIn OAuth not configured (missing LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET)',
    );
  }

  // Check Facebook configuration
  if (process.env['FACEBOOK_CLIENT_ID'] || process.env['FACEBOOK_CLIENT_SECRET']) {
    if (!process.env['FACEBOOK_CLIENT_ID']) {
      missing.push('FACEBOOK_CLIENT_ID');
    }
    if (!process.env['FACEBOOK_CLIENT_SECRET']) {
      missing.push('FACEBOOK_CLIENT_SECRET');
    }
  } else {
    warnings.push(
      'Facebook OAuth not configured (missing FACEBOOK_CLIENT_ID and FACEBOOK_CLIENT_SECRET)',
    );
  }

  // Check GitHub configuration
  if (process.env['GITHUB_CLIENT_ID'] || process.env['GITHUB_CLIENT_SECRET']) {
    if (!process.env['GITHUB_CLIENT_ID']) {
      missing.push('GITHUB_CLIENT_ID');
    }
    if (!process.env['GITHUB_CLIENT_SECRET']) {
      missing.push('GITHUB_CLIENT_SECRET');
    }
  } else {
    warnings.push(
      'GitHub OAuth not configured (missing GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET)',
    );
  }

  // Check Microsoft configuration
  if (process.env['MICROSOFT_CLIENT_ID'] || process.env['MICROSOFT_CLIENT_SECRET']) {
    if (!process.env['MICROSOFT_CLIENT_ID']) {
      missing.push('MICROSOFT_CLIENT_ID');
    }
    if (!process.env['MICROSOFT_CLIENT_SECRET']) {
      missing.push('MICROSOFT_CLIENT_SECRET');
    }
  } else {
    warnings.push(
      'Microsoft OAuth not configured (missing MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET)',
    );
  }

  // Check Apple configuration
  if (process.env['APPLE_CLIENT_ID'] || process.env['APPLE_CLIENT_SECRET']) {
    if (!process.env['APPLE_CLIENT_ID']) {
      missing.push('APPLE_CLIENT_ID');
    }
    if (!process.env['APPLE_CLIENT_SECRET']) {
      missing.push('APPLE_CLIENT_SECRET');
    }
  } else {
    warnings.push('Apple OAuth not configured (missing APPLE_CLIENT_ID and APPLE_CLIENT_SECRET)');
  }

  return {
    valid: missing.length === 0,
    missing,
    warnings,
  };
}

/**
 * Print OAuth configuration status
 */
export function printOAuthStatus(): void {
  const validation = validateOAuthEnv();
  const config = loadOAuthConfig();

  systemLogger.info('OAuth Configuration Status', {
    event: 'oauth_status_check',
    oauthEnabled: config.enabled,
    metadata: {
      providers: {
        google: !!config.providers['google'],
        linkedin: !!config.providers['linkedin'],
        facebook: !!config.providers['facebook'],
        github: !!config.providers['github'],
        microsoft: !!config.providers['microsoft'],
        apple: !!config.providers['apple'],
      },
      validation: {
        valid: validation.valid,
        missingCount: validation.missing.length,
        warningsCount: validation.warnings.length,
      },
    },
  });

  if (validation.missing.length > 0) {
    systemLogger.warn('Missing OAuth environment variables', {
      event: 'oauth_missing_variables',
      missingVariables: validation.missing,
    });
  }

  if (validation.warnings.length > 0) {
    systemLogger.warn('OAuth configuration warnings', {
      event: 'oauth_configuration_warnings',
      warnings: validation.warnings,
    });
  }
}
