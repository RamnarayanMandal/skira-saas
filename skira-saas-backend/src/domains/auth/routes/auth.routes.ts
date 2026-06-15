import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validate } from '../../../shared/middlewares/validation';
import {
  GenerateOtpSchema,
  VerifyOtpSchema,
  EnterpriseSignupSchema,
  EnterpriseSigninSchema,
  OAuthAuthUrlSchema,
  OAuthSignupSchema,
  OAuthSigninSchema,
  RefreshTokenSchema,
} from '../schemas/auth.schema';
import { authMiddleware } from '../../../shared/middlewares/auth';
import {
  otpGenerateRateLimit,
  otpVerifyRateLimit,
  authRateLimit,
} from '../../../shared/middlewares/security';
// import jwt from 'jsonwebtoken'; // Unused import

const router = Router();

/**
 * @swagger
 * /auth/signup:
 *   post:
 *     tags: [Authentication]
 *     summary: Enterprise signup with email, password, and mobile number
 *     description: |
 *       Creates a new enterprise user account with email, password, and mobile number.
 *       All fields are mandatory for enterprise-level security.
 *
 *       **Rate Limit**: 5 requests per 15 minutes per IP
 *
 *       **Security Features**:
 *       - Strong password validation (8+ chars, uppercase, lowercase, number)
 *       - Email format validation
 *       - Mobile number validation (Indian format)
 *       - Duplicate email/mobile prevention
 *       - Password hashing with bcrypt
 *       - JWT token generation
 *
 *       **Response**: Returns access and refresh tokens for immediate authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EnterpriseSignupRequest'
 *           examples:
 *             standard:
 *               summary: Standard enterprise signup
 *               value:
 *                 email: "user@example.com"
 *                 password: "SecurePass123"
 *                 mobileNumber: "+919876543210"
 *                 fullName: "John Doe"
 *     responses:
 *       201:
 *         description: Enterprise account created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         user:
 *                           $ref: '#/components/schemas/UserProfile'
 *                         accessToken:
 *                           type: string
 *                           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                         refreshToken:
 *                           type: string
 *                           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *     security: []
 */
router.post('/signup', authRateLimit, validate(EnterpriseSignupSchema), (req: any, res: any) =>
  authController.enterpriseSignup(req, res),
);

/**
 * @swagger
 * /auth/signin:
 *   post:
 *     tags: [Authentication]
 *     summary: Enterprise signin with email/mobile and password
 *     description: |
 *       Authenticates a user with email or mobile number and password.
 *       Supports flexible identifier input for better user experience.
 *
 *       **Rate Limit**: 10 requests per 15 minutes per IP
 *
 *       **Security Features**:
 *       - Flexible identifier (email or mobile number)
 *       - Secure password verification with bcrypt
 *       - Suspicious activity detection
 *       - Device and session tracking
 *       - JWT token generation
 *
 *       **Authentication Methods**:
 *       - Email + Password
 *       - Mobile Number + Password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EnterpriseSigninRequest'
 *           examples:
 *             emailLogin:
 *               summary: Login with email
 *               value:
 *                 identifier: "user@example.com"
 *                 password: "SecurePass123"
 *             mobileLogin:
 *               summary: Login with mobile number
 *               value:
 *                 identifier: "+919876543210"
 *                 password: "SecurePass123"
 *     responses:
 *       200:
 *         description: Authentication successful
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         user:
 *                           $ref: '#/components/schemas/UserProfile'
 *                         accessToken:
 *                           type: string
 *                           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                         refreshToken:
 *                           type: string
 *                           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       401:
 *         description: Authentication failed
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ErrorResponse'
 *                 - type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       example: "INVALID_CREDENTIALS"
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *     security: []
 */
router.post('/signin', authRateLimit, validate(EnterpriseSigninSchema), (req: any, res: any) =>
  authController.enterpriseSignin(req, res),
);

