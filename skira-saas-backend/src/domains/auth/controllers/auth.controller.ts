import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { userService } from '../../user/services/user.service';
// import { oauthService } from '../services/oauth/oauth/OAuthService';

const successResponse = (message: string, data?: any) => ({
  success: true,
  message,
  data,
});

const errorResponse = (message: string, error?: any) => ({
  success: false,
  message,
  error,
});

export class AuthController {
  /**
   * Enterprise signup with email, password, and mobile number (all required)
   * POST /api/v1/auth/signup
   */
  async enterpriseSignup(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, mobileNumber, fullName } = req.body;

      // Validate all required fields
      if (!email || !password || !mobileNumber || !fullName) {
        res
          .status(400)
          .json(errorResponse('Email, password, mobile number, and full name are required'));
        return;
      }

      // Validate mobile number format
      const mobileValidation = authService.validateMobileNumber(mobileNumber);
      if (!mobileValidation.valid) {
        res.status(400).json(errorResponse(mobileValidation.message || 'Invalid mobile number'));
        return;
      }

      // Validate email format
      const emailValidation = userService.validateEmail(email);
      if (!emailValidation.valid) {
        res.status(400).json(errorResponse(emailValidation.message || 'Invalid email format'));
        return;
      }

      // Validate password strength
      const passwordValidation = userService.validatePassword(password);
      if (!passwordValidation.valid) {
        res
          .status(400)
          .json(errorResponse(passwordValidation.message || 'Invalid password format'));
        return;
      }

      const result = await authService.enterpriseSignup(email, password, mobileNumber, fullName);

