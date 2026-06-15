import { PrismaClient, User, AuthMethod } from '@prisma/client';
import { normalizeMobileNumber } from '../../../shared/utils/otp';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient({
  log: ['error'], // Only log errors, disable query logging
});

export interface UserProfile {
  id: string;
  mobile?: string;
  email?: string;
  fullName?: string;
  authMethod: AuthMethod;
  organizationId?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserServiceResponse {
  success: boolean;
  message: string;
  user?: UserProfile;
}

export class UserService {
  /**
   * Find user by mobile number
   */
  async findByMobileNumber(mobileNumber: string): Promise<User | null> {
    try {
      const normalizedMobile = normalizeMobileNumber(mobileNumber);
      return await prisma.user.findUnique({
        where: { mobile: normalizedMobile },
      });
    } catch (error) {
      console.error('Find user by mobile error:', error);
      return null;
    }
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    try {
      const normalizedEmail = email.toLowerCase().trim();
      return await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
    } catch (error) {
      console.error('Find user by email error:', error);
      return null;
    }
  }

  /**
   * Find user by email or mobile number (for flexible signin)
   */
  async findByIdentifier(identifier: string): Promise<User | null> {
    try {
      // Check if identifier looks like an email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailRegex.test(identifier)) {
        return await this.findByEmail(identifier);
      }

      // Check if identifier looks like a mobile number
      const indianMobileRegex = /^(\+91|91)?[6-9]\d{9}$/;
      if (indianMobileRegex.test(identifier)) {
        return await this.findByMobileNumber(identifier);
      }

      return null;
    } catch (error) {
      console.error('Find user by identifier error:', error);
      return null;
    }
  }

  /**
   * Validate email format
   */
  validateEmail(email: string): { valid: boolean; message?: string } {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || email.trim().length === 0) {
      return { valid: false, message: 'Email is required' };
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!emailRegex.test(normalizedEmail)) {
      return { valid: false, message: 'Invalid email format' };
    }

    if (normalizedEmail.length > 254) {
      return { valid: false, message: 'Email is too long' };
    }