/**
 * @swagger
 * /auth/oauth/authorize:
 *   post:
 *     tags: [OAuth Authentication]
 *     summary: Get OAuth authorization URL
 *     description: |
 *       Generates an OAuth authorization URL for third-party authentication.
 *       Supports Google and LinkedIn OAuth flows with PKCE security.
 *
 *       **Rate Limit**: 10 requests per 15 minutes per IP
 *
 *       **Supported Providers**:
 *       - Google OAuth 2.0
 *       - LinkedIn OAuth 2.0
 *
 *       **Security Features**:
 *       - PKCE (Proof Key for Code Exchange) for enhanced security
 *       - State parameter for CSRF protection
 *       - Configurable scopes
 *       - Secure redirect URI validation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - provider
 *               - redirectUri
 *             properties:
 *               provider:
 *                 type: string
 *                 enum: [google, linkedin]
 *                 example: "google"
 *               redirectUri:
 *                 type: string
 *                 format: uri
 *                 example: "https://yourdomain.com/auth/callback"
 *               scopes:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["openid", "profile", "email"]
 *           examples:
 *             google:
 *               summary: Google OAuth
 *               value:
 *                 provider: "google"
 *                 redirectUri: "https://yourdomain.com/auth/callback"
 *                 scopes: ["openid", "profile", "email"]
 *             linkedin:
 *               summary: LinkedIn OAuth
 *               value:
 *                 provider: "linkedin"
 *                 redirectUri: "https://yourdomain.com/auth/callback"
 *                 scopes: ["openid", "profile", "email"]
 *     responses:
 *       200:
 *         description: Authorization URL generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         authUrl:
 *                           type: string
 *                           format: uri
 *                           example: "https://accounts.google.com/o/oauth2/v2/auth?client_id=..."
 *                         state:
 *                           type: string
 *                           example: "random_state_string"
 *                         provider:
 *                           type: string
 *                           example: "google"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *     security: []
 */
router.post('/oauth/authorize', authRateLimit, validate(OAuthAuthUrlSchema), (req: any, res: any) =>
  authController.getOAuthAuthUrl(req, res),
);

/**
 * @swagger
 * /auth/oauth/signup:
 *   post:
 *     tags: [OAuth Authentication]
 *     summary: OAuth signup with third-party provider
 *     description: |
 *       Creates a new user account using OAuth authentication from Google or LinkedIn.
 *       If a user with the same email exists, links the OAuth account to existing user.
 *
 *       **Rate Limit**: 5 requests per 15 minutes per IP
 *
 *       **Security Features**:
 *       - PKCE code verification
 *       - State parameter validation
 *       - Token encryption and secure storage
 *       - Profile data validation
 *       - Automatic account linking
 *
 *       **Response**: Returns access and refresh tokens for immediate authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - provider
 *               - code
 *               - redirectUri
 *             properties:
 *               provider:
 *                 type: string
 *                 enum: [google, linkedin]
 *                 example: "google"
 *               code:
 *                 type: string
 *                 example: "authorization_code_from_provider"
 *               redirectUri:
 *                 type: string
 *                 format: uri
 *                 example: "https://yourdomain.com/auth/callback"
 *               state:
 *                 type: string
 *                 example: "state_parameter_from_auth_url"
 *               codeVerifier:
 *                 type: string
 *                 example: "pkce_code_verifier"
 *           examples:
 *             google:
 *               summary: Google OAuth signup
 *               value:
 *                 provider: "google"
 *                 code: "4/0AX4XfWi..."
 *                 redirectUri: "https://yourdomain.com/auth/callback"
 *                 state: "state123"
 *                 codeVerifier: "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"
 *     responses:
 *       201:
 *         description: OAuth signup successful
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         user:
 *                           $ref: '#/components/schemas/UserProfile'
 *                         accessToken:
 *                           type: string
 *                           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                         refreshToken:
 *                           type: string
 *                           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                         isNewUser:
 *                           type: boolean
 *                           example: true
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *     security: []
 */
router.post('/oauth/signup', authRateLimit, validate(OAuthSignupSchema), (req: any, res: any) =>
  authController.oauthSignup(req, res),
);

/**
 * @swagger
 * /auth/oauth/signin:
 *   post:
 *     tags: [OAuth Authentication]
 *     summary: OAuth signin with third-party provider
 *     description: |
 *       Authenticates an existing user using OAuth from Google or LinkedIn.
 *       The user must have previously linked their OAuth account.
 *
 *       **Rate Limit**: 10 requests per 15 minutes per IP
 *
 *       **Security Features**:
 *       - Account verification and linking
 *       - Fresh token retrieval
 *       - Session management
 *       - Device tracking
 *       - Suspicious activity detection
 *
 *       **Authentication Flow**:
 *       1. Verify OAuth account exists
 *       2. Update OAuth tokens
 *       3. Generate JWT tokens
 *       4. Track login session
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - provider
 *               - code
 *               - redirectUri
 *             properties:
 *               provider:
 *                 type: string
 *                 enum: [google, linkedin]
 *                 example: "google"
 *               code:
 *                 type: string
 *                 example: "authorization_code_from_provider"
 *               redirectUri:
 *                 type: string
 *                 format: uri
 *                 example: "https://yourdomain.com/auth/callback"
 *               state:
 *                 type: string
 *                 example: "state_parameter_from_auth_url"
 *               codeVerifier:
 *                 type: string
 *                 example: "pkce_code_verifier"
 *           examples:
 *             linkedin:
 *               summary: LinkedIn OAuth signin
 *               value:
 *                 provider: "linkedin"
 *                 code: "AQV8..."
 *                 redirectUri: "https://yourdomain.com/auth/callback"
 *                 state: "state123"
 *     responses:
 *       200:
 *         description: OAuth signin successful
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         user:
 *                           $ref: '#/components/schemas/UserProfile'
 *                         accessToken:
 *                           type: string
 *                           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                         refreshToken:
 *                           type: string
 *                           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       401:
 *         description: OAuth account not found or authentication failed
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ErrorResponse'
 *                 - type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       example: "OAUTH_ACCOUNT_NOT_FOUND"
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *     security: []
 */
