/**
 * Content Security Policy (CSP) Reporting Service
 * Handles CSP violation reports and logging
 */

interface CSPViolationReport {
  documentUri: string;
  violatedDirective: string;
  originalPolicy: string;
  blockedUri: string;
  sourceFile?: string;
  lineNumber?: number;
  columnNumber?: number;
  timestamp: string;
}

class CSPReportingService {
  private static violations: CSPViolationReport[] = [];
  private static maxViolations = 100; // Keep only last 100 violations

  /**
   * Handle CSP violation report
   */
  static handleViolation(violation: CSPViolationReport): void {
    // Add timestamp if not provided
    if (!violation.timestamp) {
      violation.timestamp = new Date().toISOString();
    }

    // Add to violations array
    this.violations.push(violation);

    // Keep only the last maxViolations
    if (this.violations.length > this.maxViolations) {
      this.violations = this.violations.slice(-this.maxViolations);
    }

    // Log violation for debugging
    console.warn('🔒 CSP Violation:', {
      documentUri: violation.documentUri,
      violatedDirective: violation.violatedDirective,
      blockedUri: violation.blockedUri,
      timestamp: violation.timestamp,
    });

    // In development, we might want to be more lenient
    if (import.meta.env.DEV) {
      console.info('🔒 CSP Violation in development mode - this is expected for local development');
    }

    // Send to monitoring service if available
    this.sendToMonitoringService(violation);
  }

  /**
   * Send violation to monitoring service
   */
  private static async sendToMonitoringService(violation: CSPViolationReport): Promise<void> {
    try {
      // Only send in production or if explicitly enabled
      if (!import.meta.env.DEV && import.meta.env.VITE_ENABLE_CSP_REPORTING === 'true') {
        await fetch('/api/security/csp-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(violation),
        });
      }
    } catch (error) {
      // Silently fail - CSP reporting should not break the app
      console.debug('Failed to send CSP violation to monitoring service:', error);
    }
  }

  /**
   * Get all violations
   */
  static getViolations(): CSPViolationReport[] {
    return [...this.violations];
  }

  /**
   * Clear violations
   */
  static clearViolations(): void {
    this.violations = [];
  }

  /**
   * Get violation count
   */
  static getViolationCount(): number {
    return this.violations.length;
  }

  /**
   * Get violations by directive
   */
  static getViolationsByDirective(directive: string): CSPViolationReport[] {
    return this.violations.filter(v => v.violatedDirective === directive);
  }

  /**
   * Get recent violations (last N)
   */
  static getRecentViolations(count: number = 10): CSPViolationReport[] {
    return this.violations.slice(-count);
  }
}

// Set up CSP violation handler
if (typeof window !== 'undefined') {
  // Handle CSP violations from the browser
  document.addEventListener('securitypolicyviolation', event => {
    const violation: CSPViolationReport = {
      documentUri: event.documentURI,
      violatedDirective: event.violatedDirective,
      originalPolicy: event.originalPolicy,
      blockedUri: event.blockedURI,
      sourceFile: event.sourceFile,
      lineNumber: event.lineNumber,
      columnNumber: event.columnNumber,
      timestamp: new Date().toISOString(),
    };

    CSPReportingService.handleViolation(violation);
  });
}

export { CSPReportingService };
export type { CSPViolationReport };
