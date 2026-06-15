/**
 * Cryptographic Utilities
 *
 * Utilities for generating secure API keys, tokens, and hashing
 */

import crypto from 'crypto';
import bcrypt from 'bcryptjs';

/**
 * Generate a secure API key with prefix
 */
export function generateApiKey(prefix: string = 'sk'): {
  key: string;
  hashedKey: string;
  keyPrefix: string;
} {
  // Generate random bytes for the key
  const randomBytes = crypto.randomBytes(32);
  const keyPart = randomBytes
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

  const fullKey = `${prefix}_${keyPart}`;

  // Hash the key for storage
  const hashedKey = bcrypt.hashSync(fullKey, 12);

  // Extract prefix for identification (first 8 characters after prefix)
  const keyPrefix = fullKey.substring(0, Math.min(fullKey.length, prefix.length + 9));

  return {
    key: fullKey,
    hashedKey,
    keyPrefix,
  };
}

/**
 * Verify an API key against its hash
 */
export function verifyApiKey(key: string, hashedKey: string): boolean {
  return bcrypt.compareSync(key, hashedKey);
}

/**
 * Generate a secure webhook secret
 */
export function generateWebhookSecret(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Generate a secure invite token
 */
export function generateInviteToken(): string {
  return crypto.randomBytes(24).toString('base64url');
}

/**
 * Generate organization slug from name
 */
export function generateSlug(name: string, suffix?: string): string {
  let slug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

  if (suffix) {
    slug += `-${suffix}`;
  }

  return slug;
}

/**
 * Hash a password
 */
export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 12);
}

/**
 * Verify a password against its hash
 */
export function verifyPassword(password: string, hashedPassword: string): boolean {
  return bcrypt.compareSync(password, hashedPassword);
}

/**
 * Generate a secure random token
 */
export function generateSecureToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Generate HMAC signature for webhooks
 */
export function generateWebhookSignature(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('hex');
}

/**
 * Verify webhook signature
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string,
): boolean {
  const expectedSignature = generateWebhookSignature(payload, secret);
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex'),
  );
}

/**
 * Generate a secure OTP
 */
export function generateOTP(length: number = 6): string {
  const digits = '0123456789';
  let otp = '';

  for (let i = 0; i < length; i++) {
    const randomIndex = crypto.randomInt(0, digits.length);
    // Secure array access with bounds checking
    if (randomIndex >= 0 && randomIndex < digits.length) {
      otp += digits.charAt(randomIndex);
    }
  }

  return otp;
}

/**
 * Encrypt sensitive data
 */
export function encryptData(data: string, key: string): { encrypted: string; iv: string } {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher('aes-256-cbc', key);

  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  return {
    encrypted,
    iv: iv.toString('hex'),
  };
}

/**
 * Decrypt sensitive data
 */
export function decryptData(encryptedData: string, key: string, _iv: string): string {
  const decipher = crypto.createDecipher('aes-256-cbc', key);

  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}
