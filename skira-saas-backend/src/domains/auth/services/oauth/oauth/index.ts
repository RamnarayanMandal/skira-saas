/**
 * OAuth Authentication Module
 *
 * Central export point for OAuth functionality
 */

// Core interfaces and types
export type {
  IOAuthProvider,
  OAuthUserProfile,
  OAuthTokens,
  OAuthAuthorizationUrl,
  OAuthExchangeResult,
  OAuthProviderConfig,
} from './IOAuthProvider';

// Provider implementations
export { GoogleOAuthProvider } from './GoogleOAuthProvider';
export { LinkedInOAuthProvider } from './LinkedInOAuthProvider';
export { FacebookOAuthProvider } from './FacebookOAuthProvider';
export { GitHubOAuthProvider } from './GitHubOAuthProvider';
export { MicrosoftOAuthProvider } from './MicrosoftOAuthProvider';
export { AppleOAuthProvider } from './AppleOAuthProvider';

// Provider factory and service
export { OAuthProviderFactory } from './OAuthProviderFactory';
// export { OAuthService, oauthService } from './OAuthService';

// Service types
// export type {
//   OAuthSignupRequest,
//   OAuthSigninRequest,
//   OAuthResponse,
//   OAuthAuthUrlResponse,
// } from './OAuthService';

// Configuration and initialization
export {
  loadOAuthConfig,
  initializeOAuthProviders,
  validateOAuthEnv,
  printOAuthStatus,
  getOAuthConfigTemplate,
} from '../../../../../config/oauth.config';

// Import for internal use
import { OAuthProviderFactory } from './OAuthProviderFactory';

/**
 * Initialize OAuth system
 * Call this during application startup
 */
export function initializeOAuth(): void {
  const { initializeOAuthProviders } = require('../../../../../config/oauth.config');
  initializeOAuthProviders();
}

/**
 * Check if OAuth is available
 */
export function isOAuthAvailable(): boolean {
  return OAuthProviderFactory.getAvailableProviders().length > 0;
}

/**
 * Get OAuth provider names
 */
export function getOAuthProviders(): string[] {
  return OAuthProviderFactory.getAvailableProviders();
}

/**
 * Check if specific provider is available
 */
export function isProviderAvailable(provider: string): boolean {
  return OAuthProviderFactory.isProviderAvailable(provider);
}
