/**
 * Environment Configuration Manager
 * Centralized configuration management with type safety and validation
 */

export type Environment = 'development' | 'staging' | 'production';
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

// Environment variable validation and parsing utilities
class EnvironmentConfig {
  private static instance: EnvironmentConfig;
  private config: Record<string, unknown> = {};

  private constructor() {
    this.loadConfiguration();
    this.validateConfiguration();
  }

  public static getInstance(): EnvironmentConfig {
    if (!EnvironmentConfig.instance) {
      EnvironmentConfig.instance = new EnvironmentConfig();
    }
    return EnvironmentConfig.instance;
  }

  private loadConfiguration(): void {
    this.config = {
      // Application Configuration
      app: {
        name: this.getString('VITE_APP_NAME', 'Skira Enterprise'),
        version: this.getString('VITE_APP_VERSION', '1.0.0'),
        environment: this.getString('VITE_APP_ENV', 'development') as Environment,
        description: this.getString('VITE_APP_DESCRIPTION', 'Enterprise API Management Platform'),
      },

      // SEO Configuration
      seo: {
        title: this.getString('VITE_SEO_TITLE', 'Skira Enterprise - API Management Platform'),
        description: this.getString(
          'VITE_SEO_DESCRIPTION',
          'Powerful enterprise API management platform with real-time analytics, comprehensive security, and seamless integration capabilities.'
        ),
        keywords: this.getString(
          'VITE_SEO_KEYWORDS',
          'API management, enterprise software, real-time analytics, API gateway, webhook management'
        ),
        author: this.getString('VITE_SEO_AUTHOR', 'Skira Enterprise'),
        siteUrl: this.getString('VITE_SEO_SITE_URL', 'https://app.skira.com'),
        image: this.getString('VITE_SEO_IMAGE', 'https://app.skira.com/og-image.png'),
        twitterHandle: this.getString('VITE_SEO_TWITTER_HANDLE', '@SkiraEnterprise'),
      },

      // API Configuration
      api: {
        baseUrl: import.meta.env.DEV ? '' : this.getString('VITE_API_BASE_URL', ''), // Force empty for proxy in development
        version: this.getString('VITE_API_VERSION', 'v1'),
        timeout: this.getNumber('VITE_API_TIMEOUT', 60000), // Set to 60 seconds (1 minute)
        retryAttempts: this.getNumber('VITE_API_RETRY_ATTEMPTS', 3),
        retryDelay: this.getNumber('VITE_API_RETRY_DELAY', 1000),
      },

      // Authentication Configuration
      auth: {
        apiUrl: this.getString('VITE_AUTH_API_URL', '/auth'),
        tokenKey: this.getString('VITE_AUTH_TOKEN_KEY', 'skira_auth_token'),
        refreshTokenKey: this.getString('VITE_AUTH_REFRESH_TOKEN_KEY', 'skira_refresh_token'),
        tokenExpiry: this.getNumber('VITE_AUTH_TOKEN_EXPIRY', 3600000),
      },

      // WebSocket Configuration
      websocket: {
        url: this.getString('VITE_WS_URL', 'ws://localhost:3000/ws'),
        reconnectAttempts: this.getNumber('VITE_WS_RECONNECT_ATTEMPTS', 5),
        reconnectDelay: this.getNumber('VITE_WS_RECONNECT_DELAY', 1000),
        heartbeatInterval: this.getNumber('VITE_WS_HEARTBEAT_INTERVAL', 30000),
      },

      // Feature Flags
      features: {
        realTimeUpdates: this.getBoolean('VITE_FEATURE_REAL_TIME_UPDATES', true),
        analyticsDashboard: this.getBoolean('VITE_FEATURE_ANALYTICS_DASHBOARD', true),
        webhookManagement: this.getBoolean('VITE_FEATURE_WEBHOOK_MANAGEMENT', true),
        actionAutomation: this.getBoolean('VITE_FEATURE_ACTION_AUTOMATION', true),
        apiDocumentation: this.getBoolean('VITE_FEATURE_API_DOCUMENTATION', true),
        socialLogin: this.getBoolean('VITE_FEATURE_SOCIAL_LOGIN', true),
        otpAuthentication: this.getBoolean('VITE_FEATURE_OTP_AUTHENTICATION', true),
        multiFactorAuth: this.getBoolean('VITE_FEATURE_MULTI_FACTOR_AUTH', false),
        sso: this.getBoolean('VITE_FEATURE_SSO', false),
        darkMode: this.getBoolean('VITE_FEATURE_DARK_MODE', true),
        notifications: this.getBoolean('VITE_FEATURE_NOTIFICATIONS', true),
        exportData: this.getBoolean('VITE_FEATURE_EXPORT_DATA', true),
        customThemes: this.getBoolean('VITE_FEATURE_CUSTOM_THEMES', false),
        advancedFiltering: this.getBoolean('VITE_FEATURE_ADVANCED_FILTERING', true),
        paymentGateway: this.getBoolean('VITE_FEATURE_PAYMENT_GATEWAY', true),
      },

      // Payment Configuration (Razorpay for India)
      payment: {
        provider: 'razorpay',
        razorpay: {
          keyId: this.getString('VITE_RAZORPAY_KEY_ID', ''),
          themeColor: this.getString('VITE_RAZORPAY_THEME_COLOR', '#000000'),
        },
        currency: this.getString('VITE_PAYMENT_CURRENCY', 'INR'),
        gstRate: this.getNumber('VITE_GST_RATE', 18),
        minAmount: this.getNumber('VITE_MIN_PAYMENT_AMOUNT', 100), // ₹1 in paise
        maxAmount: this.getNumber('VITE_MAX_PAYMENT_AMOUNT', 15000000), // ₹1.5L in paise
      },

      // Third-party Integrations
      integrations: {
        posthog: {
          apiKey: this.getString('VITE_POSTHOG_API_KEY', ''),
          host: this.getString('VITE_POSTHOG_HOST', 'https://app.posthog.com'),
        },
        sentry: {
          dsn: this.getString('VITE_SENTRY_DSN', ''),
        },
        analytics: {
          googleAnalyticsId: this.getString('VITE_GOOGLE_ANALYTICS_ID', ''),
        },
        social: {
          googleClientId: this.getString('VITE_GOOGLE_CLIENT_ID', ''),
          githubClientId: this.getString('VITE_GITHUB_CLIENT_ID', ''),
          microsoftClientId: this.getString('VITE_MICROSOFT_CLIENT_ID', ''),
          appleClientId: this.getString('VITE_APPLE_CLIENT_ID', ''),
        },
      },

      // Development Configuration
      development: {
        enableHotReload: this.getBoolean('VITE_DEV_ENABLE_HOT_RELOAD', true),
        enableSourceMaps: this.getBoolean('VITE_DEV_ENABLE_SOURCE_MAPS', true),
        enableDebugging: this.getBoolean('VITE_DEV_ENABLE_DEBUGGING', true),
      },

      // Logging Configuration
      logging: {
        level: this.getString('VITE_LOG_LEVEL', 'info') as LogLevel,
        apiRequests: this.getBoolean('VITE_LOG_API_REQUESTS', true),
        apiResponses: this.getBoolean('VITE_LOG_API_RESPONSES', false),
        websocketEvents: this.getBoolean('VITE_LOG_WEBSOCKET_EVENTS', true),
        componentRenders: this.getBoolean('VITE_LOG_COMPONENT_RENDERS', false),
      },

      // Performance Configuration
      performance: {
        monitoring: this.getBoolean('VITE_PERFORMANCE_MONITORING', true),
        bundleAnalyzer: this.getBoolean('VITE_BUNDLE_ANALYZER', false),
        memoryProfiling: this.getBoolean('VITE_MEMORY_PROFILING', false),
        cacheDuration: this.getNumber('VITE_CACHE_DURATION', 300000),
        cacheSizeLimit: this.getNumber('VITE_CACHE_SIZE_LIMIT', 50),
      },

      // Security Configuration
      security: {
        csrfProtection: this.getBoolean('VITE_SECURITY_CSRF_PROTECTION', true),
        xssProtection: this.getBoolean('VITE_SECURITY_XSS_PROTECTION', true),
        contentSecurityPolicy: this.getBoolean('VITE_SECURITY_CONTENT_SECURITY_POLICY', true),
        rateLimiting: this.getBoolean('VITE_SECURITY_RATE_LIMITING', true),
      },

      // UI/UX Configuration
      ui: {
        defaultTheme: this.getString('VITE_DEFAULT_THEME', 'light'),
        themePersistence: this.getString('VITE_THEME_PERSISTENCE', 'localStorage'),
        defaultLocale: this.getString('VITE_DEFAULT_LOCALE', 'en-US'),
        animationsEnabled: this.getBoolean('VITE_ANIMATIONS_ENABLED', true),
        transitionDuration: this.getNumber('VITE_TRANSITION_DURATION', 300),
        defaultPageSize: this.getNumber('VITE_DEFAULT_PAGE_SIZE', 20),
        maxPageSize: this.getNumber('VITE_MAX_PAGE_SIZE', 100),
      },
    };
  }

