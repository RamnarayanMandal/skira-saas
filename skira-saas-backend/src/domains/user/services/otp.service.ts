import { prisma } from '../../../lib/prisma';
import {
  generateOtp,
  hashOtp,
  verifyOtp,
  getOtpExpiry,
  isOtpExpired,
} from '../../../shared/utils/otp';
import { smsService } from '../../notification/services/sms.service';
import { Config } from '../../../config';
import { userLogger } from '../../../lib/logger';

export interface OtpServiceResponse {
  success: boolean;
  message: string;
  data?: any;
}

export class OtpService {
  /**
   * Generate and store OTP for a user by mobile number
   */
  async generateAndStoreOtp(_userId: string, mobileNumber: string): Promise<OtpServiceResponse> {
    try {
      // Invalidate any existing unused OTPs for this user
      await prisma.otp.updateMany({
        where: {
          identifier: mobileNumber,
          isUsed: false,
        },
        data: {
          isUsed: true,
        },
      });

      // Generate new OTP
      const otpCode = generateOtp();

      userLogger.info('otpCode.................................', {
        data: otpCode,
        event: 'debug_log',
      });
      const hashedOtp = await hashOtp(otpCode);
      const expiresAt = getOtpExpiry();

      // Store OTP in database
      await prisma.otp.create({
        data: {
          identifier: mobileNumber,
          code: hashedOtp,
          expiresAt,
        },
      });

      // Send OTP via SMS
      const smsResult = await smsService.sendOtp(mobileNumber, otpCode);

      if (!smsResult.success) {
        return {
          success: false,
          message: 'Failed to send OTP. Please try again.',
        };
      }

      return {
        success: true,
        message: 'OTP sent successfully',
        data: {
          identifier: mobileNumber,
          expiresIn: Config.OTP_EXPIRY_MINUTES * 60, // in seconds
        },
      };
    } catch (error) {
      userLogger.error('Generate OTP Error:', { event: 'debug_error' });
      return {
        success: false,
        message: 'Failed to generate OTP',
      };
    }
  }

  /**
   * Verify OTP for a user
   */
  async verifyUserOtp(
    _userId: string,
    mobileNumber: string,
    otpCode: string,
  ): Promise<OtpServiceResponse> {
    try {
      // Find the most recent unused OTP for this user
      const otpRecord = await prisma.otp.findFirst({
        where: {
          identifier: mobileNumber,
          isUsed: false,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      if (!otpRecord) {
        return {
          success: false,
          message: 'No valid OTP found. Please request a new one.',
        };
      }

      // Check if OTP is expired
      if (isOtpExpired(otpRecord.expiresAt)) {
        return {
          success: false,
          message: 'OTP has expired. Please request a new one.',
        };
      }

      // Verify OTP
      const isValidOtp = await verifyOtp(otpCode, otpRecord.code);

      if (!isValidOtp) {
        return {
          success: false,
          message: 'Invalid OTP. Please try again.',
        };
      }

      // Mark OTP as used
      await prisma.otp.update({
        where: {
          id: otpRecord.id,
        },
        data: {
          isUsed: true,
        },
      });

      return {
        success: true,
        message: 'OTP verified successfully',
      };
    } catch (error) {
      userLogger.error('Verify OTP Error:', { event: 'debug_error' });
      return {
        success: false,
        message: 'Failed to verify OTP',
      };
    }
  }

  /**
   * Clean up expired OTPs (should be run periodically)
   */
  async cleanupExpiredOtps(): Promise<void> {
    try {
      await prisma.otp.deleteMany({
        where: {
          expiresAt: {
            lt: new Date(),
          },
        },
      });

      userLogger.info('Cleaned up ${result.count} expired OTPs', { event: 'debug_log' });
    } catch (error) {
      userLogger.error('Cleanup OTPs Error:', { event: 'debug_error' });
    }
  }

  /**
   * Get OTP statistics for monitoring
   */
  async getOtpStats(): Promise<{
    totalActive: number;
    totalExpired: number;
    totalUsed: number;
  }> {
    try {
      const now = new Date();

      const [totalActive, totalExpired, totalUsed] = await Promise.all([
        prisma.otp.count({
          where: {
            isUsed: false,
            expiresAt: {
              gt: now,
            },
          },
        }),
        prisma.otp.count({
          where: {
            isUsed: false,
            expiresAt: {
              lte: now,
            },
          },
        }),
        prisma.otp.count({
          where: {
            isUsed: true,
          },
        }),
      ]);
      return {
        totalActive,
        totalExpired,
        totalUsed,
      };
    } catch (error) {
      userLogger.error('Get OTP Stats Error:', { event: 'debug_error' });
      return {
        totalActive: 0,
        totalExpired: 0,
        totalUsed: 0,
      };
    }
  }
}

// Export singleton instance
export const otpService = new OtpService();
