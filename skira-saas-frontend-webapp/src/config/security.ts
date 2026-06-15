// Enterprise Security Configuration

export const SecurityConfig = {
  // Session Management
  session: {
    timeout: parseInt(import.meta.env.VITE_SESSION_TIMEOUT || '28800000') || 8 * 60 * 60 * 1000, // 8 hours
    warningTime: parseInt(import.meta.env.VITE_SESSION_WARNING_TIME || '300000') || 5 * 60 * 1000, // 5 minutes
    maxInactivity: 30 * 60 * 1000, // 30 minutes
    checkInterval: 60 * 1000, // Check every minute
  },

  // Authentication
  auth: {
    maxLoginAttempts: parseInt(import.meta.env.VITE_MAX_LOGIN_ATTEMPTS || '5') || 5,
    lockoutDuration: parseInt(import.meta.env.VITE_LOCKOUT_DURATION || '900000') || 15 * 60 * 1000, // 15 minutes
    otpLength: 6,
    otpExpiry: 15 * 60 * 1000, // 15 minutes
    passwordMinLength: 12, // Enhanced from 8 to 12
    passwordRequirements: {
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      minLength: 12,
      maxLength: 128,
      preventCommonPasswords: true,
      preventSequentialChars: true,
      preventRepeatedChars: true,
    },
  },

  // Rate Limiting - Aligned with Postman Collection
  rateLimiting: {
    default: {
      requests: 100,
      window: 60 * 1000, // 1 minute
    },
    auth: {
      requests: 10,
      window: 60 * 1000, // 1 minute
    },
    otp: {
      generate: {
        requests: 5,
        window: 15 * 60 * 1000, // 15 minutes (as per Postman collection)
      },
      verify: {
        requests: 10,
        window: 15 * 60 * 1000, // 15 minutes (as per Postman collection)
      },
    },
    oauth: {
      requests: 20,
      window: 60 * 1000, // 1 minute
    },
    api: {
      requests: 1000,
      window: 60 * 1000, // 1 minute
    },
    apiKeys: {
      requests: 10000, // As per Postman collection
      window: 60 * 1000, // 1 minute
    },
  },

  // Enhanced Security Headers
  headers: {
    required: [
      'X-Content-Type-Options',
      'X-Frame-Options',
      'X-XSS-Protection',
      'Strict-Transport-Security',
      'Content-Security-Policy',
      'Referrer-Policy',
      'Permissions-Policy',
      'Cross-Origin-Embedder-Policy',
      'Cross-Origin-Opener-Policy',
      'Cross-Origin-Resource-Policy',
    ],
    values: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy':
        'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
    },
  },

  // Enhanced Input Validation
  validation: {
    maxInputLength: 1000,
    allowedFileTypes: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx'],
    maxFileSize: 10 * 1024 * 1024, // 10MB
    sanitization: {
      enabled: true,
      stripHtml: true,
      normalizeWhitespace: true,
      removeNullBytes: true,
      validateEncoding: true,
    },
    // Enhanced validation patterns
    patterns: {
      email:
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,
      phone: /^(\+91[\s-]?)?[6-9]\d{9}$/, // Indian mobile number format
      alphanumeric: /^[a-zA-Z0-9]+$/,
      text: /^[a-zA-Z0-9\s\-_.]+$/,
      url: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/,
      uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    },
  },

  // Certificate Pinning Configuration
  certificatePinning: {
    enabled: (import.meta.env.VITE_ENABLE_CERT_PINNING || 'false') === 'true',
    pins: {
      'api.skira.com': [
        'sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', // Replace with actual pin
        'sha256/BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=', // Backup pin
      ],
      'devapi.skaira.tech': [
        'sha256/CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC=', // Replace with actual pin
        'sha256/DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD=', // Backup pin
      ],
    },
    maxAge: 5184000, // 60 days
    includeSubdomains: true,
    reportUri: '/security/cert-pinning-report',
  },

  // Enhanced Content Security Policy
  csp: {
    directives: {
      'default-src': ["'self'"],
      'script-src': [
        "'self'",
        "'strict-dynamic'",
        "'unsafe-inline'", // Only for development
        "'unsafe-eval'", // Only for development
        'https://checkout.razorpay.com', // Razorpay checkout script
        'https://api.razorpay.com', // Razorpay API
      ],
      'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      'img-src': [
        "'self'", 
        'data:', 
        'https:', 
        'blob:',
        'https://checkout.razorpay.com',
        'https://api.razorpay.com',
      ],
      'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
      'connect-src': [
        "'self'",
        'http://localhost:3000', // Local development backend
        'https://api.skira.com',
        'https://devapi.skaira.tech',
        'wss://api.skira.com',
        'wss://devapi.skaira.tech',
        'ws://localhost:3000', // Local WebSocket
        'https://checkout.razorpay.com', // Razorpay checkout
        'https://api.razorpay.com', // Razorpay API
        'https://lumberjack.razorpay.com', // Razorpay analytics
        'https://track.razorpay.com', // Razorpay tracking
      ],
      'frame-ancestors': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"],
      'object-src': ["'none'"],
      'media-src': ["'self'"],
      'worker-src': ["'self'"],
      'child-src': ["'self'"],
      'frame-src': [
        "'self'",
        'https://checkout.razorpay.com',
        'https://api.razorpay.com',
      ],
      'manifest-src': ["'self'"],
      'upgrade-insecure-requests': [],
    },
    reportOnly: import.meta.env.VITE_CSP_REPORT_ONLY === 'true',
    reportUri: '/security/csp-report',
  },

  // Encryption
  encryption: {
    algorithm: 'AES-GCM',
    keyLength: 256,
    ivLength: 12,
  },

  // Audit Logging
  audit: {
    enabled: false, // Disabled to prevent unnecessary API calls
    events: [
      'user_login',
      'user_logout',
      'password_change',
      'profile_update',
      'api_key_create',
      'api_key_delete',
      'permission_change',
      'security_event',
      'data_export',
      'admin_action',
      'csp_violation',
      'cert_pinning_violation',
    ],
    retentionDays: 90,
  },

  // Device Fingerprinting
  fingerprinting: {
    enabled: import.meta.env.VITE_ENABLE_DEVICE_FINGERPRINTING === 'true',
    factors: ['userAgent', 'language', 'timezone', 'screen', 'canvas', 'webgl', 'memory', 'cores'],
  },

  // Error Handling
  errorHandling: {
    reportErrors: import.meta.env.VITE_ENABLE_ERROR_REPORTING === 'true',
    sensitiveFields: [
      'password',
      'token',
      'secret',
      'key',
      'auth',
      'session',
      'credit_card',
      'ssn',
      'api_key',
      'private_key',
    ],
    sanitizeErrors: true,
  },

  // Development/Production Flags
  environment: {
    isDevelopment: import.meta.env.DEV,
    isProduction: import.meta.env.PROD,
    debugMode: import.meta.env.VITE_DEBUG_MODE === 'true',
    consoleLogging: import.meta.env.VITE_CONSOLE_LOGGING === 'true',
  },

  // Compliance
  compliance: {
    gdpr: {
      enabled: true,
      cookieConsent: true,
      dataRetentionDays: 365,
      rightToBeForgotten: true,
      dataPortability: true,
    },
    hipaa: {
      enabled: false, // Set to true if handling health data
      auditRequired: true,
      encryptionRequired: true,
    },
    sox: {
      enabled: false, // Set to true if public company
      financialDataProtection: true,
      auditTrailRequired: true,
    },
  },

  // Performance Security
  performance: {
    maxConcurrentRequests: 10,
    requestTimeout: 30000,
    retryAttempts: 3,
    cacheControl: {
      static: 'public, max-age=31536000', // 1 year
      api: 'no-cache, no-store, must-revalidate',
      sensitive: 'no-cache, no-store, must-revalidate, private',
    },
  },

  // Third-party Integrations
  thirdParty: {
    analytics: {
      enabled: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
      anonymizeIp: true,
      cookieless: true,
    },
    monitoring: {
      enabled: import.meta.env.VITE_ENABLE_PERFORMANCE_MONITORING === 'true',
      sampleRate: 0.1, // 10% sampling
    },
  },
} as const;

