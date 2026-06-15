import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Config } from '../../config';

/**
 * Generate a cryptographically secure random OTP
 */
export const generateOtp = (): string => {
  const length = Config.OTP_LENGTH;

  // Use crypto.randomInt for better security
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;

  // Generate cryptographically secure random number
  const randomValue = crypto.randomInt(min, max + 1);
  return randomValue.toString().padStart(length, '0');
};

/**
 * Hash OTP using bcrypt for secure storage with configurable rounds
 */
export const hashOtp = async (otp: string): Promise<string> => {
  const saltRounds = Config.BCRYPT_ROUNDS;
  return await bcrypt.hash(otp, saltRounds);
};

/**
 * Verify OTP against stored hash
 */
export const verifyOtp = async (otp: string, hashedOtp: string): Promise<boolean> => {
  return await bcrypt.compare(otp, hashedOtp);
};

/**
 * Get OTP expiry time
 */
export const getOtpExpiry = (): Date => {
  const minutes = Config.OTP_EXPIRY_MINUTES;
  return new Date(Date.now() + minutes * 60 * 1000);
};

/**
 * Check if OTP is expired
 */
export const isOtpExpired = (expiresAt: Date): boolean => {
  return new Date() > expiresAt;
};

/**
 * Normalize mobile number to +91 format
 */
export const normalizeMobileNumber = (mobile: string): string => {
  // Remove all non-digit characters
  const digits = mobile.replace(/\D/g, '');

  // Handle different formats
  if (digits.startsWith('91') && digits.length === 12) {
    return '+' + digits;
  } else if (digits.length === 10) {
    return '+91' + digits;
  } else if (digits.length === 11 && digits.startsWith('0')) {
    return '+91' + digits.substring(1);
  }

  return mobile; // Return as-is if format is unclear
};

/**
 * Validate Indian mobile number format
 */
export const isValidIndianMobile = (mobile: string): boolean => {
  const normalized = normalizeMobileNumber(mobile);
  const regex = /^\+91[6-9]\d{9}$/;
  return regex.test(normalized);
};