    return { valid: true };
  }

  /**
   * Validate password strength
   */
  validatePassword(password: string): { valid: boolean; message?: string } {
    if (!password || password.length < 8) {
      return { valid: false, message: 'Password must be at least 8 characters' };
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      return {
        valid: false,
        message:
          'Password must contain at least one uppercase letter, one lowercase letter, and one number',
      };
    }

    return { valid: true };
  }

  /**
   * Hash password using bcrypt
   */
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  /**
   * Verify password against hash
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  /**
   * Create a new user with mobile number and optional email (legacy method)
   */
  async createUser(
    mobileNumber: string,
    options?: {
      fullName?: string;
      email?: string;
      authMethod?: AuthMethod;
    },
  ): Promise<UserServiceResponse> {
    try {
      const normalizedMobile = normalizeMobileNumber(mobileNumber);

      // Check if user already exists by mobile
      const existingUserByMobile = await this.findByMobileNumber(normalizedMobile);
      if (existingUserByMobile) {
        return {
          success: false,
          message: 'User already exists with this mobile number',
        };
      }

      // Validate and check email if provided
      if (options?.email) {
        const emailValidation = this.validateEmail(options.email);
        if (!emailValidation.valid) {
          return {
            success: false,
            message: emailValidation.message || 'Invalid email format',
          };
        }

        // Check if email is already taken
        const existingUserByEmail = await this.findByEmail(options.email);
        if (existingUserByEmail) {
          return {
            success: false,
            message: 'User already exists with this email address',
          };
        }
      }

      const newUser = await prisma.user.create({
        data: {
          mobile: normalizedMobile,
          email: options?.email ? options.email.toLowerCase().trim() : null,
          fullName: options?.fullName?.trim() || null,
          authMethod: options?.authMethod || AuthMethod.OTP,
          isActive: true, // Activate user immediately for OTP auth
        },
      });

      const userProfile: UserProfile = {
        id: newUser.id,
        mobile: newUser.mobile || undefined,
        email: newUser.email || undefined,
        fullName: newUser.fullName || undefined,
        isActive: newUser.isActive,
        authMethod: newUser.authMethod,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
      } as UserProfile;

      return {
        success: true,
        message: 'User created successfully',
        user: userProfile,
      };
    } catch (error) {
      console.error('Create user error:', error);
      return {
        success: false,
        message: 'Failed to create user',
      };
    }
  }

  /**
   * Create enterprise user with email, password, and mobile number (all required)
   */
  async createEnterpriseUser(
    email: string,
    password: string,
    mobileNumber: string,
    fullName: string,
  ): Promise<UserServiceResponse> {
    try {
      // Validate all required fields
      const emailValidation = this.validateEmail(email);
      if (!emailValidation.valid) {
        return {
          success: false,
          message: emailValidation.message || 'Invalid email format',
        };
      }

      const passwordValidation = this.validatePassword(password);
      if (!passwordValidation.valid) {
        return {
          success: false,
          message: passwordValidation.message || 'Invalid password format',
        };
      }

      const normalizedEmail = email.toLowerCase().trim();
      const normalizedMobile = normalizeMobileNumber(mobileNumber);

      // Check if user already exists by email
      const existingUserByEmail = await this.findByEmail(normalizedEmail);
      if (existingUserByEmail) {
        return {
          success: false,
          message: 'User already exists with this email address',
        };
      }

      // Check if user already exists by mobile
      const existingUserByMobile = await this.findByMobileNumber(normalizedMobile);
      if (existingUserByMobile) {
        return {
          success: false,
          message: 'User already exists with this mobile number',
        };
      }

      // Hash password
      const hashedPassword = await this.hashPassword(password);

      const newUser = await prisma.user.create({
        data: {
          email: normalizedEmail,
          password: hashedPassword,
          mobile: normalizedMobile,
          fullName: fullName.trim(),
          authMethod: AuthMethod.PASSWORD, // Default to password auth for enterprise users
          isActive: true,
        },
      });

      const userProfile: UserProfile = {
        id: newUser.id,
        email: newUser.email || undefined,
        mobile: newUser.mobile || undefined,
        fullName: newUser.fullName || undefined,
        isActive: newUser.isActive,
        authMethod: newUser.authMethod,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
      } as UserProfile;

      return {
        success: true,
        message: 'Enterprise user created successfully',
        user: userProfile,
      };
    } catch (error) {
      console.error('Create enterprise user error:', error);
      return {
        success: false,
        message: 'Failed to create enterprise user',
      };
    }
  }

  /**
   * Create user with email only (for email-based authentication)
   */
  async createUserWithEmail(
    email: string,
    options?: {
      fullName?: string;
      password?: string;
      authMethod?: AuthMethod;
    },
  ): Promise<UserServiceResponse> {
    try {
      const emailValidation = this.validateEmail(email);
      if (!emailValidation.valid) {
        return {
          success: false,
          message: emailValidation.message || 'Invalid email format',
        };
      }

      const normalizedEmail = email.toLowerCase().trim();

      // Check if user already exists
      const existingUser = await this.findByEmail(normalizedEmail);
      if (existingUser) {
        return {
          success: false,
          message: 'User already exists with this email address',
        };
      }

      // Hash password if provided
      let hashedPassword = null;
      if (options?.password) {
        hashedPassword = await this.hashPassword(options.password);
      }

      const newUser = await prisma.user.create({
        data: {
          email: normalizedEmail,
          fullName: options?.fullName?.trim() || null,
          password: hashedPassword,
          authMethod: options?.authMethod || AuthMethod.PASSWORD,
          isActive: true,
        },
      });

      const userProfile: UserProfile = {
        id: newUser.id,
        email: newUser.email || undefined,
        fullName: newUser.fullName || undefined,
        isActive: newUser.isActive,
        authMethod: newUser.authMethod,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
      } as UserProfile;

      return {
        success: true,
        message: 'User created successfully',
        user: userProfile,
      };
    } catch (error) {
      console.error('Create user with email error:', error);
      return {
        success: false,
        message: 'Failed to create user',
      };
    }
  }

  /**
   * Authenticate user with email/mobile and password
   */
  async authenticateUser(identifier: string, password: string): Promise<UserServiceResponse> {
    try {
      // Find user by email or mobile
      const user = await this.findByIdentifier(identifier);

      if (!user) {
        return {
          success: false,
          message: 'User not found',
        };
      }

      // Check if user has password authentication
      if (!user.password) {
        return {
          success: false,
          message: 'This account does not support password authentication. Please use OTP login.',
        };
      }

      // Verify password
      const isPasswordValid = await this.verifyPassword(password, user.password);
      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Invalid password',
        };
      }

      // Check if user is active
      if (!user.isActive) {
        return {
          success: false,
          message: 'Account is deactivated',
        };
      }

      const userProfile: UserProfile = {
        id: user.id,
        email: user.email || undefined,
        mobile: user.mobile || undefined,
        fullName: user.fullName || undefined,
        isActive: user.isActive,
        authMethod: user.authMethod,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      } as UserProfile;

      return {
        success: true,
        message: 'Authentication successful',
        user: userProfile,
      };
    } catch (error) {
      console.error('Authenticate user error:', error);
      return {
        success: false,
        message: 'Authentication failed',
      };
    }
  }

  /**
   * Get user profile by ID
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      // Fetch user + first organization membership
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          fullName: true,
          email: true,
          mobile: true,
          authMethod: true,
          createdAt: true,
          updatedAt: true,
          organizationMemberships: {
            select: {
              organizationId: true, // just the org ID
            },
            take: 1, // get first organization (if multiple)
          },
        },
      });

      if (!user) {
        return null;
      }

      return {
        id: user.id,
        fullName: user.fullName || undefined,
        email: user.email || undefined,
        mobile: user.mobile || undefined,
        authMethod: user.authMethod,
        organizationId: user.organizationMemberships[0]?.organizationId || null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        isActive: true, // assume active
      } as UserProfile;
    } catch (error) {
      console.error('Get user profile error:', error);
      return null;
    }
  }

  /**
   * Update user profile
   */
  async updateUserProfile(
    userId: string,
    updates: {
      fullName?: string;
      email?: string;
    },
  ): Promise<UserServiceResponse> {
    try {
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          ...updates,
          updatedAt: new Date(),
        },
      });

      const userProfile: UserProfile = {
        id: updatedUser.id,
        mobile: updatedUser.mobile || undefined,
        fullName: updatedUser.fullName || undefined,
        email: updatedUser.email || undefined,
        isActive: true,
        authMethod: updatedUser.authMethod,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      } as UserProfile;

      return {
        success: true,
        message: 'Profile updated successfully',
        user: userProfile,
      };
    } catch (error) {
      console.error('Update user profile error:', error);
      return {
        success: false,
        message: 'Failed to update profile',
      };
    }
  }

  /**
   * Get user statistics
   */
  async getUserStats(): Promise<{
    totalUsers: number;
    otpUsers: number;
  }> {
    try {
      const [totalUsers, otpUsers] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { authMethod: AuthMethod.OTP } }),
      ]);

      return {
        totalUsers,
        otpUsers,
      };
    } catch (error) {
      console.error('Get user stats error:', error);
      return {
        totalUsers: 0,
        otpUsers: 0,
      };
    }
  }
}

// Export singleton instance
export const userService = new UserService();