router.post('/oauth/signin', authRateLimit, validate(OAuthSigninSchema), (req: any, res: any) =>
  authController.oauthSignin(req, res),
);

/**
 * @swagger
 * /auth/oauth/providers:
 *   get:
 *     tags: [OAuth Authentication]
 *     summary: Get available OAuth providers
 *     description: |
 *       Returns a list of currently configured and available OAuth providers.
 *       Use this endpoint to determine which OAuth options to show to users.
 *
 *       **Rate Limit**: 20 requests per 15 minutes per IP
 *
 *       **Available Providers**:
 *       - Google OAuth 2.0
 *       - LinkedIn OAuth 2.0
 *       - More providers can be added in the future
 *     responses:
 *       200:
 *         description: Available OAuth providers retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         providers:
 *                           type: array
 *                           items:
 *                             type: string
 *                           example: ["google", "linkedin"]
 *                         total:
 *                           type: integer
 *                           example: 2
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *     security: []
 */
router.get('/oauth/providers', authRateLimit, (req: any, res: any) =>
  authController.getOAuthProviders(req, res),
);

/**
 * @swagger
 * /auth/otp/generate:
 *   post:
 *     tags: [Authentication]
 *     summary: Generate OTP for mobile verification
 *     description: |
 *       Generates a secure 6-digit OTP code for mobile number verification.
 *
 *       **Rate Limit**: 5 requests per 15 minutes per IP
 *
 *       **Security Features**:
 *       - Cryptographically secure OTP generation
 *       - Mobile number format validation (E.164)
 *       - Automatic user creation for new numbers
 *       - SMS delivery with template system
 *       - Request fingerprinting for security
 *
 *       **Delivery**: OTP sent via SMS with 10-minute expiry
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/GenerateOtpRequest'
 *           examples:
 *             newUser:
 *               summary: New user registration
 *               value:
 *                 mobileNumber: "+1234567890"
 *                 fullName: "John Doe"
 *             existingUser:
 *               summary: Existing user login
 *               value:
 *                 mobileNumber: "+1234567890"
 *     responses:
 *       200:
 *         description: OTP generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         otpSent:
 *                           type: boolean
 *                           example: true
 *                         expiresIn:
 *                           type: integer
 *                           description: OTP expiry in seconds
 *                           example: 600
 *                         message:
 *                           type: string
 *                           example: "OTP sent successfully to +1234567890"
 *         headers:
 *           X-RateLimit-Limit:
 *             description: Requests allowed per window
 *             schema:
 *               type: integer
 *               example: 5
 *           X-RateLimit-Remaining:
 *             description: Requests remaining in window
 *             schema:
 *               type: integer
 *               example: 4
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *     security: []
 */
router.post(
  '/otp/generate',
  otpGenerateRateLimit,
  validate(GenerateOtpSchema),
  (req: any, res: any) => authController.generateOtp(req, res),
);

/**
 * @swagger
 * /auth/otp/verify:
 *   post:
 *     tags: [Authentication]
 *     summary: Verify OTP and authenticate user
 *     description: |
 *       Verifies the OTP code and returns JWT authentication tokens.
 *
 *       **Rate Limit**: 10 requests per 15 minutes per IP
 *
 *       **Security Features**:
 *       - Secure OTP verification with lockout protection
 *       - JWT tokens with cryptographic JTI (JSON Token Identifier)
 *       - Access token (15 min) + Refresh token (7 days)
 *       - Automatic OTP cleanup after verification
 *       - Security event logging
 *
 *       **Token Usage**:
 *       - Include access token in `Authorization: Bearer <token>` header
 *       - Use refresh token to get new access tokens when expired
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VerifyOtpRequest'
 *           examples:
 *             standard:
 *               summary: Standard OTP verification
 *               value:
 *                 mobileNumber: "+1234567890"
 *                 otp: "123456"
 *     responses:
 *       200:
 *         description: OTP verified successfully - User authenticated
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         user:
 *                           $ref: '#/components/schemas/UserProfile'
 *                         tokens:
 *                           $ref: '#/components/schemas/AuthTokens'
 *         headers:
 *           X-RateLimit-Limit:
 *             description: Requests allowed per window
 *             schema:
 *               type: integer
 *               example: 10
 *           X-RateLimit-Remaining:
 *             description: Requests remaining in window
 *             schema:
 *               type: integer
 *               example: 9
 *       400:
 *         description: Invalid OTP or expired
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ErrorResponse'
 *                 - type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       example: "INVALID_OTP"
 *       401:
 *         description: OTP verification failed or too many attempts
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ErrorResponse'
 *                 - type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       example: "OTP_VERIFICATION_FAILED"
 *                     attemptsRemaining:
 *                       type: integer
 *                       example: 2
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *     security: []
 */
