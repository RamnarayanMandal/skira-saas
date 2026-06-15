import { Response } from 'express';
import { userService } from '../services/user.service';
import { AuthenticatedRequest } from '../../../shared/middlewares/auth';
// import { z } from 'zod';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

const successResponse = <T>(message: string, data?: T): ApiResponse<T> =>
  ({
    success: true,
    message,
    ...(data !== undefined && { data }),
  }) as ApiResponse<T>;

const errorResponse = (message: string, error?: string): ApiResponse => ({
  success: false,
  message,
  ...(error && { error }),
});

export class UserController {
  /**
   * Get current user profile
   * GET /api/v1/users/me
   */
  async getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(errorResponse('Unauthorized'));
        return;
      }

      const userProfile = await userService.getUserProfile(req.user.userId);

      if (!userProfile) {
        res.status(404).json(errorResponse('User not found'));
        return;
      }

      res.status(200).json(successResponse('Profile retrieved successfully', userProfile));
    } catch (error) {
      console.error('Get Profile Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Update user profile
   * PUT /api/v1/users/me
   */
  async updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(errorResponse('Unauthorized'));
        return;
      }

      const { name, email } = req.body;

      // Validate input
      if (!name && !email) {
        res.status(400).json(errorResponse('At least one field (name or email) is required'));
        return;
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json(errorResponse('Invalid email format'));
        return;
      }

      const result = await userService.updateUserProfile(req.user.userId, {
        fullName: name?.trim(),
        email: email?.trim(),
      });

      if (result.success) {
        res.status(200).json(successResponse(result.message, result.user));
      } else {
        res.status(400).json(errorResponse(result.message));
      }
    } catch (error) {
      console.error('Update Profile Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Get user statistics (admin endpoint)
   * GET /api/v1/users/stats
   */
  async getUserStats(_req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const stats = await userService.getUserStats();
      res.status(200).json(successResponse('User stats retrieved successfully', stats));
    } catch (error) {
      console.error('Get User Stats Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Health check for user service
   * GET /api/v1/users/health
   */
  async healthCheck(_req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      res.status(200).json(
        successResponse('User service is healthy', {
          timestamp: new Date().toISOString(),
          service: 'user',
          version: '1.0.0',
        }),
      );
    } catch (error) {
      console.error('User Health Check Error:', error);
      res.status(500).json(errorResponse('Service unavailable'));
    }
  }
}

// Export singleton instance
export const userController = new UserController();
