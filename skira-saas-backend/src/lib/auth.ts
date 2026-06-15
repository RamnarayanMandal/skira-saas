import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Config } from '../config';

const SALT_ROUNDS = 10;

/**
 * Hashes a plain text password.
 */
export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, SALT_ROUNDS);
};

/**
 * Compares a plain text password with a hash.
 */
export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};

interface JwtPayload {
  userId: string;
  email: string;
}

/**
 * Generates a JWT for a user.
 */
export const generateToken = (payload: JwtPayload): string => {
  const secret = Config.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign(payload, secret, {
    expiresIn: Config.JWT_EXPIRES_IN || '24h',
  } as jwt.SignOptions);
};

/**
 * Verifies a JWT and returns its payload.
 */
export const verifyToken = (token: string): JwtPayload => {
  try {
    const secret = Config.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not configured');
    }
    return jwt.verify(token, secret) as JwtPayload;
  } catch (error) {
    // Pass the original error in the `cause` property
    throw new Error('Invalid or expired token', { cause: error });
  }
};
