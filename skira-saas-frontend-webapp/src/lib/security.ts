// Enterprise Security Utilities

import { SecurityConfig, SecurityUtils } from '@/config/security';
import { useAuthStore } from '@/store/authStore';

// CSRF Token Management
class CSRFManager {
  private static instance: CSRFManager;
  private token: string | null = null;

  static getInstance(): CSRFManager {
    if (!CSRFManager.instance) {
      CSRFManager.instance = new CSRFManager();
    }
    return CSRFManager.instance;
  }

  async getToken(): Promise<string> {
    if (!this.token) {
      await this.refreshToken();
    }
    return this.token || '';
  }

  async refreshToken(): Promise<void> {
    try {
      const response = await fetch('/auth/csrf-token', {
        method: 'GET',
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        this.token = data.csrfToken;

        // Update meta tag for form submissions
        let metaTag = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement;
        if (!metaTag) {
          metaTag = document.createElement('meta');
          metaTag.name = 'csrf-token';
          document.head.appendChild(metaTag);
        }
        metaTag.content = this.token || '';
      }
    } catch (error) {
      console.error('Failed to refresh CSRF token:', error);
    }
  }
}

// Enhanced Input Sanitization
class InputSanitizer {
  // HTML sanitization with enhanced security
  static sanitizeHtml(input: string): string {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  }