router.post('/otp/verify', otpVerifyRateLimit, validate(VerifyOtpSchema), (req: any, res: any) =>
  authController.verifyOtp(req, res),
);

/**
 * @swagger
 * /auth/health:
 *   get:
 *     tags: [System]
 *     summary: Authentication service health check
 *     description: |
 *       Returns the health status of the authentication service.
 *
 *       **Checks**:
 *       - Database connectivity
 *       - SMS service availability
 *       - JWT token system
 *       - Rate limiting functionality
 *
 *       **Use Case**: System monitoring and load balancer health checks
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "healthy"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 services:
 *                   type: object
 *                   properties:
 *                     database:
 *                       type: string
 *                       example: "connected"
 *                     sms:
 *                       type: string
 *                       example: "available"
 *                     jwt:
 *                       type: string
 *                       example: "functional"
 *                 version:
 *                   type: string
 *                   example: "2.0.0"
 *       503:
 *         description: Service is unhealthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "unhealthy"
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["Database connection failed"]
 *     security: []
 */
router.get('/health', (req: any, res: any) => authController.healthCheck(req, res));

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     tags: [Authentication]
 *     summary: Refresh access token using refresh token
 *     description: |
 *       Refreshes an expired access token using a valid refresh token.
 *
 *       **Rate Limit**: 20 requests per 15 minutes per IP
 *
 *       **Security Features**:
 *       - Refresh token validation and verification
 *       - User existence verification
 *       - New access token generation
 *       - Token blacklist checking
 *
 *       **Token Usage**:
 *       - Use this endpoint when access token expires (401 error)
 *       - Refresh tokens have longer expiry (7 days)
 *       - Keep refresh tokens secure and don't expose them
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Valid refresh token
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *           examples:
 *             standard:
 *               summary: Standard token refresh
 *               value:
 *                 refreshToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: Access token refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         accessToken:
 *                           type: string
 *                           description: New access token
 *                           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                         refreshToken:
 *                           type: string
 *                           description: Same refresh token (unchanged)
 *                           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                         user:
 *                           $ref: '#/components/schemas/UserProfile'
 *       400:
 *         description: Missing refresh token
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ErrorResponse'
 *                 - type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       example: "MISSING_REFRESH_TOKEN"
 *       401:
 *         description: Invalid or expired refresh token
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ErrorResponse'
 *                 - type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       example: "INVALID_REFRESH_TOKEN"
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *     security: []
 */
router.post('/refresh', authRateLimit, validate(RefreshTokenSchema), (req: any, res: any) =>
  authController.refreshToken(req, res),
);

/**
 * @swagger
 * /auth/stats:
 *   get:
 *     tags: [Authentication]
 *     summary: Get authentication statistics
 *     description: |
 *       Returns authentication statistics and metrics for authorized users.
 *
 *       **Access**: Requires valid JWT access token
 *       **Rate Limit**: 20 requests per 15 minutes per authenticated user
 *
 *       **Metrics Included**:
 *       - Total OTP requests and verifications
 *       - Success/failure rates
 *       - Recent authentication activity
 *       - Security events summary
 *     parameters:
 *       - $ref: '#/components/parameters/TimeRange'
 *     responses:
 *       200:
 *         description: Authentication statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         totalOtpRequests:
 *                           type: integer
 *                           example: 1250
 *                         totalOtpVerifications:
 *                           type: integer
 *                           example: 1100
 *                         successRate:
 *                           type: number
 *                           format: float
 *                           example: 88.0
 *                         activeUsers:
 *                           type: integer
 *                           example: 850
 *                         recentActivity:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               timestamp:
 *                                 type: string
 *                                 format: date-time
 *                               event:
 *                                 type: string
 *                                 example: "otp_verified"
 *                               count:
 *                                 type: integer
 *                                 example: 15
 *                         securityEvents:
 *                           type: object
 *                           properties:
 *                             failedAttempts:
 *                               type: integer
 *                               example: 45
 *                             blockedIPs:
 *                               type: integer
 *                               example: 3
 *                             suspiciousActivity:
 *                               type: integer
 *                               example: 8
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/stats', authRateLimit, authMiddleware as any, (req: any, res: any) =>
  authController.getAuthStats(req, res),
);

/**
 * @swagger
 * /api/v1/auth/debug-token:
 *   post:
 *     summary: Debug JWT token (temporary endpoint)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Token debug information
 */

export const authRouter = router;
