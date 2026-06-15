import React from 'react';
import { SecurityInitializer } from '@/lib/security';
import { CSPReportingService } from '@/services/api/cspReporting';

// Enhanced App Component with security features
export const SecureApp: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  React.useEffect(() => {
    // Initialize security system
    SecurityInitializer.initialize();

    // Set up CSP violation monitoring
    if ('SecurityPolicyViolationEvent' in window) {
      document.addEventListener('securitypolicyviolation', event => {
        const violation = event as SecurityPolicyViolationEvent;
        CSPReportingService.handleViolation({
          documentUri: violation.documentURI,
          violatedDirective: violation.violatedDirective,
          originalPolicy: violation.originalPolicy,
          blockedUri: violation.blockedURI,
          sourceFile: violation.sourceFile,
          lineNumber: violation.lineNumber,
          columnNumber: violation.columnNumber,
          timestamp: new Date().toISOString(),
        });
      });
    }

    // Set up global error handling for security monitoring
    const originalOnError = window.onerror;
    window.onerror = (message, source, lineno, colno, error) => {
      // Log security-relevant errors
      if (message && typeof message === 'string') {
        const securityKeywords = [
          'xss',
          'csrf',
          'injection',
          'sql',
          'script',
          'eval',
          'innerHTML',
          'outerHTML',
          'document.write',
          'eval(',
          'Function(',
          'setTimeout(',
          'setInterval(',
          'execScript',
          'ActiveXObject',
          'vbscript:',
          'javascript:',
          'data:text/html',
          'data:application/javascript',
        ];

        const hasSecurityKeyword = securityKeywords.some(keyword =>
          message.toLowerCase().includes(keyword.toLowerCase())
        );

        if (hasSecurityKeyword) {
          console.warn('🔒 Potential security issue detected:', {
            message,
            source,
            lineno,
            colno,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent,
          });

          // Report to security monitoring service
          try {
            fetch('/api/security/potential-threat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                message,
                source,
                lineno,
                colno,
                timestamp: new Date().toISOString(),
                url: window.location.href,
                userAgent: navigator.userAgent,
              }),
            }).catch(() => {
              // Silently fail if security service is unavailable
            });
          } catch {
            // Ignore security reporting errors
          }
        }
      }

      // Call original error handler
      if (originalOnError) {
        return originalOnError(message, source, lineno, colno, error);
      }
    };

    // Set up unhandled promise rejection monitoring
    window.addEventListener('unhandledrejection', event => {
      // Log security-relevant promise rejections
      const reason = event.reason;
      if (reason && typeof reason === 'string') {
        const securityKeywords = [
          'xss',
          'csrf',
          'injection',
          'sql',
          'script',
          'eval',
          'innerHTML',
          'outerHTML',
          'document.write',
          'eval(',
          'Function(',
          'setTimeout(',
          'setInterval(',
          'execScript',
          'ActiveXObject',
          'vbscript:',
          'javascript:',
          'data:text/html',
          'data:application/javascript',
        ];

        const hasSecurityKeyword = securityKeywords.some(keyword =>
          reason.toLowerCase().includes(keyword.toLowerCase())
        );

        if (hasSecurityKeyword) {
          console.warn('🔒 Potential security issue in promise rejection:', {
            reason,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent,
          });

          // Report to security monitoring service
          try {
            fetch('/api/security/potential-threat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: 'promise_rejection',
                reason,
                timestamp: new Date().toISOString(),
                url: window.location.href,
                userAgent: navigator.userAgent,
              }),
            }).catch(() => {
              // Silently fail if security service is unavailable
            });
          } catch {
            // Ignore security reporting errors
          }
        }
      }
    });

    // Set up beforeunload monitoring for security
    window.addEventListener('beforeunload', () => {
      // Log page unload for security monitoring
      console.debug('🔒 Page unload detected');
    });

    // Cleanup function
    return () => {
      // Remove event listeners if needed
      if (originalOnError) {
        window.onerror = originalOnError;
      }
    };
  }, []);

  return <>{children}</>;
};
