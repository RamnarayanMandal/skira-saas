import jwt, { SignOptions, Algorithm } from 'jsonwebtoken';
import { Config } from '../../config';
import { JWTPayload, AuthTokens } from '../../domains/auth/types/auth';
import crypto from 'crypto';

// Blacklisted tokens (in production, use Redis or database)
const tokenBlacklist = new Set<string>();

/**
 * Generate cryptographically secure random string for JWT ID
 */
const generateJwtId = (): string => {
  return crypto.randomBytes(16).toString('hex');
};

/**
 * Generate access and refresh tokens for a user with enhanced security
 */
export const generateTokens = (userId: string, mobileNumber: string): AuthTokens => {
  const now = Math.floor(Date.now() / 1000);
  const jwtId = generateJwtId();

  const accessPayload: JWTPayload & {
    iat: number;
    jti: string;
  } = {
    userId,
    mobileNumber,
    type: 'access',
    iat: now,
    jti: jwtId,
  };

  const refreshPayload: JWTPayload & {
    iat: number;
    jti: string;
  } = {
    userId,
    mobileNumber,
    type: 'refresh',
    iat: now,
    jti: generateJwtId(),
  };

  const accessOptions: SignOptions = {
    expiresIn: Config.JWT_EXPIRES_IN as any,
    algorithm: Config.JWT_ALGORITHM as Algorithm,
    issuer: 'skira-backend',
    audience: 'skira-client',
  };

  const refreshOptions: SignOptions = {
    expiresIn: Config.JWT_REFRESH_EXPIRES_IN as any,
    algorithm: Config.JWT_ALGORITHM as Algorithm,
    issuer: 'skira-backend',
    audience: 'skira-client',
  };

  const accessToken = jwt.sign(accessPayload, Config.JWT_SECRET, accessOptions);
  const refreshToken = jwt.sign(refreshPayload, Config.JWT_REFRESH_SECRET, refreshOptions);

  return { accessToken, refreshToken };
};

/**
 * Verify access token with enhanced security checks
 */
export const verifyAccessToken = (token: string): JWTPayload => {
  try {
    // Check if token is blacklisted
    if (tokenBlacklist.has(token)) {
      throw new Error('Token has been revoked');
    }

    const decoded = jwt.verify(token, Config.JWT_SECRET, {
      algorithms: [Config.JWT_ALGORITHM as Algorithm],
      issuer: 'skira-backend',
      audience: 'skira-client',
    }) as JWTPayload;

    // Validate token type
    if (decoded.type !== 'access') {
      throw new Error('Invalid token type');
    }

    return decoded;
  } catch (error) {
    console.error('Access token verification failed:', error);
    throw new Error('Invalid access token');
  }
};

/**
 * Verify refresh token with enhanced security checks
 */
export const verifyRefreshToken = (token: string): JWTPayload => {
  try {
    // Check if token is blacklisted
    if (tokenBlacklist.has(token)) {
      throw new Error('Token has been revoked');
    }

    const decoded = jwt.verify(token, Config.JWT_REFRESH_SECRET, {
      algorithms: [Config.JWT_ALGORITHM as Algorithm],
      issuer: 'skira-backend',
      audience: 'skira-client',
    }) as JWTPayload;

    // Validate token type
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type');
    }

    return decoded;
  } catch (error) {
    console.error('Refresh token verification failed:', error);
    throw new Error('Invalid refresh token');
  }
};

/**
 * Extract token from Authorization header
 */
export const extractTokenFromHeader = (authHeader?: string): string | null => {
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
};

/**
 * Generate a new access token using refresh token
 */
export const refreshAccessToken = (refreshToken: string): string => {
  const decoded = verifyRefreshToken(refreshToken);

  const now = Math.floor(Date.now() / 1000);
  const jwtId = generateJwtId();

  const newAccessPayload: JWTPayload & {
    iat: number;
    jti: string;
  } = {
    userId: decoded.userId,
    mobileNumber: decoded.mobileNumber,
    type: 'access',
    iat: now,
    jti: jwtId,
  };

  const options: SignOptions = {
    expiresIn: Config.JWT_EXPIRES_IN as any,
    algorithm: Config.JWT_ALGORITHM as Algorithm,
    issuer: 'skira-backend',
    audience: 'skira-client',
  };

  return jwt.sign(newAccessPayload, Config.JWT_SECRET, options);
};

/**
 * Blacklist a token (token revocation)
 */
export const blacklistToken = (token: string): void => {
  tokenBlacklist.add(token);

  // In production, you would store this in Redis or database with TTL
  // setTimeout(() => tokenBlacklist.delete(token), 24 * 60 * 60 * 1000); // 24h cleanup
};

/**
 * Check if token is blacklisted
 */
export const isTokenBlacklisted = (token: string): boolean => {
  return tokenBlacklist.has(token);
};

/**
 * Clear expired tokens from blacklist (cleanup utility)
 */
export const cleanupBlacklist = (): void => {
  // In production, implement proper cleanup logic
  // This is a placeholder for Redis/DB cleanup
};