  // Enhanced SQL injection prevention
  static sanitizeSql(input: string): string {
    return input
      .replace(/['"`;-]/g, '')
      .replace(/--/g, '')
      .replace(/\/\*/g, '')
      .replace(/\*\//g, '')
      .replace(/xp_/gi, '')
      .replace(/sp_/gi, '')
      .replace(/@@/g, '')
      .replace(/char\(/gi, '')
      .replace(/nchar\(/gi, '')
      .replace(/varchar\(/gi, '')
      .replace(/nvarchar\(/gi, '')
      .replace(/alter/gi, '')
      .replace(/begin/gi, '')
      .replace(/cast/gi, '')
      .replace(/create/gi, '')
      .replace(/cursor/gi, '')
      .replace(/declare/gi, '')
      .replace(/delete/gi, '')
      .replace(/drop/gi, '')
      .replace(/exec/gi, '')
      .replace(/execute/gi, '')
      .replace(/fetch/gi, '')
      .replace(/insert/gi, '')
      .replace(/kill/gi, '')
      .replace(/select/gi, '')
      .replace(/sys/gi, '')
      .replace(/sysobjects/gi, '')
      .replace(/syscolumns/gi, '')
      .replace(/table/gi, '')
      .replace(/update/gi, '');
  }

  // Enhanced XSS prevention
  static sanitizeXss(input: string): string {
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
      .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
      .replace(/<link\b[^<]*(?:(?!<\/link>)<[^<]*)*<\/link>/gi, '')
      .replace(/<meta\b[^<]*(?:(?!<\/meta>)<[^<]*)*<\/meta>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
  }

  // Enhanced input validation with security patterns
  static validateInput(
    input: string,
    type: 'email' | 'phone' | 'alphanumeric' | 'text' | 'url' | 'uuid'
  ): boolean {
    const patterns = SecurityConfig.validation.patterns;

    switch (type) {
      case 'email':
        return patterns.email.test(input);
      case 'phone':
        return patterns.phone.test(input);
      case 'alphanumeric':
        return patterns.alphanumeric.test(input);
      case 'text':
        return patterns.text.test(input);
      case 'url':
        return patterns.url.test(input);
      case 'uuid':
        return patterns.uuid.test(input);
      default:
        return false;
    }
  }

  // Remove null bytes and control characters
  static removeControlChars(input: string): string {
    // eslint-disable-next-line no-control-regex
    return input.replace(/[\u0000-\u001f\u007f-\u009f]/g, '');
  }

  // Normalize whitespace
  static normalizeWhitespace(input: string): string {
    return input.replace(/\s+/g, ' ').trim();
  }

  // Validate encoding
  static validateEncoding(input: string): boolean {
    try {
      // Try to encode and decode to check for valid UTF-8
      const encoded = encodeURIComponent(input);
      const decoded = decodeURIComponent(encoded);
      return decoded === input;
    } catch {
      return false;
    }
  }
}

// Enhanced Content Security Policy Manager
class CSPManager {
  static generateNonce(): string {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  static setCSPHeader(): void {
    const csp = SecurityUtils.generateCSP();

    const metaTag = document.createElement('meta');
    metaTag.setAttribute('http-equiv', 'Content-Security-Policy');
    metaTag.content = csp;
    document.head.appendChild(metaTag);

    // Set up CSP violation reporting
    this.setupViolationReporting();
  }

  private static setupViolationReporting(): void {
    if ('SecurityPolicyViolationEvent' in window) {
      document.addEventListener('securitypolicyviolation', event => {
        const violation = event as SecurityPolicyViolationEvent;
        this.handleViolation(violation);
      });
    }
  }

  private static handleViolation(violation: SecurityPolicyViolationEvent): void {
    const violationData = {
      documentUri: violation.documentURI,
      violatedDirective: violation.violatedDirective,
      originalPolicy: violation.originalPolicy,
      blockedUri: violation.blockedURI,
      sourceFile: violation.sourceFile,
      lineNumber: violation.lineNumber,
      columnNumber: violation.columnNumber,
      timestamp: new Date().toISOString(),
    };

    console.warn('CSP Violation:', violationData);

    // Send to reporting endpoint
    if (SecurityConfig.csp.reportUri) {
      fetch(SecurityConfig.csp.reportUri, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(violationData),
      }).catch(error => {
        console.error('Failed to report CSP violation:', error);
      });
    }
  }
}

// Certificate Pinning Manager
class CertificatePinningManager {
  private static pinnedHosts = new Set<string>();

  static initialize(): void {
    if (!SecurityConfig.certificatePinning.enabled) return;

    // Set up certificate pinning for known hosts
    Object.keys(SecurityConfig.certificatePinning.pins).forEach(hostname => {
      this.pinnedHosts.add(hostname);
    });

    // Override fetch to check certificates
    this.overrideFetch();
  }

  private static overrideFetch(): void {
    const originalFetch = window.fetch;

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const hostname = new URL(url, window.location.origin).hostname;

      if (this.pinnedHosts.has(hostname)) {
        // In a real implementation, you would check the certificate here
        // This is a simplified version for demonstration
        console.debug(`Certificate pinning check for ${hostname}`);
      }

      return originalFetch(input, init);
    };
  }

  static validateCertificate(hostname: string, certificate: string): boolean {
    if (!SecurityConfig.certificatePinning.enabled) return true;

    const expectedPins =
      SecurityConfig.certificatePinning.pins[
        hostname as keyof typeof SecurityConfig.certificatePinning.pins
      ];
    if (!expectedPins) return true;

    return (expectedPins as readonly string[]).includes(certificate);
  }

  static reportViolation(hostname: string, expectedPin: string, actualPin: string): void {
    const violationData = {
      hostname,
      expectedPin,
      actualPin,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
    };

    console.warn('Certificate Pinning Violation:', violationData);

    // Send to reporting endpoint
    if (SecurityConfig.certificatePinning.reportUri) {
      fetch(SecurityConfig.certificatePinning.reportUri, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(violationData),
      }).catch(error => {
        console.error('Failed to report certificate pinning violation:', error);
      });
    }
  }
}

// Session Security Manager
class SessionManager {
  private static warningTimer: NodeJS.Timeout | null = null;
  private static expiryTimer: NodeJS.Timeout | null = null;

  static initializeSessionMonitoring(): void {
    // Clear existing timers
    if (this.warningTimer) clearTimeout(this.warningTimer);
    if (this.expiryTimer) clearTimeout(this.expiryTimer);

    const { securityContext, checkSessionValidity } = useAuthStore.getState();

    if (!securityContext) return;

    const now = Date.now();
    const sessionAge = now - securityContext.loginTime;
    const timeToWarning = securityContext.maxSessionDuration - sessionAge - 5 * 60 * 1000; // 5 min before expiry
    const timeToExpiry = securityContext.maxSessionDuration - sessionAge;

    // Set warning timer
    if (timeToWarning > 0) {
      this.warningTimer = setTimeout(() => {
        this.showSessionWarning();
      }, timeToWarning);
    }

    // Set expiry timer
    if (timeToExpiry > 0) {
      this.expiryTimer = setTimeout(() => {
        checkSessionValidity();
      }, timeToExpiry);
    }

    // Activity monitoring
    this.setupActivityMonitoring();
  }

  private static showSessionWarning(): void {
    useAuthStore.getState().showSessionWarning();

    // Create warning modal or notification
    const warning = document.createElement('div');
    warning.className =
      'fixed top-4 right-4 bg-yellow-500 text-white p-4 rounded-lg shadow-lg z-50';
    warning.innerHTML = `
      <div class="flex items-center justify-between">
        <span>Your session will expire in 5 minutes</span>
        <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-foreground">×</button>
      </div>
      <button onclick="window.extendSession()" class="mt-2 bg-background text-yellow-500 px-3 py-1 rounded text-sm">
        Extend Session
      </button>
    `;
    document.body.appendChild(warning);

    // Auto-remove after 10 seconds
    setTimeout(() => {
      if (warning.parentNode) {
        warning.remove();
      }
    }, 10000);
  }

  private static setupActivityMonitoring(): void {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];

    const updateActivity = () => {
      useAuthStore.getState().updateLastActivity();
    };

    events.forEach(event => {
      document.addEventListener(event, updateActivity, { passive: true });
    });
  }

  static extendSession(): void {
    useAuthStore.getState().extendSession();
    this.initializeSessionMonitoring();
  }
}

// Permission Manager
class PermissionManager {
  static hasPermission(permission: string): boolean {
    const { user } = useAuthStore.getState();

    if (!user) return false;

    // If user has no permissions array, deny access
    if (!user.permissions || !Array.isArray(user.permissions)) {
      return false;
    }

    // Check for wildcard permission (admin access)
    if (user.permissions.includes('*') || user.permissions.includes('admin')) {
      return true;
    }

    // Check for exact permission match
    if (user.permissions.includes(permission)) {
      return true;
    }

    // Check for wildcard permissions (e.g., "api.*" matches "api.read")
    const wildcardPermissions = user.permissions.filter(p => p.includes('*'));
    for (const wildcardPerm of wildcardPermissions) {
      const pattern = wildcardPerm.replace('*', '.*');
      const regex = new RegExp(`^${pattern}$`);
      if (regex.test(permission)) {
        return true;
      }
    }

    return false;
  }

  static hasRole(role: string): boolean {
    const { user } = useAuthStore.getState();
    return user?.role === role;
  }

  static hasAnyRole(roles: string[]): boolean {
    const { user } = useAuthStore.getState();
    return user?.role ? roles.includes(user.role) : false;
  }

  static checkMultiplePermissions(permissions: string[], requireAll = false): boolean {
    if (requireAll) {
      return permissions.every(permission => this.hasPermission(permission));
    }
    return permissions.some(permission => this.hasPermission(permission));
  }

  static getUserPermissions(): string[] {
    const { user } = useAuthStore.getState();
    return user?.permissions || [];
  }

  static isAdmin(): boolean {
    const { user } = useAuthStore.getState();
    return (
      user?.role === 'OWNER' ||
      user?.role === 'ADMIN' ||
      !!(
        user?.permissions &&
        (user.permissions.includes('*') || user.permissions.includes('admin'))
      )
    );
  }

  static canManageUsers(): boolean {
    return (
      this.hasPermission('users.manage') ||
      this.hasPermission('organization.manage') ||
      this.isAdmin()
    );
  }

  static canManageApiKeys(): boolean {
    return this.hasPermission('api.keys.manage') || this.hasPermission('api.*') || this.isAdmin();
  }

  static canViewAnalytics(): boolean {
    return (
      this.hasPermission('analytics.view') || this.hasPermission('analytics.*') || this.isAdmin()
    );
  }

  static canManageBilling(): boolean {
    return this.hasPermission('billing.manage') || this.hasRole('BILLING') || this.isAdmin();
  }
}

// Audit Logger
class AuditLogger {
  static logUserAction(action: string, details: Record<string, unknown> = {}): void {
    const { user } = useAuthStore.getState();

    const auditEvent = {
      timestamp: new Date().toISOString(),
      userId: user?.id,
      userEmail: user?.email,
      action,
      details,
      userAgent: navigator.userAgent,
      url: window.location.href,
      ip: '', // Will be filled by backend
    };

    // Send to audit service
    fetch('/api/audit/log', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      },
      body: JSON.stringify(auditEvent),
    }).catch(error => {
      console.error('Failed to log audit event:', error);
      // Store locally for retry
      const failedLogs = JSON.parse(localStorage.getItem('failedAuditLogs') || '[]');
      failedLogs.push(auditEvent);
      localStorage.setItem('failedAuditLogs', JSON.stringify(failedLogs));
    });
  }

  static retryFailedLogs(): void {
    const failedLogs = JSON.parse(localStorage.getItem('failedAuditLogs') || '[]');

    if (failedLogs.length === 0) return;

    failedLogs.forEach(async (log: Record<string, unknown>) => {
      try {
        await fetch('/api/audit/log', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
          },
          body: JSON.stringify(log),
        });
      } catch (error) {
        console.error('Failed to retry audit log:', error);
      }
    });

    localStorage.removeItem('failedAuditLogs');
  }
}

// Security Initialization
class SecurityInitializer {
  static initialize(): void {
    // Initialize CSP
    CSPManager.setCSPHeader();

    // Initialize certificate pinning
    CertificatePinningManager.initialize();

    // Initialize session monitoring
    SessionManager.initializeSessionMonitoring();

    // Set up global security event listeners
    this.setupSecurityEventListeners();

    console.log('🔒 Security system initialized');
  }

  private static setupSecurityEventListeners(): void {
    // Monitor for suspicious activities
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        // User switched tabs/windows - could be suspicious
        AuditLogger.logUserAction('tab_switch', { timestamp: new Date().toISOString() });
      }
    });

    // Monitor for potential XSS attempts
    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              if (element.innerHTML.includes('<script>')) {
                console.warn('Potential XSS attempt detected');
                AuditLogger.logUserAction('potential_xss', {
                  element: element.tagName,
                  content: element.innerHTML.substring(0, 100),
                });
              }
            }
          });
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }
}

// Make extendSession available globally for the warning button
declare global {
  interface Window {
    extendSession: () => void;
  }
}

window.extendSession = SessionManager.extendSession.bind(SessionManager);

// Initialize security on page load
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    SecurityInitializer.initialize();
  });
}

export {
  AuditLogger,
  CertificatePinningManager,
  CSPManager,
  CSRFManager,
  InputSanitizer,
  PermissionManager,
  SecurityInitializer,
  SessionManager,
};
