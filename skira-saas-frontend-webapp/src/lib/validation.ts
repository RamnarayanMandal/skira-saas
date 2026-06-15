/**
 * Comprehensive Input Validation Library
 * Enterprise-grade validation with security focus
 */

import { SecurityConfig } from '@/config/security';

// Common password patterns to prevent
const COMMON_PASSWORDS = [
  'password',
  '123456',
  '123456789',
  'qwerty',
  'abc123',
  'password123',
  'admin',
  'letmein',
  'welcome',
  'monkey',
  'dragon',
  'master',
  'hello',
  'freedom',
  'whatever',
  'qazwsx',
  'trustno1',
  'jordan',
  'harley',
  'ranger',
  'iwantu',
  'jennifer',
  'hunter',
  'buster',
  'soccer',
  'baseball',
  'tiger',
  'charlie',
  'andrew',
  'michelle',
  'love',
  'sunshine',
  'jessica',
  'asshole',
  '696969',
  'amanda',
  'access',
  'computer',
  'cookie',
  'mickey',
  'shadow',
  'maggie',
  '654321',
  'michael',
  'joshua',
  'qwerty123',
  'mustang',
  '1234567890',
  'superman',
  'harrypotter',
  'dragon123',
  'master123',
  'football',
  'basketball',
  'baseball123',
  'soccer123',
  'tiger123',
  'charlie123',
];

// Sequential character patterns
const SEQUENTIAL_PATTERNS = [
  'abcdefghijklmnopqrstuvwxyz',
  'zyxwvutsrqponmlkjihgfedcba',
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  'ZYXWVUTSRQPONMLKJIHGFEDCBA',
  '0123456789',
  '9876543210',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
];

export class InputValidator {
  /**
   * Validate email address with comprehensive checks
   */
  static validateEmail(email: string): {
    isValid: boolean;
    errors: string[];
    suggestions?: string[];
  } {
    const errors: string[] = [];
    const suggestions: string[] = [];

    if (!email) {
      errors.push('Email is required');
      return { isValid: false, errors };
    }

    if (email.length > 254) {
      errors.push('Email is too long (maximum 254 characters)');
    }

    if (!SecurityConfig.validation.patterns.email.test(email)) {
      errors.push('Invalid email format');
    }

    // Check for common typos
    if (email.includes('@gamil.com')) {
      suggestions.push('Did you mean @gmail.com?');
    }
    if (email.includes('@hotmai.com')) {
      suggestions.push('Did you mean @hotmail.com?');
    }
    if (email.includes('@yaho.com')) {
      suggestions.push('Did you mean @yahoo.com?');
    }

    // Check for disposable email domains
    const disposableDomains = ['tempmail.org', '10minutemail.com', 'guerrillamail.com'];
    const domain = email.split('@')[1];
    if (disposableDomains.includes(domain)) {
      errors.push('Disposable email addresses are not allowed');
    }

    return {
      isValid: errors.length === 0,
      errors,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
    };
  }

  /**
   * Enhanced password strength validation
   */
  static validatePassword(password: string): {
    isValid: boolean;
    strength: 'weak' | 'medium' | 'strong' | 'very-strong';
    score: number; // 0-100
    errors: string[];
    warnings: string[];
    suggestions: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];
    let score = 0;

    const requirements = SecurityConfig.auth.passwordRequirements;

    // Length checks
    if (password.length < requirements.minLength) {
      errors.push(`Password must be at least ${requirements.minLength} characters long`);
    } else if (password.length > requirements.maxLength) {
      errors.push(`Password must be no more than ${requirements.maxLength} characters long`);
    } else {
      score += Math.min(20, password.length * 2);
    }

    // Character type checks
    if (requirements.uppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    } else if (/[A-Z]/.test(password)) {
      score += 10;
    }

    if (requirements.lowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    } else if (/[a-z]/.test(password)) {
      score += 10;
    }

    if (requirements.numbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    } else if (/\d/.test(password)) {
      score += 10;
    }