// Enhanced Security utility functions
export const SecurityUtils = {
  // Check if current environment is secure
  isSecureContext(): boolean {
    return window.isSecureContext && location.protocol === 'https:';
  },

  // Generate secure random string
  generateSecureId(length = 32): string {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  },

  // Validate CSP nonce
  validateNonce(nonce: string): boolean {
    return /^[a-f0-9]{32}$/.test(nonce);
  },

  // Check if feature is enabled
  isFeatureEnabled(feature: keyof typeof SecurityConfig): boolean {
    const config = SecurityConfig[feature];
    return typeof config === 'object' && 'enabled' in config ? config.enabled : true;
  },

  // Get security headers for requests
  getSecurityHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};

    if (SecurityConfig.environment.isProduction) {
      headers['X-Requested-With'] = 'XMLHttpRequest';
      headers['Cache-Control'] = SecurityConfig.performance.cacheControl.api;
    }

    return headers;
  },

  // Generate CSP header
  generateCSP(): string {
    const directives = SecurityConfig.csp.directives;
    const cspParts: string[] = [];

    for (const [directive, sources] of Object.entries(directives)) {
      if (Array.isArray(sources) && sources.length > 0) {
        cspParts.push(`${directive} ${sources.join(' ')}`);
      } else if (sources.length === 0) {
        cspParts.push(directive);
      }
    }

    return cspParts.join('; ');
  },

  // Validate certificate pin
  validateCertificatePin(hostname: string, pin: string): boolean {
    const pins =
      SecurityConfig.certificatePinning.pins[
        hostname as keyof typeof SecurityConfig.certificatePinning.pins
      ];
    return pins ? (pins as readonly string[]).includes(pin) : false;
  },
} as const;

export default SecurityConfig;
