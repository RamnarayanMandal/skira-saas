import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, extractTokenFromHeader } from '../../../../shared/utils/jwt';
import { userService } from '../../../user/services/user.service';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    id?: string; // Alias for compatibility
    email?: string;
    mobile?: string;
    mobileNumber?: string;
    organizationId?: string;
    teamId?: string;
  };
}

/**
 * Middleware to authenticate JWT tokens
 */
export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token required',
      });
      return;
    }

    // Verify the token
    const decoded = verifyAccessToken(token);

    // Verify user still exists and get profile
    const userProfile = await userService.getUserProfile(decoded.userId);
    if (!userProfile) {
      res.status(401).json({
        success: false,
        message: 'Invalid token: user not found',
      });
      return;
    }

    // Attach user info to request
    req.user = {
      userId: decoded.userId,
      id: decoded.userId, // Alias for compatibility
      mobileNumber: decoded.mobileNumber,
      organizationId: (decoded as any).organizationId, // Add if available in token
      teamId: (decoded as any).teamId, // Add if available in token
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
};

/**
 * Optional authentication middleware - doesn't throw error if no token
 */
export const optionalAuthMiddleware = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (token) {
      const decoded = verifyAccessToken(token);
      const userProfile = await userService.getUserProfile(decoded.userId);

      if (userProfile) {
        req.user = {
          userId: decoded.userId,
          mobileNumber: decoded.mobileNumber,
        };
      }
    }

    next();
  } catch (error) {
    // Silently continue without authentication for optional auth
    // Optional auth failed, continuing without authentication
    next();
  }
};