    if (requirements.symbols && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    } else if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      score += 15;
    }

    // Common password check
    if (requirements.preventCommonPasswords) {
      const lowerPassword = password.toLowerCase();
      if (COMMON_PASSWORDS.includes(lowerPassword)) {
        errors.push('Password is too common. Please choose a more unique password');
        score -= 50;
      }
    }

    // Sequential character check
    if (requirements.preventSequentialChars) {
      for (const pattern of SEQUENTIAL_PATTERNS) {
        for (let i = 0; i <= pattern.length - 3; i++) {
          const seq = pattern.substring(i, i + 3);
          if (password.toLowerCase().includes(seq)) {
            warnings.push('Password contains sequential characters');
            score -= 10;
            break;
          }
        }
      }
    }

    // Repeated character check
    if (requirements.preventRepeatedChars) {
      const repeatedChars = password.match(/(.)\1{2,}/g);
      if (repeatedChars) {
        warnings.push('Password contains repeated characters');
        score -= 10;
      }
    }

    // Entropy calculation
    const uniqueChars = new Set(password).size;
    const entropy = Math.log2(Math.pow(uniqueChars, password.length));
    if (entropy < 30) {
      warnings.push('Password has low entropy');
      score -= 15;
    } else {
      score += Math.min(20, entropy / 2);
    }

    // Determine strength
    let strength: 'weak' | 'medium' | 'strong' | 'very-strong';
    if (score < 30) strength = 'weak';
    else if (score < 60) strength = 'medium';
    else if (score < 80) strength = 'strong';
    else strength = 'very-strong';

    // Suggestions based on score
    if (score < 50) {
      suggestions.push('Consider using a longer password');
      suggestions.push('Add more variety in character types');
      suggestions.push('Avoid common words and patterns');
    }

    if (password.length < 16) {
      suggestions.push('Consider using a passphrase for better security');
    }

    return {
      isValid: errors.length === 0,
      strength,
      score: Math.max(0, Math.min(100, score)),
      errors,
      warnings,
      suggestions,
    };
  }

  /**
   * Validate phone number (Indian format)
   */
  static validatePhone(phone: string): {
    isValid: boolean;
    errors: string[];
    formatted?: string;
  } {
    const errors: string[] = [];

    if (!phone) {
      errors.push('Phone number is required');
      return { isValid: false, errors };
    }

    // Remove all non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');

    if (!SecurityConfig.validation.patterns.phone.test(phone)) {
      errors.push('Invalid phone number format');
    }

    if (cleanPhone.length !== 10) {
      errors.push('Phone number must be 10 digits');
    }

    // Format the phone number
    const formatted = cleanPhone.replace(/(\d{3})(\d{3})(\d{4})/, '+91 $1 $2 $3');

    return {
      isValid: errors.length === 0,
      errors,
      formatted: errors.length === 0 ? formatted : undefined,
    };
  }

  /**
   * Validate URL with security checks
   */
  static validateUrl(url: string): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!url) {
      errors.push('URL is required');
      return { isValid: false, errors, warnings };
    }

    if (!SecurityConfig.validation.patterns.url.test(url)) {
      errors.push('Invalid URL format');
    }

    try {
      const urlObj = new URL(url);

      // Security checks
      if (urlObj.protocol !== 'https:' && urlObj.protocol !== 'http:') {
        errors.push('Only HTTP and HTTPS protocols are allowed');
      }

      if (urlObj.protocol === 'http:') {
        warnings.push('Consider using HTTPS for better security');
      }

      // Check for suspicious patterns
      if (urlObj.hostname.includes('suspicious')) {
        warnings.push('URL contains suspicious patterns');
      }
    } catch {
      errors.push('Invalid URL format');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Sanitize input to prevent XSS and injection attacks
   */
  static sanitizeInput(
    input: string,
    options: {
      allowHtml?: boolean;
      maxLength?: number;
      removeNullBytes?: boolean;
      normalizeWhitespace?: boolean;
    } = {}
  ): {
    sanitized: string;
    warnings: string[];
  } {
    const warnings: string[] = [];
    let sanitized = input;

    // Remove null bytes
    if (options.removeNullBytes !== false) {
      sanitized = sanitized.replace(/\0/g, '');
    }

    // Normalize whitespace
    if (options.normalizeWhitespace !== false) {
      sanitized = sanitized.replace(/\s+/g, ' ').trim();
    }

    // Length check
    const maxLength = options.maxLength || SecurityConfig.validation.maxInputLength;
    if (sanitized.length > maxLength) {
      warnings.push(`Input truncated to ${maxLength} characters`);
      sanitized = sanitized.substring(0, maxLength);
    }

    // HTML sanitization
    if (!options.allowHtml) {
      const div = document.createElement('div');
      div.textContent = sanitized;
      sanitized = div.innerHTML;
    }

    // Check for suspicious patterns
    const suspiciousPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /data:text\/html/gi,
    ];

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(sanitized)) {
        warnings.push('Suspicious content detected and removed');
        sanitized = sanitized.replace(pattern, '');
      }
    }

    return { sanitized, warnings };
  }

  /**
   * Validate file upload
   */
  static validateFile(file: File): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // File size check
    const maxSize = SecurityConfig.validation.maxFileSize;
    if (file.size > maxSize) {
      errors.push(`File size exceeds maximum allowed size of ${maxSize / (1024 * 1024)}MB`);
    }

    // File type check
    const allowedTypes = SecurityConfig.validation.allowedFileTypes;
    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    if (!fileExtension || !allowedTypes.includes(fileExtension as (typeof allowedTypes)[number])) {
      errors.push(`File type not allowed. Allowed types: ${allowedTypes.join(', ')}`);
    }

    // MIME type check
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedMimeTypes.includes(file.type)) {
      warnings.push('File MIME type does not match expected type');
    }

    // File name security check
    // eslint-disable-next-line no-control-regex
    const suspiciousChars = /[<>:"/\\|?*\u0000-\u001f]/;
    if (suspiciousChars.test(file.name)) {
      errors.push('File name contains invalid characters');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate UUID format
   */
  static validateUuid(uuid: string): boolean {
    return SecurityConfig.validation.patterns.uuid.test(uuid);
  }

  /**
   * Validate alphanumeric input
   */
  static validateAlphanumeric(input: string): boolean {
    return SecurityConfig.validation.patterns.alphanumeric.test(input);
  }

  /**
   * Validate text input (alphanumeric with spaces and common punctuation)
   */
  static validateText(input: string): boolean {
    return SecurityConfig.validation.patterns.text.test(input);
  }
}

/**
 * Certificate Pinning Validator
 */
export class CertificatePinningValidator {
  /**
   * Validate certificate pin
   */
  static validatePin(hostname: string, pin: string): boolean {
    return SecurityConfig.certificatePinning.enabled && this.validateCertificatePin(hostname, pin);
  }

  /**
   * Get expected pins for hostname
   */
  static getExpectedPins(hostname: string): string[] {
    const pins =
      SecurityConfig.certificatePinning.pins[
        hostname as keyof typeof SecurityConfig.certificatePinning.pins
      ];
    return pins ? [...(pins as readonly string[])] : [];
  }

  /**
   * Check if certificate pinning is enabled
   */
  static isEnabled(): boolean {
    return SecurityConfig.certificatePinning.enabled;
  }

  /**
   * Validate certificate pin against configured pins
   */
  private static validateCertificatePin(hostname: string, pin: string): boolean {
    const pins =
      SecurityConfig.certificatePinning.pins[
        hostname as keyof typeof SecurityConfig.certificatePinning.pins
      ];
    return pins ? (pins as readonly string[]).includes(pin) : false;
  }
}

// Export utility functions
export const ValidationUtils = {
  // Quick validation helpers
  isValidEmail: (email: string) => InputValidator.validateEmail(email).isValid,
  isValidPassword: (password: string) => InputValidator.validatePassword(password).isValid,
  isValidPhone: (phone: string) => InputValidator.validatePhone(phone).isValid,
  isValidUrl: (url: string) => InputValidator.validateUrl(url).isValid,
  isValidUuid: (uuid: string) => InputValidator.validateUuid(uuid),
  isValidAlphanumeric: (input: string) => InputValidator.validateAlphanumeric(input),
  isValidText: (input: string) => InputValidator.validateText(input),

  // Sanitization helpers
  sanitize: (input: string, options?: Parameters<typeof InputValidator.sanitizeInput>[1]) =>
    InputValidator.sanitizeInput(input, options),

  // Certificate pinning helpers
  validateCertPin: (hostname: string, pin: string) =>
    CertificatePinningValidator.validatePin(hostname, pin),
  isCertPinningEnabled: () => CertificatePinningValidator.isEnabled(),
};

export default InputValidator;
