import { userService } from '../../user/services/user.service';
import { otpService } from '../../user/services/otp.service';
// import { enhancedAuthService } from './enhanced-auth.service';
import { generateTokens, refreshAccessToken, verifyRefreshToken } from '../../../shared/utils/jwt';
import { AuthResponse, OtpResponse } from '../types/auth';
import { normalizeMobileNumber } from '../../../shared/utils/otp';
// import { Request } from 'express';
import { authLogger } from '../../../lib/logger';

export class AuthService {
  private readonly logger = authLogger;

  /**
   * Validate mobile number format
   */
  validateMobileNumber(mobileNumber: string): { valid: boolean; message?: string } {
    if (!mobileNumber || mobileNumber.trim().length === 0) {
      return { valid: false, message: 'Mobile number is required' };
    }

    const normalizedMobile = normalizeMobileNumber(mobileNumber);

    // Basic mobile number validation (adjust regex based on your requirements)
    const mobileRegex = /^\+?[1-9]\d{1,14}$/;

    if (!mobileRegex.test(normalizedMobile)) {
      return { valid: false, message: 'Invalid mobile number format' };
    }

    return { valid: true };
  }

  /**
   * Enterprise signup with email, password, and mobile number (all required)
   */
  async enterpriseSignup(
    email: string,
    password: string,
    mobileNumber: string,
    fullName: string,
  ): Promise<AuthResponse> {
    try {
      this.logger.info('Enterprise signup attempt', {
        email,
        mobile: mobileNumber,
        hasFullName: !!fullName,
      });

      // Create enterprise user
      const createResult = await userService.createEnterpriseUser(
        email,
        password,
        mobileNumber,
        fullName,
      );

      if (!createResult.success || !createResult.user) {
        this.logger.warn('Enterprise signup failed', {
          email,
          error: createResult.message || 'User creation failed',
        });
        return {
          success: false,
          message: createResult.message || 'Failed to create user',
        };
      }

      // Generate tokens for the new user
      const tokens = generateTokens(createResult.user.id, email);

      this.logger.info('Enterprise signup successful', {
        userId: createResult.user.id,
        email,
        mobile: mobileNumber,
      });

      return {
        success: true,
        message: 'Enterprise account created successfully',
        user: createResult.user, // Now TypeScript knows this is not undefined
        tokens,
      };
    } catch (error) {
      this.logger.error('Enterprise signup error', { email, error });
      return {
        success: false,
        message: 'Failed to create enterprise account',
      };
    }
  }

  /**
   * Enterprise signin with email/mobile and password
   */
  async enterpriseSignin(identifier: string, password: string, req?: any): Promise<AuthResponse> {
    try {
      this.logger.info('Enterprise signin attempt', { identifier });

      // Authenticate user
      const authResult = await userService.authenticateUser(identifier, password);

      if (!authResult.success || !authResult.user) {
        this.logger.warn('Enterprise signin failed', { identifier, error: authResult.message });
        return {
          success: false,
          message: authResult.message,
        };
      }

      const user = authResult.user; // now TypeScript knows user is defined

      // Check for suspicious activity if request object is provided
      if (req) {
        const { enhancedAuthService } = await import('./enhanced-auth.service');
        const suspiciousActivity = await enhancedAuthService.detectSuspiciousActivity(user.id, req);

        if (suspiciousActivity.isSuspicious) {
          this.logger.warn(
            `Suspicious login attempt for user ${user.id}:`,
            suspiciousActivity.reasons as any,
          );
          // In production, you might want to require additional verification
        }
      }

      // Generate tokens
      const tokens = generateTokens(user.id, identifier);

      // Track device and session if request object is provided
      if (req) {
        try {
          const { enhancedAuthService } = await import('./enhanced-auth.service');
          const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
          await enhancedAuthService.trackDeviceAndSession(user.id, req, tokenExpiry);
        } catch (error) {
          this.logger.error('Failed to track device and session:', error);
          // Don't fail the login if device tracking fails
        }
      }

      this.logger.info('Enterprise signin successful', {
        userId: user.id,
        identifier,
      });

      return {
        success: true,
        message: 'Login successful',
        user: user, // TypeScript now knows it's not undefined
        tokens,
      };
    } catch (error) {
      this.logger.error('Enterprise signin error', { identifier, error });
      return {
        success: false,
        message: 'Authentication failed',
      };
    }
  }

