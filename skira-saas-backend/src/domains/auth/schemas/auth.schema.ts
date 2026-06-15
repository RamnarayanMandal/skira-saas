import { z } from 'zod';

// Indian mobile number regex
const indianMobileRegex = /^(\+91|91)?[6-9]\d{9}$/;

// Helper function to normalize mobile number to +91 format
const normalizeMobileNumber = (mobile: string): string => {
  if (mobile.startsWith('+91')) {
    return mobile;
  }
  if (mobile.startsWith('91')) {
    return '+' + mobile;
  }
  return '+91' + mobile;
};

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password validation - minimum 8 characters, at least one uppercase, one lowercase, one number
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

// Schema for enterprise signup (email, password, mobile all required)
export const EnterpriseSignupSchema = z.object({
  body: z.object({
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Invalid email format')
      .transform(email => email.toLowerCase().trim()),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        passwordRegex,
        'Password must contain at least one uppercase letter, one lowercase letter, and one number',
      ),
    mobileNumber: z
      .string()
      .min(1, 'Mobile number is required')
      .regex(indianMobileRegex, 'Invalid Indian mobile number format')
      .transform(normalizeMobileNumber),
    fullName: z
      .string()
      .min(1, 'Full name is required')
      .max(100, 'Full name must be less than 100 characters')
      .transform(name => name.trim()),
  }),
});

// Schema for flexible signin (email OR mobile)
export const EnterpriseSigninSchema = z.object({
  body: z.object({
    identifier: z
      .string()
      .min(1, 'Email or mobile number is required')
      .transform(identifier => {
        // If it looks like an email, normalize it
        if (emailRegex.test(identifier)) {
          return identifier.toLowerCase().trim();
        }
        // If it looks like a mobile number, normalize it
        if (indianMobileRegex.test(identifier)) {
          return normalizeMobileNumber(identifier);
        }
        return identifier;
      }),
    password: z.string().min(1, 'Password is required'),
  }),
});

// Schema to generate OTP for mobile verification (existing functionality)
export const GenerateOtpSchema = z.object({
  body: z.object({
    mobileNumber: z
      .string()
      .min(1, 'Mobile number is required')
      .regex(indianMobileRegex, 'Invalid Indian mobile number format')
      .transform(normalizeMobileNumber),
  }),
});

// Schema to verify OTP and complete login
export const VerifyOtpSchema = z.object({
  body: z.object({
    mobileNumber: z
      .string()
      .min(1, 'Mobile number is required')
      .regex(indianMobileRegex, 'Invalid Indian mobile number format')
      .transform(normalizeMobileNumber),
    otp: z
      .string()
      .length(6, 'OTP must be 6 digits')
      .regex(/^\d{6}$/, 'OTP must contain only digits'),
  }),
});

// Schema for refresh token request
export const RefreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required').trim(),
  }),
});

// Schema for password reset request
export const PasswordResetRequestSchema = z.object({
  body: z.object({
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Invalid email format')
      .transform(email => email.toLowerCase().trim()),
  }),
});

// Schema for password reset with token
export const PasswordResetSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Reset token is required'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        passwordRegex,
        'Password must contain at least one uppercase letter, one lowercase letter, and one number',
      ),
  }),
});

// Legacy schema for backward compatibility (for email OTP)
export const RequestOtpSchema = z.object({
  identifier: z.string().min(1, 'Email or mobile number is required'),
});

// Legacy schema for backward compatibility
export const LegacyVerifyOtpSchema = z.object({
  identifier: z.string().min(1, 'Email or mobile number is required'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

// Schema for OAuth authorization URL request
export const OAuthAuthUrlSchema = z.object({
  body: z.object({
    provider: z
      .string()
      .min(1, 'OAuth provider is required')
      .refine(
        provider =>
          ['google', 'linkedin', 'facebook', 'github', 'microsoft', 'apple'].includes(
            provider.toLowerCase(),
          ),
        {
          message:
            'Unsupported OAuth provider. Supported providers: google, linkedin, facebook, github, microsoft, apple',
        },
      ),
    redirectUri: z.string().url('Invalid redirect URI format').min(1, 'Redirect URI is required'),
    scopes: z.array(z.string()).optional().default([]),
  }),
});

// Schema for OAuth signup
export const OAuthSignupSchema = z.object({
  body: z.object({
    provider: z
      .string()
      .min(1, 'OAuth provider is required')
      .refine(
        provider =>
          ['google', 'linkedin', 'facebook', 'github', 'microsoft', 'apple'].includes(
            provider.toLowerCase(),
          ),
        {
          message:
            'Unsupported OAuth provider. Supported providers: google, linkedin, facebook, github, microsoft, apple',
        },
      ),
    code: z.string().min(1, 'Authorization code is required'),
    redirectUri: z.string().url('Invalid redirect URI format').min(1, 'Redirect URI is required'),
    state: z.string().optional(),
    codeVerifier: z.string().optional(),
  }),
});

// Schema for OAuth signin
export const OAuthSigninSchema = z.object({
  body: z.object({
    provider: z
      .string()
      .min(1, 'OAuth provider is required')
      .refine(
        provider =>
          ['google', 'linkedin', 'facebook', 'github', 'microsoft', 'apple'].includes(
            provider.toLowerCase(),
          ),
        {
          message:
            'Unsupported OAuth provider. Supported providers: google, linkedin, facebook, github, microsoft, apple',
        },
      ),
    code: z.string().min(1, 'Authorization code is required'),
    redirectUri: z.string().url('Invalid redirect URI format').min(1, 'Redirect URI is required'),
    state: z.string().optional(),
    codeVerifier: z.string().optional(),
  }),
});

// Legacy schema for Google Sign-In (deprecated, use OAuth flow instead)
export const GoogleSignInSchema = z.object({
  token: z.string().min(1, 'Google ID token is required'),
});