      if (result.success && result.tokens) {
        res.status(201).json(
          successResponse(result.message, {
            accessToken: result.tokens.accessToken,
            refreshToken: result.tokens.refreshToken,
            user: result.user,
          }),
        );
      } else {
        res.status(400).json(errorResponse(result.message));
      }
    } catch (error) {
      console.error('Enterprise Signup Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Enterprise signin with email/mobile and password
   * POST /api/v1/auth/signin
   */
  async enterpriseSignin(req: Request, res: Response): Promise<void> {
    try {
      const { identifier, password } = req.body;

      // Validate inputs
      if (!identifier || !password) {
        res.status(400).json(errorResponse('Email/mobile number and password are required'));
        return;
      }

      const result = await authService.enterpriseSignin(identifier, password, req);

      if (result.success && result.tokens) {
        res.status(200).json(
          successResponse(result.message, {
            accessToken: result.tokens.accessToken,
            refreshToken: result.tokens.refreshToken,
            user: result.user,
          }),
        );
      } else {
        res.status(401).json(errorResponse(result.message));
      }
    } catch (error) {
      console.error('Enterprise Signin Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Generate OTP for mobile registration/login
   * POST /api/v1/auth/otp/generate
   */
  async generateOtp(req: Request, res: Response): Promise<void> {
    try {
      const { mobileNumber, email, fullName } = req.body;

      // Validate mobile number format
      const validation = authService.validateMobileNumber(mobileNumber);
      if (!validation.valid) {
        res.status(400).json(errorResponse(validation.message || 'Invalid mobile number'));
        return;
      }

      // Validate email if provided
      if (email) {
        const emailValidation = userService.validateEmail(email);
        if (!emailValidation.valid) {
          res.status(400).json(errorResponse(emailValidation.message || 'Invalid email format'));
          return;
        }
      }

      const result = await authService.generateOtp(mobileNumber, {
        email: email?.trim(),
        fullName: fullName?.trim(),
      });

      if (result.success) {
        res.status(200).json(successResponse(result.message, result.data));
      } else {
        res.status(400).json(errorResponse(result.message));
      }
    } catch (error) {
      console.error('Generate OTP Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Verify OTP and complete login
   * POST /api/v1/auth/otp/verify
   */
  async verifyOtp(req: Request, res: Response): Promise<void> {
    try {
      const { mobileNumber, otp } = req.body;

      // Validate inputs
      const validation = authService.validateMobileNumber(mobileNumber);
      if (!validation.valid) {
        res.status(400).json(errorResponse(validation.message || 'Invalid mobile number'));
        return;
      }

      if (!otp || otp.length !== 6) {
        res.status(400).json(errorResponse('Invalid OTP format'));
        return;
      }

      const result = await authService.verifyOtp(mobileNumber, otp, req);

      if (result.success && result.tokens) {
        res.status(200).json(
          successResponse(result.message, {
            accessToken: result.tokens.accessToken,
            refreshToken: result.tokens.refreshToken,
            user: result.user,
          }),
        );
      } else {
        res.status(400).json(errorResponse(result.message));
      }
    } catch (error) {
      console.error('Verify OTP Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Get authentication statistics (admin endpoint)
   * GET /api/v1/auth/stats
   */
  async getAuthStats(_req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.getAuthStats();

      if (result.success) {
        res
          .status(200)
          .json(successResponse('Authentication statistics retrieved successfully', result.data));
      } else {
        res.status(500).json(errorResponse(result.message));
      }
    } catch (error) {
      console.error('Get Auth Stats Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Get OAuth authorization URL
   * POST /api/v1/auth/oauth/authorize
   */
  async getOAuthAuthUrl(_req: Request, res: Response): Promise<void> {
    try {
      // TODO: Uncomment after OAuth service is fixed
      const result = { success: false, message: 'OAuth service temporarily disabled' };

      if (result.success) {
        res.status(200).json(successResponse(result.message, {}));
      } else {
        res.status(400).json(errorResponse(result.message));
      }
    } catch (error) {
      console.error('OAuth Auth URL Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * OAuth signup
   * POST /api/v1/auth/oauth/signup
   */
  async oauthSignup(_req: Request, res: Response): Promise<void> {
    try {
      // TODO: Uncomment after OAuth service is fixed
      const result = { success: false, message: 'OAuth service temporarily disabled' };

      if (result.success) {
        res.status(201).json(successResponse(result.message, {}));
      } else {
        res.status(400).json(errorResponse(result.message));
      }
    } catch (error) {
      console.error('OAuth Signup Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * OAuth signin
   * POST /api/v1/auth/oauth/signin
   */
  async oauthSignin(_req: Request, res: Response): Promise<void> {
    try {
      // TODO: Uncomment after OAuth service is fixed
      const result = { success: false, message: 'OAuth service temporarily disabled' };

      if (result.success) {
        res.status(200).json(successResponse(result.message, {}));
      } else {
        res.status(401).json(errorResponse(result.message));
      }
    } catch (error) {
      console.error('OAuth Signin Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Get available OAuth providers
   * GET /api/v1/auth/oauth/providers
   */
  async getOAuthProviders(_req: Request, res: Response): Promise<void> {
    try {
      // TODO: Uncomment after OAuth service is fixed
      // const providers = oauthService.getAvailableProviders();
      const providers: string[] = [];

      res.status(200).json(
        successResponse('Available OAuth providers retrieved successfully', {
          providers,
          total: providers.length,
        }),
      );
    } catch (error) {
      console.error('Get OAuth Providers Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Refresh access token using refresh token
   * POST /api/v1/auth/refresh
   */
  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      // Validate refresh token
      if (!refreshToken) {
        res.status(400).json(errorResponse('Refresh token is required'));
        return;
      }

      const result = await authService.refreshToken(refreshToken);

      if (result.success && result.tokens) {
        res.status(200).json(
          successResponse(result.message, {
            accessToken: result.tokens.accessToken,
            refreshToken: result.tokens.refreshToken,
            user: result.user,
          }),
        );
      } else {
        res.status(401).json(errorResponse(result.message));
      }
    } catch (error) {
      console.error('Refresh Token Controller Error:', error);
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  /**
   * Health check for authentication service
   * GET /api/v1/auth/health
   */
  async healthCheck(_req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.healthCheck();

      if (result.status === 'healthy') {
        res.status(200).json(result);
      } else {
        res.status(503).json(result);
      }
    } catch (error) {
      console.error('Health Check Controller Error:', error);
      res.status(503).json({
        status: 'unhealthy',
        errors: ['Authentication service error'],
      });
    }
  }
}

// Export singleton instance
export const authController = new AuthController();