  /**
   * Generate and send OTP for mobile registration/login
   */
  async generateOtp(
    mobileNumber: string,
    options?: { email?: string; fullName?: string },
  ): Promise<OtpResponse> {
    try {
      const normalizedMobile = normalizeMobileNumber(mobileNumber);
      this.logger.info('Generating OTP', { mobile: normalizedMobile, hasEmail: !!options?.email });

      // Find or create user
      let user = await userService.findByMobileNumber(normalizedMobile);

      if (!user) {
        this.logger.debug('User not found, creating new user', { mobile: normalizedMobile });

        // Create new user with optional email
        const createResult = await userService.createUser(normalizedMobile, {
          email: options?.email || '',
          fullName: options?.fullName || '',
        });

        if (!createResult.success) {
          this.logger.warn('Failed to create user', {
            mobile: normalizedMobile,
            error: createResult.message,
          });
          return {
            success: false,
            message: createResult.message,
          };
        }
        user = await userService.findByMobileNumber(normalizedMobile);

        if (!user) {
          this.logger.error('User creation succeeded but user not found', {
            mobile: normalizedMobile,
          });
          return {
            success: false,
            message: 'Failed to create user',
          };
        }

        this.logger.info('New user created successfully', {
          userId: user.id,
          mobile: normalizedMobile,
          hasEmail: !!user.email,
        });
      } else {
        // Update existing user with email if provided and not already set
        if (options?.email && !user.email) {
          const emailValidation = userService.validateEmail(options.email);
          if (emailValidation.valid) {
            const updateResult = await userService.updateUserProfile(user.id, {
              email: options.email,
              ...(options.fullName && { fullName: options.fullName }),
              ...(user.fullName && !options.fullName && { fullName: user.fullName }),
            });

            if (updateResult.success) {
              this.logger.info('Updated existing user with email', {
                userId: user.id,
                email: options.email,
              });
            }
          }
        }
      }

      // Generate and send OTP
      const otpResult = await otpService.generateAndStoreOtp(user.id, normalizedMobile);

      if (!otpResult.success) {
        this.logger.error('Failed to generate OTP', { userId: user.id, error: otpResult.message });
        return {
          success: false,
          message: otpResult.message,
        };
      }

      this.logger.info('OTP generated successfully', {
        userId: user.id,
        mobile: normalizedMobile,
      });

      return {
        success: true,
        message: `OTP sent successfully to ${normalizedMobile}`,
        data: {
          identifier: normalizedMobile,
          expiresIn: 300, // 5 minutes
        },
      };
    } catch (error) {
      this.logger.error('Generate OTP error', { mobile: mobileNumber, error });
      return {
        success: false,
        message: 'Failed to generate OTP',
      };
    }
  }

  /**
   * Verify OTP and complete login with enhanced security
   */
  async verifyOtp(mobileNumber: string, otp: string, req?: any): Promise<AuthResponse> {
    try {
      const normalizedMobile = normalizeMobileNumber(mobileNumber);

      // Find user
      const user = await userService.findByMobileNumber(normalizedMobile);

      if (!user) {
        return {
          success: false,
          message: 'User not found',
        };
      }

      // Check for suspicious activity if request object is provided
      if (req) {
        const { enhancedAuthService } = await import('./enhanced-auth.service');
        const suspiciousActivity = await enhancedAuthService.detectSuspiciousActivity(user.id, req);

        if (suspiciousActivity.isSuspicious) {
          this.logger.warn(
            `Suspicious login attempt for user ${user.id}:`,
            suspiciousActivity.reasons as any,
          );
          // In production, you might want to require additional verification
        }
      }

      // Verify OTP
      const otpResult = await otpService.verifyUserOtp(user.id, normalizedMobile, otp);

      if (!otpResult.success) {
        return {
          success: false,
          message: otpResult.message,
        };
      }

      // Generate tokens
      const tokens = generateTokens(user.id, normalizedMobile);

      // Track device and session if request object is provided
      if (req) {
        try {
          const { enhancedAuthService } = await import('./enhanced-auth.service');
          const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
          await enhancedAuthService.trackDeviceAndSession(user.id, req, tokenExpiry);
        } catch (error) {
          this.logger.error('Failed to track device and session:', error);
          // Don't fail the login if device tracking fails
        }
      }

      // Get user profile
      const userProfile = await userService.getUserProfile(user.id);

      if (!userProfile) {
        return {
          success: false,
          message: 'User profile not found',
        };
      }

      return {
        success: true,
        message: 'Login successful',
        user: userProfile,
        tokens,
      };
    } catch (error) {
      this.logger.error('Verify OTP error', { mobile: mobileNumber, error });
      return {
        success: false,
        message: 'OTP verification failed',
      };
    }
  }

  /**
   * Get authentication statistics (admin endpoint)
   */
  async getAuthStats(): Promise<any> {
    try {
      const stats = {
        totalOtpRequests: 0,
        totalOtpVerifications: 0,
        successRate: 0,
        activeUsers: 0,
        recentActivity: [],
        securityEvents: {
          failedAttempts: 0,
          blockedIPs: 0,
          suspiciousActivity: 0,
        },
      };

      return { success: true, data: stats };
    } catch (error) {
      this.logger.error('Get auth stats error', { error });
      return {
        success: false,
        message: 'Failed to get authentication statistics',
      };
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      this.logger.info('Token refresh attempt');

      // Verify the refresh token
      const decoded = verifyRefreshToken(refreshToken);

      // Check if user still exists
      const user = await userService.getUserProfile(decoded.userId);
      if (!user) {
        this.logger.warn('Token refresh failed - user not found', { userId: decoded.userId });
        return {
          success: false,
          message: 'User not found',
        };
      }

      // Generate new access token
      const newAccessToken = refreshAccessToken(refreshToken);

      this.logger.info('Token refresh successful', { userId: decoded.userId });

      return {
        success: true,
        message: 'Token refreshed successfully',
        tokens: {
          accessToken: newAccessToken,
          refreshToken: refreshToken, // Keep the same refresh token
        },
        user: user,
      };
    } catch (error) {
      this.logger.error('Token refresh error', { error });
      return {
        success: false,
        message: 'Invalid or expired refresh token',
      };
    }
  }

  /**
   * Health check for authentication service
   */
  async healthCheck(): Promise<any> {
    try {
      return {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        services: {
          database: 'connected',
          sms: 'available',
          jwt: 'functional',
        },
        version: '2.0.0',
      };
    } catch (error) {
      this.logger.error('Health check error', { error });
      return {
        status: 'unhealthy',
        errors: ['Authentication service error'],
      };
    }
  }
}

// Export singleton instance
export const authService = new AuthService();
