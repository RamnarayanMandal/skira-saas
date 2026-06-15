/**
 * SMS Service Configuration
 * Controls SMS service behavior in different environments
 *
 */

const { notificationLogger } = require('../../../../utils/logger');

export interface SmsConfig {
  enabled: boolean;
  developmentMode: boolean;
  logSmsInDevelopment: boolean;
  mockResponses: boolean;
}

export const smsConfig: SmsConfig = {
  // Disable SMS sending in development
  enabled: process.env['NODE_ENV'] !== 'development',

  // Development mode settings
  developmentMode: process.env['NODE_ENV'] === 'development',

  // Log SMS details in development instead of sending
  logSmsInDevelopment: true,

  // Return mock responses instead of real API calls
  mockResponses: process.env['NODE_ENV'] === 'development',
};

/**
 * Check if SMS service is enabled
 */
export function isSmsEnabled(): boolean {
  return smsConfig.enabled;
}

/**
 * Check if we're in development mode
 */
export function isDevelopmentMode(): boolean {
  return smsConfig.developmentMode;
}

/**
 * Get development mode message
 */
export function getDevelopmentModeMessage(): string {
  return 'SMS sending disabled in development mode';
}

/**
 * Log SMS details in development
 */
export function logSmsInDevelopment(
  type: 'OTP' | 'CUSTOM' | 'TEMPLATE',
  mobileNumber: string,
  data: any,
): void {
  if (smsConfig.logSmsInDevelopment) {
    notificationLogger.info('🔧 DEVELOPMENT MODE: SMS sending disabled', { event: 'debug_log' });
    notificationLogger.info('📱 Would send SMS to:', { data: mobileNumber, event: 'debug_log' });
    notificationLogger.info('📝 Type:', { data: type, event: 'debug_log' });
    notificationLogger.info('📋 Data:', { data: data, event: 'debug_log' });
    notificationLogger.info('---', { event: 'debug_log' });
  }
}