  private validateConfiguration(): void {
    const environment = this.get('app.environment') as Environment;

    if (!['development', 'staging', 'production'].includes(environment)) {
      console.warn(`Invalid environment: ${environment}. Defaulting to development.`);
      (this.config.app as Record<string, unknown>).environment = 'development';
    }

    // Validate API URLs
    const apiUrl = this.get('api.baseUrl') as string;
    if (!this.isValidUrl(apiUrl)) {
      console.warn(`Invalid API URL: ${apiUrl}`);
    }

    // Validate WebSocket URL
    const wsUrl = this.get('websocket.url') as string;
    if (!this.isValidWebSocketUrl(wsUrl)) {
      console.warn(`Invalid WebSocket URL: ${wsUrl}`);
    }
  }

  private getString(key: string, defaultValue: string): string {
    return import.meta.env[key] ?? defaultValue;
  }

  private getNumber(key: string, defaultValue: number): number {
    const value = import.meta.env[key];
    return value ? parseInt(value, 10) : defaultValue;
  }

  private getBoolean(key: string, defaultValue: boolean): boolean {
    const value = import.meta.env[key];
    if (value === undefined) return defaultValue;
    return value === 'true' || value === '1';
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  private isValidWebSocketUrl(url: string): boolean {
    return url.startsWith('ws://') || url.startsWith('wss://');
  }

  /**
   * Get configuration value by dot notation path
   */
  public get(path: string): unknown {
    return path.split('.').reduce((obj: unknown, key: string): unknown => {
      return obj && typeof obj === 'object' && obj !== null
        ? (obj as Record<string, unknown>)[key]
        : undefined;
    }, this.config);
  }

  /**
   * Get typed configuration value
   */
  public getTyped<T>(path: string, defaultValue?: T): T {
    const value = this.get(path) as T;
    return value ?? (defaultValue as T);
  }

  /**
   * Check if feature is enabled
   */
  public isFeatureEnabled(feature: string): boolean {
    return this.getTyped<boolean>(`features.${feature}`, false);
  }

  /**
   * Check if running in development mode
   */
  public isDevelopment(): boolean {
    return this.get('app.environment') === 'development';
  }

  /**
   * Check if running in production mode
   */
  public isProduction(): boolean {
    return this.get('app.environment') === 'production';
  }

  /**
   * Get all configuration as immutable object
   */
  public getAll(): Readonly<Record<string, unknown>> {
    return Object.freeze({ ...this.config });
  }

  /**
   * Print configuration summary (development only)
   */
  public printSummary(): void {
    if (!this.isDevelopment()) return;

    console.group('🔧 Environment Configuration Summary');
    console.log('Environment:', this.get('app.environment'));
    console.log('App Name:', this.get('app.name'));
    console.log('App Version:', this.get('app.version'));
    console.log('API Base URL:', this.get('api.baseUrl'));
    console.log('WebSocket URL:', this.get('websocket.url'));
    console.log(
      'Features Enabled:',
      Object.entries(this.get('features') as Record<string, boolean>)
        .filter(([, enabled]) => enabled)
        .map(([feature]) => feature)
        .join(', ')
    );
    console.groupEnd();
  }
}

// Export singleton instance
export const config = EnvironmentConfig.getInstance();

// Type-safe configuration access
export const getConfig = <T>(path: string, defaultValue?: T): T => {
  return config.getTyped(path, defaultValue);
};

// Feature flag helper
export const isFeatureEnabled = (feature: string): boolean => {
  return config.isFeatureEnabled(feature);
};

// Environment helpers
export const isDevelopment = (): boolean => config.isDevelopment();
export const isProduction = (): boolean => config.isProduction();

// Print configuration summary in development
if (isDevelopment()) {
  config.printSummary();
}
