/**
 * @file password-generator.ts
 * @description Utility functions for generating secure passwords
 */

/**
 * Generate a secure random password
 * @param length - Length of the password (default: 12)
 * @param includeSpecialChars - Whether to include special characters (default: true)
 * @returns Generated password
 */
// Generate secure password
export function generateSecurePassword(
  length: number = 12,
  includeSpecialChars: boolean = true,
): string {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  let charset = lowercase + uppercase + numbers;
  if (includeSpecialChars) {
    charset += specialChars;
  }

  let password = '';

  // Ensure at least one character from each required category
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];

  if (includeSpecialChars) {
    password += specialChars[Math.floor(Math.random() * specialChars.length)];
  }

  // Fill the rest with random characters
  for (let i = password.length; i < length; i++) {
    password += charset[Math.floor(Math.random() * charset.length)];
  }

  // Shuffle the password to avoid predictable patterns
  return password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('');
}

/**
 * Generate a user-friendly password (no special characters)
 * @param length - Length of the password (default: 10)
 * @returns Generated password
 */
export function generateUserFriendlyPassword(length: number = 10): string {
  return generateSecurePassword(length, false);
}

/**
 * Generate a temporary password for invitations
 * @returns Generated temporary password
 */
export function generateTemporaryPassword(): string {
  return generateSecurePassword(10, false); // No special chars for easier typing
}
