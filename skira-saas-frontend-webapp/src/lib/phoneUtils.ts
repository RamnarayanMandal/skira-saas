/**
 * Phone Number Utilities for Indian Mobile Numbers
 * Handles validation, formatting, and standardization of Indian phone numbers
 */

export class PhoneUtils {
  // Indian mobile number regex - starts with 6-9, followed by 9 digits
  private static readonly INDIAN_MOBILE_REGEX = /^(\+91[\s-]?)?[6-9]\d{9}$/;
  private static readonly DIGITS_ONLY_REGEX = /^\d{10}$/;
  private static readonly COUNTRY_CODE = '+91';

  /**
   * Validates if a phone number is a valid Indian mobile number
   */
  static isValidIndianMobile(phoneNumber: string): boolean {
    if (!phoneNumber) return false;

    // Remove all whitespace and special characters except +
    const cleaned = phoneNumber.replace(/[\s-()]/g, '');

    return this.INDIAN_MOBILE_REGEX.test(cleaned);
  }

  /**
   * Formats a phone number to Indian mobile format with +91 prefix
   */
  static formatIndianMobile(phoneNumber: string): string {
    if (!phoneNumber) return '';

    // Remove all non-digit characters except +
    const cleaned = phoneNumber.replace(/[^\d+]/g, '');

    // If it starts with +91, keep it as is but clean the format
    if (cleaned.startsWith('+91')) {
      const digits = cleaned.substring(3);
      if (digits.length === 10 && /^[6-9]/.test(digits)) {
        return `${this.COUNTRY_CODE} ${digits.substring(0, 5)} ${digits.substring(5)}`;
      }
    }

    // If it's just 10 digits starting with 6-9, add +91
    if (this.DIGITS_ONLY_REGEX.test(cleaned) && /^[6-9]/.test(cleaned)) {
      return `${this.COUNTRY_CODE} ${cleaned.substring(0, 5)} ${cleaned.substring(5)}`;
    }

    // If it starts with 91 (without +), add the +
    if (cleaned.startsWith('91') && cleaned.length === 12) {
      const digits = cleaned.substring(2);
      if (/^[6-9]/.test(digits)) {
        return `${this.COUNTRY_CODE} ${digits.substring(0, 5)} ${digits.substring(5)}`;
      }
    }

    return phoneNumber; // Return as-is if can't format
  }

  /**
   * Normalizes a phone number to a standard format for API calls
   */
  static normalizeIndianMobile(phoneNumber: string): string {
    if (!phoneNumber) return '';

    const formatted = this.formatIndianMobile(phoneNumber);
    if (this.isValidIndianMobile(formatted)) {
      // Return in +91XXXXXXXXXX format (no spaces)
      return formatted.replace(/[\s-]/g, '');
    }

    return phoneNumber;
  }

  /**
   * Adds +91 prefix if the user types a valid 10-digit number
   */
  static autoAddCountryCode(input: string): string {
    if (!input) return this.COUNTRY_CODE + ' ';

    // If input doesn't start with +91, check if it's a valid 10-digit number
    if (!input.startsWith('+91') && /^[6-9]\d{0,9}$/.test(input.replace(/\s/g, ''))) {
      return this.COUNTRY_CODE + ' ' + input.replace(/\s/g, '');
    }

    // If it already has +91, just clean up the formatting
    if (input.startsWith('+91')) {
      const digits = input.substring(3).replace(/\s/g, '');
      if (/^[6-9]?\d{0,9}$/.test(digits)) {
        return digits.length > 0 ? `${this.COUNTRY_CODE} ${digits}` : this.COUNTRY_CODE + ' ';
      }
    }

    return input;
  }

  /**
   * Extracts just the 10-digit mobile number without country code
   */
  static extractMobileDigits(phoneNumber: string): string {
    const normalized = this.normalizeIndianMobile(phoneNumber);
    if (normalized.startsWith('+91')) {
      return normalized.substring(3);
    }
    return normalized;
  }

  /**
   * Validates and suggests corrections for common phone number input errors
   */
  static validateWithSuggestions(phoneNumber: string): {
    isValid: boolean;
    suggestion?: string;
    error?: string;
  } {
    if (!phoneNumber) {
      return {
        isValid: false,
        error: 'Phone number is required',
      };
    }

    const cleaned = phoneNumber.replace(/[\s-()]/g, '');

    // Check if it's a valid Indian mobile number
    if (this.isValidIndianMobile(phoneNumber)) {
      return {
        isValid: true,
        suggestion: this.formatIndianMobile(phoneNumber),
      };
    }

    // Common error patterns and suggestions
    if (/^\d{10}$/.test(cleaned)) {
      if (!/^[6-9]/.test(cleaned)) {
        return {
          isValid: false,
          error: 'Indian mobile numbers must start with 6, 7, 8, or 9',
        };
      }
      return {
        isValid: true,
        suggestion: this.formatIndianMobile(cleaned),
      };
    }

    if (cleaned.length < 10) {
      return {
        isValid: false,
        error: 'Phone number must be 10 digits',
      };
    }

    if (cleaned.length > 13) {
      return {
        isValid: false,
        error: 'Phone number is too long',
      };
    }

    return {
      isValid: false,
      error: 'Please enter a valid Indian mobile number',
    };
  }

  /**
   * Get display format for phone number (with country code and formatting)
   */
  static getDisplayFormat(phoneNumber: string): string {
    if (this.isValidIndianMobile(phoneNumber)) {
      return this.formatIndianMobile(phoneNumber);
    }
    return phoneNumber;
  }

  /**
   * Get API format for phone number (normalized for backend)
   */
  static getApiFormat(phoneNumber: string): string {
    return this.normalizeIndianMobile(phoneNumber);
  }
}

// Export individual functions for convenience
export const {
  isValidIndianMobile,
  formatIndianMobile,
  normalizeIndianMobile,
  autoAddCountryCode,
  extractMobileDigits,
  validateWithSuggestions,
  getDisplayFormat,
  getApiFormat,
} = PhoneUtils;
