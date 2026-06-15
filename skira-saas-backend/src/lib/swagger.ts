import swaggerJSDoc from 'swagger-jsdoc';
import { Config } from '../config';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Skira Enterprise Backend API',
      version: '2.2.0',
      description: `
# Skira Enterprise Backend API v2.2

A comprehensive enterprise-grade backend API with advanced security features including:

- **Secure JWT Authentication** with token blacklisting
- **OTP-based Verification** with cryptographic security  
- **Multi-channel Notifications** (SMS, Email, Push, In-App)
- **Database-driven Template Management** for dynamic messaging
- **Event-driven Notification System** with automatic triggers
- **Enterprise Organization Management** with multi-tenant architecture
- **Advanced API Key Management** with environment controls and usage analytics
- **Payment Processing** with Razorpay integration for Indian market
- **Subscription Management** with plans, billing, and lifecycle
- **Advanced Rate Limiting** and DDoS protection
- **Real-time Security Monitoring** and threat detection
- **Enterprise Security Headers** and CORS policies

## 🚀 New in v2.2 - Event-Driven Notifications & SMS Templates
- 🔔 **Event-Driven Notification System** with automatic triggers for project events
- 📱 **Database-driven SMS Templates** with MSG91 integration
- 🎯 **Template Variable Substitution** for dynamic content
- 📊 **Event Notification Analytics** and statistics
- 🔧 **Event Configuration Management** with bulk updates
- 🧪 **Event Testing** capabilities for development
- 📈 **SMS Delivery Analytics** and tracking
- 🎨 **Template Management** with CRUD operations

## 🚀 Previous Features - Payment & Subscription
- 💳 **Razorpay Integration** for secure payment processing
- 💰 **Subscription Management** with flexible billing cycles
- 🎯 **Plan Management** with tiered pricing
- 🧾 **Tax Calculations** with GST support for India
- 🎫 **Coupon System** with usage limits and validation
- 📊 **Payment Analytics** and reporting
- 🔔 **Payment Webhooks** for real-time updates

## Enterprise Features
- 🏢 **Multi-tenant Organizations** with role-based access control
- 🔑 **Environment-aware API Keys** (Dev/Staging/Production)
- 📊 **Usage Analytics & Monitoring** with detailed insights
- 🛡️ **Granular Permissions** and scope management
- 🌍 **IP Whitelisting** and geographic restrictions
- ⚡ **Rate Limiting & Quotas** per key and organization
- 🔄 **Key Lifecycle Management** (creation, rotation, revocation)
- 💳 **Payment Processing** with enterprise security standards

## Security Features
- 🔒 **Enterprise-grade JWT** with cryptographic tokens
- 🛡️ **Multi-layer Rate Limiting** (5-100 requests/window)
- 🚨 **Real-time Threat Detection** and IP blocking
- 🔐 **Input Validation** with XSS/SQL injection prevention
- 📊 **Security Monitoring** with audit logs and analytics
- 🔐 **PCI DSS Compliance** for payment processing

## Authentication Flow
1. **Generate OTP** - Request verification code
2. **Verify OTP** - Validate code and receive JWT tokens
3. **Use Access Token** - Include in Authorization header
4. **Refresh Token** - Renew access token when expired

## Payment Flow
1. **Select Plan** - Choose subscription plan
2. **Calculate Cost** - Apply coupons and calculate taxes
3. **Create Session** - Initialize secure payment session
4. **Process Payment** - Handle Razorpay payment
5. **Verify Payment** - Validate payment signature
6. **Activate Subscription** - Enable user access

## Organization Management
1. **Create Organization** - Set up multi-tenant workspace
2. **Manage Members** - Invite users with specific roles
3. **Project Organization** - Group API keys by projects
4. **Analytics & Monitoring** - Track usage across organization

## API Key Management
1. **Environment Segregation** - Separate keys for dev/staging/prod
2. **Usage Tracking** - Monitor requests, errors, and performance
3. **Security Controls** - IP restrictions, rate limits, expiration
4. **Key Rotation** - Regenerate keys without service interruption

## Rate Limits
- **OTP Generation**: 5 requests per 15 minutes
- **OTP Verification**: 10 requests per 15 minutes  
- **Authentication**: 20 requests per 15 minutes
- **Payment Operations**: 50 requests per 15 minutes
- **General API**: 100 requests per 15 minutes
- **API Key Operations**: Custom limits per key

## Response Format
All responses follow a consistent structure with success/error indicators and comprehensive metadata.
      `,
      contact: {
        name: 'Skira API Support',
        email: 'api-support@skira.com',
        url: 'https://docs.skira.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: `http://localhost:${Config.PORT}/api/v1`,
        description: 'Development server',
      },
      {
        url: 'https://api.skira.com/v1',
        description: 'Production server',
      },
      {
        url: 'https://staging-api.skira.com/v1',
        description: 'Staging server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Access Token - Include as: Authorization: Bearer <token>',
        },
        apiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: 'API Key for internal service communication',
        },
      },
      parameters: {
        PaginationLimit: {
          name: 'limit',
          in: 'query',
          description: 'Number of items to return (max 100)',
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 20,
          },
        },
        PaginationOffset: {
          name: 'offset',
          in: 'query',
          description: 'Number of items to skip',
          schema: {
            type: 'integer',
            minimum: 0,
            default: 0,
          },
        },
        TimeRange: {
          name: 'timeRange',
          in: 'query',
          description: 'Time range for analytics',
          schema: {
            type: 'string',
            enum: ['24h', '7d', '30d'],
            default: '24h',
          },
        },
      },
      schemas: {
        // --- Authentication Schemas ---
        GenerateOtpRequest: {
          type: 'object',
          required: ['mobileNumber'],
          properties: {
            mobileNumber: {
              type: 'string',
              pattern: '^\\+?[1-9]\\d{1,14}$',
              description: 'Mobile number in E.164 format',
              example: '+1234567890',
            },
            fullName: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              description: 'Optional full name for new users',
              example: 'John Doe',
            },
          },
        },
        VerifyOtpRequest: {
          type: 'object',
          required: ['mobileNumber', 'otp'],
          properties: {
            mobileNumber: {
              type: 'string',
              pattern: '^\\+?[1-9]\\d{1,14}$',
              description: 'Mobile number in E.164 format',
              example: '+1234567890',
            },
            otp: {
              type: 'string',
              pattern: '^\\d{6}$',
              description: 'Six-digit OTP code',
              example: '123456',
            },
          },
        },
        AuthTokens: {
          type: 'object',
          properties: {
            accessToken: {
              type: 'string',
              description: 'JWT access token (15 minutes expiry)',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            refreshToken: {
              type: 'string',
              description: 'JWT refresh token (7 days expiry)',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            expiresIn: {
              type: 'integer',
              description: 'Access token expiry in seconds',
              example: 900,
            },
          },
        },
        UserProfile: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Unique user identifier',
              example: 'clp123abc456def789',
            },
            mobile: {
              type: 'string',
              description: 'User mobile number',
              example: '+1234567890',
            },
            fullName: {
              type: 'string',
              description: 'User full name',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john.doe@example.com',
            },
            isActive: {
              type: 'boolean',
              description: 'User account status',
              example: true,
            },
            authMethod: {
              type: 'string',
              enum: ['OTP', 'GOOGLE'],
              description: 'Authentication method used',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Account creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
          },
        },

        // --- Notification Schemas ---
        NotificationTemplate: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Template identifier',
              example: 'otp-verification',
            },
            name: {
              type: 'string',
              description: 'Template display name',
              example: 'OTP Verification',
            },
            type: {
              type: 'string',
              enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP'],
              description: 'Notification channel type',
            },
            category: {
              type: 'string',
              enum: ['AUTHENTICATION', 'MARKETING', 'TRANSACTIONAL', 'SYSTEM'],
              description: 'Template category',
            },
            content: {
              type: 'string',
              description: 'Template content with variables',
              example: 'Your OTP is {{OTP}}. Valid for {{EXPIRY}}.',
            },
            variables: {
              type: 'array',
              items: { type: 'string' },
              description: 'Available template variables',
              example: ['OTP', 'EXPIRY', 'USERNAME'],
            },
            isActive: {
              type: 'boolean',
              description: 'Template active status',
            },
          },
        },
        CreateNotificationTemplateRequest: {
          type: 'object',
          required: ['name', 'type', 'category', 'content'],
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              description: 'Template name',
              example: 'Welcome Message',
            },
            type: {
              type: 'string',
              enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP'],
              description: 'Notification type',
            },
            category: {
              type: 'string',
              enum: ['AUTHENTICATION', 'MARKETING', 'TRANSACTIONAL', 'SYSTEM'],
              description: 'Template category',
            },
            content: {
              type: 'string',
              minLength: 1,
              maxLength: 1000,
              description: 'Template content with {{VARIABLE}} placeholders',
              example: 'Welcome {{USERNAME}}! Your account is now active.',
            },
            variables: {
              type: 'array',
              items: { type: 'string' },
              description: 'Template variables',
              example: ['USERNAME', 'ACCOUNT_TYPE'],
            },
            isActive: {
              type: 'boolean',
              default: true,
              description: 'Template active status',
            },
          },
        },
        SendNotificationRequest: {
          type: 'object',
          required: ['templateId', 'type', 'recipients'],
          properties: {
            templateId: {
              type: 'string',
              description: 'Template identifier to use',
              example: 'welcome-email',
            },
            type: {
              type: 'string',
              enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP'],
              description: 'Notification channel',
            },
            recipients: {
              type: 'array',
              minItems: 1,
              maxItems: 100,
              items: {
                type: 'object',
                properties: {
                  phone: { type: 'string', example: '+1234567890' },
                  email: { type: 'string', format: 'email', example: 'user@example.com' },
                  userId: { type: 'string', example: 'user123' },
                  pushToken: { type: 'string', example: 'fcm-token-123' },
                },
              },
              description: 'Notification recipients',
            },
            variables: {
              type: 'object',
              additionalProperties: { type: 'string' },
              description: 'Template variable values',
              example: { USERNAME: 'John', OTP: '123456' },
            },
            priority: {
              type: 'string',
              enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'],
              default: 'NORMAL',
              description: 'Notification priority',
            },
            scheduledAt: {
              type: 'string',
              format: 'date-time',
              description: 'Optional scheduled delivery time',
            },
          },
        },
        NotificationResponse: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Notification identifier',
              example: 'notif_123abc456',
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'PROCESSING', 'SENT', 'DELIVERED', 'FAILED'],
              description: 'Current notification status',
            },
            type: {
              type: 'string',
              enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP'],
              description: 'Notification type',
            },
            recipientCount: {
              type: 'integer',
              description: 'Number of recipients',
              example: 1,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
            },
            deliveredAt: {
              type: 'string',
              format: 'date-time',
              description: 'Delivery timestamp (if delivered)',
            },
          },
        },

        // --- Security Schemas ---
        SecurityEvent: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            type: {
              type: 'string',
              enum: [
                'failed_login',
                'suspicious_request',
                'rate_limit_exceeded',
                'invalid_token',
                'otp_bruteforce',
                'ip_blocked',
              ],
            },
            severity: {
              type: 'string',
              enum: ['low', 'medium', 'high', 'critical'],
            },
            ip: { type: 'string', example: '192.168.1.1' },
            userAgent: { type: 'string' },
            userId: { type: 'string' },
            metadata: { type: 'object' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        SecurityAnalytics: {
          type: 'object',
          properties: {
            totalEvents: { type: 'integer', example: 145 },
            eventsByType: {
              type: 'object',
              additionalProperties: { type: 'integer' },
              example: { failed_login: 23, rate_limit_exceeded: 12 },
            },
            topRiskyIPs: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  ip: { type: 'string', example: '192.168.1.100' },
                  count: { type: 'integer', example: 15 },
                },
              },
            },
            threatLevel: {
              type: 'string',
              enum: ['low', 'medium', 'high', 'critical'],
              example: 'medium',
            },
          },
        },

        // --- Organization Management Schemas ---
        Organization: {
          type: 'object',
          description: 'Enterprise organization with multi-tenant capabilities',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Unique organization identifier',
              example: 'org_12345678',
            },
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              description: 'Organization name',
              example: 'Acme Corporation',
            },
            slug: {
              type: 'string',
              pattern: '^[a-z0-9-]+$',
              description: 'URL-friendly organization identifier',
              example: 'acme-corp',
            },
            description: {
              type: 'string',
              nullable: true,
              maxLength: 500,
              description: 'Organization description',
              example: 'Leading provider of innovative solutions for modern businesses',
            },
            website: {
              type: 'string',
              format: 'uri',
              nullable: true,
              description: 'Organization website URL',
              example: 'https://acme.com',
            },
            industry: {
              type: 'string',
              nullable: true,
              description: 'Industry sector',
              example: 'Technology',
              enum: [
                'Technology',
                'Healthcare',
                'Finance',
                'Education',
                'Manufacturing',
                'Retail',
                'Real Estate',
                'Media',
                'Government',
                'Non-profit',
                'Other',
              ],
            },
            size: {
              type: 'string',
              enum: ['INDIVIDUAL', 'STARTUP', 'SMALL', 'MEDIUM', 'LARGE', 'ENTERPRISE'],
              description: 'Organization size category',
              example: 'STARTUP',
            },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'SUSPENDED', 'DELETED'],
              description: 'Current organization status',
              example: 'ACTIVE',
            },
            subscriptionPlan: {
              type: 'string',
              enum: ['FREE', 'PRO', 'ENTERPRISE'],
              description: 'Current subscription plan with feature access',
              example: 'PRO',
            },
            billingEmail: {
              type: 'string',
              format: 'email',
              nullable: true,
              description: 'Billing contact email',
              example: 'billing@acme.com',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
          },
        },
        OrganizationWithMembers: {
          allOf: [
            { $ref: '#/components/schemas/Organization' },
            {
              type: 'object',
              properties: {
                members: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/OrganizationMember' },
                },
                projects: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Project' },
                },
                apiKeys: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/ApiKey' },
                },
                _count: {
                  type: 'object',
                  properties: {
                    members: { type: 'integer', example: 5 },
                    projects: { type: 'integer', example: 3 },
                    apiKeys: { type: 'integer', example: 2 },
                    notifications: { type: 'integer', example: 10 },
                  },
                },
              },
            },
          ],
        },
        OrganizationMember: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Member ID',
            },
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'User ID',
            },
            role: {
              type: 'string',
              enum: ['OWNER', 'ADMIN', 'MEMBER', 'VIEWER'],
              description: 'Member role',
              example: 'MEMBER',
            },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'PENDING', 'SUSPENDED'],
              description: 'Member status',
              example: 'ACTIVE',
            },
            permissions: {
              type: 'array',
              items: { type: 'string' },
              description: 'Specific permissions',
              example: ['read:projects', 'write:api-keys'],
            },
            joinedAt: {
              type: 'string',
              format: 'date-time',
              description: 'When the user joined',
            },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string', format: 'uuid' },
                email: { type: 'string', format: 'email' },
                fullName: { type: 'string' },
                avatar: { type: 'string', format: 'uri', nullable: true },
              },
            },
          },
        },
        Project: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Project ID',
            },
            organizationId: {
              type: 'string',
              format: 'uuid',
              description: 'Parent organization ID',
            },
            name: {
              type: 'string',
              description: 'Project name',
              example: 'Mobile App API',
            },
            description: {
              type: 'string',
              description: 'Project description',
              example: 'API endpoints for mobile application',
            },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'ARCHIVED', 'DELETED'],
              description: 'Project status',
              example: 'ACTIVE',
            },
            environment: {
              type: 'string',
              enum: ['DEVELOPMENT', 'STAGING', 'PRODUCTION'],
              description: 'Target environment',
              example: 'PRODUCTION',
            },
            settings: {
              type: 'object',
              description: 'Project-specific settings',
              additionalProperties: true,
            },
            metadata: {
              type: 'object',
              description: 'Additional metadata',
              additionalProperties: true,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        CreateOrganizationRequest: {
          type: 'object',
          description: 'Request payload for creating a new organization',
          required: ['name'],
          properties: {
            name: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              description: 'Organization name (must be unique)',
              example: 'Acme Corporation',
            },
            description: {
              type: 'string',
              maxLength: 500,
              description: 'Detailed organization description',
              example: 'Leading provider of innovative solutions for modern businesses worldwide',
            },
            industry: {
              type: 'string',
              maxLength: 100,
              description: 'Primary industry sector',
              example: 'Technology',
              enum: [
                'Technology',
                'Healthcare',
                'Finance',
                'Education',
                'Manufacturing',
                'Retail',
                'Real Estate',
                'Media',
                'Government',
                'Non-profit',
                'Other',
              ],
            },
            size: {
              type: 'string',
              enum: ['INDIVIDUAL', 'STARTUP', 'SMALL', 'MEDIUM', 'LARGE', 'ENTERPRISE'],
              description: 'Organization size category (affects features and pricing)',
              example: 'STARTUP',
            },
            website: {
              type: 'string',
              format: 'uri',
              description: 'Organization website URL',
              example: 'https://acme.com',
            },
            contactEmail: {
              type: 'string',
              format: 'email',
              description: 'Primary contact email for general inquiries',
              example: 'contact@acme.com',
            },
            billingEmail: {
              type: 'string',
              format: 'email',
              description: 'Billing contact email for invoices and payments',
              example: 'billing@acme.com',
            },
          },
          examples: {
            techStartup: {
              summary: 'Technology Startup',
              description: 'Example of creating a technology startup organization',
              value: {
                name: 'InnovateTech Solutions',
                description: 'AI-powered solutions for modern businesses',
                industry: 'Technology',
                size: 'STARTUP',
                website: 'https://innovatetech.com',
                contactEmail: 'hello@innovatetech.com',
                billingEmail: 'billing@innovatetech.com',
              },
            },
            enterprise: {
              summary: 'Enterprise Organization',
              description: 'Example of creating a large enterprise organization',
              value: {
                name: 'Global Manufacturing Corp',
                description: 'Worldwide manufacturing and supply chain solutions',
                industry: 'Manufacturing',
                size: 'ENTERPRISE',
                website: 'https://globalmanufacturing.com',
                contactEmail: 'contact@globalmanufacturing.com',
                billingEmail: 'finance@globalmanufacturing.com',
              },
            },
            individual: {
              summary: 'Individual Professional',
              description: 'Example of creating an individual professional organization',
              value: {
                name: 'John Doe Consulting',
                description: 'Independent consulting services for small businesses',
                industry: 'Professional Services',
                size: 'INDIVIDUAL',
                website: 'https://johndoeconsulting.com',
                contactEmail: 'john@johndoeconsulting.com',
              },
            },
          },
        },
        UpdateOrganizationRequest: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              description: 'Organization name',
            },
            description: {
              type: 'string',
              maxLength: 500,
              description: 'Organization description',
            },
            industry: {
              type: 'string',
              maxLength: 100,
              description: 'Industry sector',
            },
            size: {
              type: 'string',
              enum: ['INDIVIDUAL', 'STARTUP', 'SMALL', 'MEDIUM', 'LARGE', 'ENTERPRISE'],
              description: 'Organization size',
            },
            website: {
              type: 'string',
              format: 'uri',
              description: 'Organization website',
            },
            billingEmail: {
              type: 'string',
              format: 'email',
              description: 'Billing contact email',
            },
          },
        },

        // --- API Key Management Schemas ---
        ApiKey: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Unique API key identifier',
              example: 'key_12345678',
            },
            name: {
              type: 'string',
              description: 'Human-readable name for the API key',
              example: 'Production Mobile App Key',
            },
            description: {
              type: 'string',
              nullable: true,
              description: 'Optional description of the API key purpose',
              example: 'API key for mobile app authentication in production',
            },
            keyPrefix: {
              type: 'string',
              description: 'Visible prefix of the API key',
              example: 'sk_prod_abc123',
            },
            organizationId: {
              type: 'string',
              format: 'uuid',
              description: 'Organization that owns this key',
            },
            projectId: {
              type: 'string',
              format: 'uuid',
              nullable: true,
              description: 'Associated project (if any)',
            },
            environment: {
              type: 'string',
              enum: ['DEVELOPMENT', 'STAGING', 'PRODUCTION', 'TESTING'],
              description: 'Environment where the key is valid',
              example: 'PRODUCTION',
            },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'SUSPENDED', 'REVOKED', 'EXPIRED'],
              description: 'Current status of the API key',
              example: 'ACTIVE',
            },
            scopes: {
              type: 'array',
              items: { type: 'string' },
              description: 'Allowed API scopes for this key',
              example: ['read:users', 'write:notifications'],
            },
            permissions: {
              type: 'object',
              description: 'Granular permissions object',
              additionalProperties: true,
              example: {
                read: ['users', 'notifications'],
                write: ['notifications'],
              },
            },
            rateLimit: {
              type: 'integer',
              minimum: 1,
              description: 'Requests per hour limit',
              example: 1000,
            },
            quotaLimit: {
              type: 'integer',
              nullable: true,
              description: 'Monthly quota limit (if set)',
              example: 50000,
            },
            currentUsage: {
              type: 'integer',
              description: 'Current usage count for the rate limit period',
              example: 342,
            },
            lastUsedAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'When the key was last used',
            },
            lastUsedIp: {
              type: 'string',
              nullable: true,
              description: 'IP address of last usage',
              example: '192.168.1.100',
            },
            expiresAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'When the key expires (if set)',
            },
            ipWhitelist: {
              type: 'array',
              items: { type: 'string' },
              description: 'Allowed IP addresses/ranges',
              example: ['192.168.1.0/24', '10.0.0.0/8'],
            },
            referrerPolicy: {
              type: 'string',
              nullable: true,
              description: 'Allowed referrer domains',
              example: '*.acme.com',
            },
            metadata: {
              type: 'object',
              description: 'Additional metadata for the key',
              additionalProperties: true,
              example: { team: 'mobile', version: 'v2' },
            },
            tags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Tags for organizing keys',
              example: ['mobile', 'production', 'critical'],
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
            revokedAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'When the key was revoked (if applicable)',
            },
            revokedBy: {
              type: 'string',
              format: 'uuid',
              nullable: true,
              description: 'User who revoked the key',
            },
            revokedReason: {
              type: 'string',
              nullable: true,
              description: 'Reason for revocation',
              example: 'Security breach - key compromised',
            },
          },
        },
        ApiKeyWithUsage: {
          allOf: [
            { $ref: '#/components/schemas/ApiKey' },
            {
              type: 'object',
              properties: {
                organization: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                    slug: { type: 'string' },
                  },
                },
                project: {
                  type: 'object',
                  nullable: true,
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                  },
                },
                creator: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    email: { type: 'string', format: 'email' },
                    fullName: { type: 'string' },
                  },
                },
                usageStats: {
                  type: 'object',
                  properties: {
                    totalRequests: { type: 'integer', example: 15420 },
                    requestsThisMonth: { type: 'integer', example: 3240 },
                    requestsThisWeek: { type: 'integer', example: 890 },
                    requestsToday: { type: 'integer', example: 124 },
                    errorRate: { type: 'number', format: 'float', example: 0.025 },
                    avgResponseTime: { type: 'number', format: 'float', example: 150.5 },
                    lastError: {
                      type: 'object',
                      nullable: true,
                      properties: {
                        timestamp: { type: 'string', format: 'date-time' },
                        error: { type: 'string' },
                        endpoint: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          ],
        },
        CreateApiKeyRequest: {
          type: 'object',
          description:
            'Request payload for creating a new API key with environment-specific controls',
          required: ['name', 'organizationId', 'environment'],
          properties: {
            name: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              description: 'Human-readable name for the API key',
              example: 'Production Mobile App Key',
            },
            description: {
              type: 'string',
              maxLength: 500,
              description: 'Detailed description of the API key purpose and usage',
              example:
                'API key for mobile app authentication and user management in production environment',
            },
            organizationId: {
              type: 'string',
              format: 'uuid',
              description: 'Organization ID that will own this key',
              example: 'org_12345678',
            },
            projectId: {
              type: 'string',
              format: 'uuid',
              description: 'Optional project association for organization',
              example: 'proj_98765432',
            },
            environment: {
              type: 'string',
              enum: ['DEVELOPMENT', 'STAGING', 'PRODUCTION', 'TESTING'],
              description: 'Environment where the key will be valid (affects security policies)',
              example: 'PRODUCTION',
            },
            scopes: {
              type: 'array',
              items: {
                type: 'string',
                pattern: '^[a-z]+:[a-z_]+$',
              },
              description: 'Allowed API scopes for this key (format: action:resource)',
              example: ['read:users', 'write:notifications', 'admin:organizations'],
            },
            permissions: {
              type: 'object',
              description: 'Granular permissions object with boolean flags',
              properties: {
                canCreateUsers: { type: 'boolean', example: true },
                canDeleteUsers: { type: 'boolean', example: false },
                canSendNotifications: { type: 'boolean', example: true },
                canAccessAnalytics: { type: 'boolean', example: true },
              },
              additionalProperties: { type: 'boolean' },
            },
            rateLimit: {
              type: 'integer',
              minimum: 1,
              maximum: 10000,
              description: 'Requests per hour limit (higher limits for production)',
              example: 1000,
            },
            quotaLimit: {
              type: 'integer',
              minimum: 1,
              description: 'Monthly quota limit for billing purposes',
              example: 50000,
            },
            expiresAt: {
              type: 'string',
              format: 'date-time',
              description: 'When the key should expire (ISO 8601 format)',
              example: '2025-12-31T23:59:59Z',
            },
            ipWhitelist: {
              type: 'array',
              items: {
                type: 'string',
                pattern: '^\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}(/\\d{1,2})?$',
              },
              description: 'Allowed IP addresses/CIDR ranges for enhanced security',
              example: ['192.168.1.0/24', '10.0.0.0/8'],
            },
            referrerPolicy: {
              type: 'string',
              description: 'Allowed referrer domains (wildcards supported)',
              example: '*.acme.com',
            },
            metadata: {
              type: 'object',
              description: 'Additional metadata for key management and tracking',
              properties: {
                team: { type: 'string', example: 'mobile-team' },
                purpose: { type: 'string', example: 'mobile-app-auth' },
                contact: { type: 'string', example: 'john.doe@acme.com' },
              },
              additionalProperties: true,
            },
            tags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Tags for organizing and filtering keys',
              example: ['mobile', 'production', 'high-priority'],
            },
          },
          examples: {
            development: {
              summary: 'Development Environment Key',
              description: 'API key for development with broad permissions and relaxed limits',
              value: {
                name: 'Development Testing Key',
                description: 'API key for local development and testing',
                organizationId: 'org_12345678',
                environment: 'DEVELOPMENT',
                scopes: ['read:users', 'write:users', 'read:notifications'],
                rateLimit: 500,
                quotaLimit: 10000,
                tags: ['development', 'testing'],
                metadata: {
                  team: 'backend-team',
                  purpose: 'local-development',
                },
              },
            },
            production: {
              summary: 'Production Environment Key',
              description: 'Secure API key for production with strict controls',
              value: {
                name: 'Production API Key',
                description: 'Secure API key for production mobile application',
                organizationId: 'org_12345678',
                projectId: 'proj_98765432',
                environment: 'PRODUCTION',
                scopes: ['read:users', 'write:notifications'],
                permissions: {
                  canCreateUsers: true,
                  canDeleteUsers: false,
                  canSendNotifications: true,
                  canAccessAnalytics: true,
                },
                rateLimit: 2000,
                quotaLimit: 100000,
                expiresAt: '2025-12-31T23:59:59Z',
                ipWhitelist: ['203.0.113.0/24'],
                referrerPolicy: '*.acme.com',
                tags: ['production', 'mobile', 'high-security'],
                metadata: {
                  team: 'mobile-team',
                  purpose: 'mobile-app-production',
                  contact: 'mobile-team@acme.com',
                },
              },
            },
            restricted: {
              summary: 'Restricted Access Key',
              description: 'API key with limited scope and strict IP restrictions',
              value: {
                name: 'Analytics Dashboard Key',
                description: 'Read-only key for analytics dashboard',
                organizationId: 'org_12345678',
                environment: 'PRODUCTION',
                scopes: ['read:analytics', 'read:reports'],
                permissions: {
                  canAccessAnalytics: true,
                  canCreateUsers: false,
                  canDeleteUsers: false,
                },
                rateLimit: 100,
                quotaLimit: 5000,
                expiresAt: '2025-06-30T23:59:59Z',
                ipWhitelist: ['198.51.100.10/32'],
                tags: ['analytics', 'read-only', 'dashboard'],
                metadata: {
                  team: 'analytics-team',
                  purpose: 'dashboard-access',
                },
              },
            },
          },
        },
        CreateApiKeyResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'API key created successfully',
            },
            data: {
              type: 'object',
              properties: {
                apiKey: { $ref: '#/components/schemas/ApiKeyWithUsage' },
                key: {
                  type: 'string',
                  description: 'The actual API key (only shown once)',
                  example: 'sk_prod_abc123def456ghi789jkl012mno345pqr678stu901vwx234yz',
                },
                warning: {
                  type: 'string',
                  example: 'Store this key securely - it will not be shown again!',
                },
              },
            },
          },
        },
        UpdateApiKeyRequest: {
          type: 'object',
          required: ['id'],
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'API key ID to update',
            },
            name: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              description: 'New name for the API key',
            },
            description: {
              type: 'string',
              maxLength: 500,
              description: 'New description',
            },
            scopes: {
              type: 'array',
              items: { type: 'string' },
              description: 'Updated scopes',
            },
            rateLimit: {
              type: 'integer',
              minimum: 1,
              maximum: 10000,
              description: 'Updated rate limit',
            },
            quotaLimit: {
              type: 'integer',
              minimum: 1,
              description: 'Updated quota limit',
            },
            expiresAt: {
              type: 'string',
              format: 'date-time',
              description: 'Updated expiration date',
            },
            ipWhitelist: {
              type: 'array',
              items: { type: 'string' },
              description: 'Updated IP whitelist',
            },
            metadata: {
              type: 'object',
              additionalProperties: true,
            },
            tags: {
              type: 'array',
              items: { type: 'string' },
            },
          },
        },
        RegenerateApiKeyRequest: {
          type: 'object',
          properties: {
            expiresAt: {
              type: 'string',
              format: 'date-time',
              description: 'New expiration date for the regenerated key',
            },
            revokeOld: {
              type: 'boolean',
              description: 'Whether to revoke the old key immediately',
              default: true,
            },
          },
        },
        RegenerateApiKeyResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'API key regenerated successfully',
            },
            data: {
              type: 'object',
              properties: {
                key: {
                  type: 'string',
                  description: 'The new API key',
                  example: 'sk_prod_new123def456ghi789jkl012mno345pqr678stu901vwx234yz',
                },
                keyPrefix: {
                  type: 'string',
                  example: 'sk_prod_new123',
                },
                expiresAt: {
                  type: 'string',
                  format: 'date-time',
                  nullable: true,
                },
                oldKeyRevoked: {
                  type: 'boolean',
                  example: true,
                },
              },
            },
          },
        },
        ApiKeyUsageAnalytics: {
          type: 'object',
          properties: {
            keyId: {
              type: 'string',
              format: 'uuid',
            },
            period: {
              type: 'object',
              properties: {
                startDate: { type: 'string', format: 'date-time' },
                endDate: { type: 'string', format: 'date-time' },
              },
            },
            metrics: {
              type: 'object',
              properties: {
                totalRequests: { type: 'integer', example: 15420 },
                successfulRequests: { type: 'integer', example: 15012 },
                failedRequests: { type: 'integer', example: 408 },
                errorRate: { type: 'number', format: 'float', example: 0.0264 },
                avgResponseTime: { type: 'number', format: 'float', example: 142.5 },
                quotaUsage: { type: 'number', format: 'float', example: 0.3084 },
              },
            },
            usage: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  date: { type: 'string', format: 'date' },
                  requests: { type: 'integer' },
                  errors: { type: 'integer' },
                  avgResponseTime: { type: 'number', format: 'float' },
                },
              },
            },
            topEndpoints: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  endpoint: { type: 'string', example: '/api/v1/users' },
                  requests: { type: 'integer', example: 2450 },
                  errorRate: { type: 'number', format: 'float', example: 0.012 },
                },
              },
            },
            geoDistribution: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  country: { type: 'string', example: 'United States' },
                  requests: { type: 'integer', example: 8920 },
                },
              },
            },
          },
        },

        // --- Pagination Schemas ---
        PaginationMeta: {
          type: 'object',
          description: 'Pagination metadata with comprehensive navigation information',
          properties: {
            page: {
              type: 'integer',
              minimum: 1,
              description: 'Current page number (1-based)',
              example: 2,
            },
            limit: {
              type: 'integer',
              minimum: 1,
              maximum: 100,
              description: 'Number of items per page',
              example: 20,
            },
            total: {
              type: 'integer',
              minimum: 0,
              description: 'Total number of items across all pages',
              example: 145,
            },
            totalPages: {
              type: 'integer',
              minimum: 0,
              description: 'Total number of pages',
              example: 8,
            },
            hasNext: {
              type: 'boolean',
              description: 'Whether there are more pages after current page',
              example: true,
            },
            hasPrev: {
              type: 'boolean',
              description: 'Whether there are pages before current page',
              example: true,
            },
            nextPage: {
              type: 'integer',
              nullable: true,
              description: 'Next page number (null if no next page)',
              example: 3,
            },
            prevPage: {
              type: 'integer',
              nullable: true,
              description: 'Previous page number (null if no previous page)',
              example: 1,
            },
            startIndex: {
              type: 'integer',
              description: 'Index of first item on current page (0-based)',
              example: 20,
            },
            endIndex: {
              type: 'integer',
              description: 'Index of last item on current page (0-based)',
              example: 39,
            },
          },
          required: ['page', 'limit', 'total', 'totalPages', 'hasNext', 'hasPrev'],
          example: {
            page: 2,
            limit: 20,
            total: 145,
            totalPages: 8,
            hasNext: true,
            hasPrev: true,
            nextPage: 3,
            prevPage: 1,
            startIndex: 20,
            endIndex: 39,
          },
        },
        PaginatedResponse: {
          type: 'object',
          description: 'Generic paginated response wrapper',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Data retrieved successfully',
            },
            data: {
              type: 'object',
              properties: {
                items: {
                  type: 'array',
                  description: 'Array of items for current page',
                  items: {
                    type: 'object',
                    description: 'Individual item (type varies by endpoint)',
                  },
                },
                pagination: {
                  $ref: '#/components/schemas/PaginationMeta',
                },
                filters: {
                  type: 'object',
                  description: 'Applied filters and search criteria',
                  properties: {
                    search: {
                      type: 'string',
                      description: 'Search query applied',
                      example: 'tech',
                    },
                    status: {
                      type: 'string',
                      description: 'Status filter applied',
                      example: 'ACTIVE',
                    },
                    environment: {
                      type: 'string',
                      description: 'Environment filter (for API keys)',
                      example: 'PRODUCTION',
                    },
                    sortBy: {
                      type: 'string',
                      description: 'Field used for sorting',
                      example: 'createdAt',
                    },
                    sortOrder: {
                      type: 'string',
                      enum: ['asc', 'desc'],
                      description: 'Sort direction',
                      example: 'desc',
                    },
                  },
                },
                summary: {
                  type: 'object',
                  description: 'Summary statistics for the filtered dataset',
                  properties: {
                    totalFiltered: {
                      type: 'integer',
                      description: 'Total items matching current filters',
                      example: 145,
                    },
                    totalUnfiltered: {
                      type: 'integer',
                      description: 'Total items without any filters',
                      example: 230,
                    },
                  },
                },
              },
              required: ['items', 'pagination'],
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2025-08-03T10:30:00Z',
            },
          },
          required: ['success', 'message', 'data', 'timestamp'],
        },
        PaginatedOrganizationsResponse: {
          allOf: [
            { $ref: '#/components/schemas/PaginatedResponse' },
            {
              type: 'object',
              properties: {
                data: {
                  type: 'object',
                  properties: {
                    items: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/OrganizationWithMembers' },
                    },
                    pagination: { $ref: '#/components/schemas/PaginationMeta' },
                    summary: {
                      type: 'object',
                      properties: {
                        totalOrganizations: {
                          type: 'integer',
                          example: 145,
                        },
                        activeOrganizations: {
                          type: 'integer',
                          example: 142,
                        },
                        bySize: {
                          type: 'object',
                          properties: {
                            STARTUP: { type: 'integer', example: 45 },
                            SMALL: { type: 'integer', example: 38 },
                            MEDIUM: { type: 'integer', example: 32 },
                            LARGE: { type: 'integer', example: 18 },
                            ENTERPRISE: { type: 'integer', example: 12 },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          ],
        },
        PaginatedApiKeysResponse: {
          allOf: [
            { $ref: '#/components/schemas/PaginatedResponse' },
            {
              type: 'object',
              properties: {
                data: {
                  type: 'object',
                  properties: {
                    items: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/ApiKeyWithUsage' },
                    },
                    pagination: { $ref: '#/components/schemas/PaginationMeta' },
                    summary: {
                      type: 'object',
                      properties: {
                        totalKeys: {
                          type: 'integer',
                          example: 45,
                        },
                        activeKeys: {
                          type: 'integer',
                          example: 42,
                        },
                        expiringSoon: {
                          type: 'integer',
                          description: 'Keys expiring within 30 days',
                          example: 3,
                        },
                        byEnvironment: {
                          type: 'object',
                          properties: {
                            DEVELOPMENT: { type: 'integer', example: 15 },
                            STAGING: { type: 'integer', example: 12 },
                            PRODUCTION: { type: 'integer', example: 18 },
                          },
                        },
                        totalRequests24h: {
                          type: 'integer',
                          description: 'Total requests across all keys in last 24h',
                          example: 156789,
                        },
                      },
                    },
                  },
                },
              },
            },
          ],
        },

        // --- Common Response Schemas ---
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Operation completed successfully',
            },
            data: {
              type: 'object',
              description: 'Response data (varies by endpoint)',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Response timestamp',
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Validation failed',
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string', example: 'mobileNumber' },
                  message: { type: 'string', example: 'Invalid mobile number format' },
                },
              },
            },
            code: {
              type: 'string',
              example: 'VALIDATION_ERROR',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        ValidationErrorResponse: {
          allOf: [
            { $ref: '#/components/schemas/ErrorResponse' },
            {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  example: 'VALIDATION_ERROR',
                },
              },
            },
          ],
        },
        RateLimitErrorResponse: {
          allOf: [
            { $ref: '#/components/schemas/ErrorResponse' },
            {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  example: 'RATE_LIMIT_EXCEEDED',
                },
                retryAfter: {
                  type: 'integer',
                  description: 'Seconds to wait before retrying',
                  example: 900,
                },
              },
            },
          ],
        },
        UnauthorizedErrorResponse: {
          allOf: [
            { $ref: '#/components/schemas/ErrorResponse' },
            {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  example: 'UNAUTHORIZED',
                },
              },
            },
          ],
        },

        // --- Workflow Schemas ---
        Workflow: {
          type: 'object',
          description: 'Automation workflow definition',
          properties: {
            id: {
              type: 'string',
              description: 'Unique identifier for the workflow',
              example: 'workflow_123',
            },
            name: {
              type: 'string',
              description: 'Human-readable name for the workflow',
              example: 'Automated payment processing workflow',
            },
            description: {
              type: 'string',
              nullable: true,
              description: 'Optional description of the workflow purpose',
              example: 'Automatically processes payments and sends notifications',
            },
            trigger: {
              type: 'object',
              description: 'Trigger configuration for workflow execution',
              example: {
                type: 'webhook',
                endpoint: '/webhooks/payment-received',
                conditions: { amount: { gte: 100 } },
              },
            },
            steps: {
              type: 'array',
              description: 'Ordered list of workflow steps',
              items: {
                type: 'object',
                description: 'Individual workflow step',
              },
              example: [
                { type: 'validate_payment', config: { currency: 'USD' } },
                { type: 'send_notification', config: { template: 'payment_success' } },
              ],
            },
            isActive: {
              type: 'boolean',
              description: 'Whether the workflow is currently active',
              example: true,
            },
            organizationId: {
              type: 'string',
              format: 'uuid',
              description: 'Organization that owns this workflow',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'When the workflow was created',
              example: '2025-01-13T10:30:00Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'When the workflow was last modified',
              example: '2025-01-13T14:45:00Z',
            },
          },
          required: [
            'id',
            'name',
            'trigger',
            'steps',
            'isActive',
            'organizationId',
            'createdAt',
            'updatedAt',
          ],
        },
        WorkflowExecution: {
          type: 'object',
          description: 'Workflow execution record',
          properties: {
            id: {
              type: 'string',
              description: 'Unique execution identifier',
              example: 'exec_456',
            },
            workflowId: {
              type: 'string',
              description: 'ID of the executed workflow',
              example: 'workflow_123',
            },
            status: {
              type: 'string',
              enum: ['pending', 'running', 'completed', 'failed'],
              description: 'Current execution status',
              example: 'completed',
            },
            input: {
              type: 'object',
              nullable: true,
              description: 'Input data that triggered the execution',
              example: { paymentId: 'pay_789', amount: 150.0 },
            },
            output: {
              type: 'object',
              nullable: true,
              description: 'Output data from the execution',
              example: { notificationSent: true, processedAt: '2025-01-13T10:35:00Z' },
            },
            error: {
              type: 'string',
              nullable: true,
              description: 'Error message if execution failed',
              example: null,
            },
            duration: {
              type: 'integer',
              nullable: true,
              description: 'Execution duration in milliseconds',
              example: 2340,
            },
            startedAt: {
              type: 'string',
              format: 'date-time',
              description: 'When execution started',
              example: '2025-01-13T10:32:00Z',
            },
            completedAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'When execution completed',
              example: '2025-01-13T10:34:20Z',
            },
          },
          required: ['id', 'workflowId', 'status', 'startedAt'],
        },
      },
      responses: {
        Success: {
          description: 'Successful operation',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/SuccessResponse' },
              examples: {
                basicSuccess: {
                  summary: 'Basic success response',
                  value: {
                    success: true,
                    message: 'Operation completed successfully',
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
                dataSuccess: {
                  summary: 'Success response with data',
                  value: {
                    success: true,
                    message: 'Data retrieved successfully',
                    data: {
                      id: 'example_123',
                      name: 'Example Resource',
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
              },
            },
          },
        },
        ValidationError: {
          description: 'Validation error - Request data does not meet API requirements',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
              examples: {
                fieldValidation: {
                  summary: 'Field validation errors',
                  value: {
                    success: false,
                    message: 'Validation failed',
                    error: {
                      code: 'VALIDATION_ERROR',
                      message: 'Request validation failed',
                      details: [
                        {
                          field: 'email',
                          message: 'Invalid email format',
                          value: 'invalid-email',
                        },
                        {
                          field: 'name',
                          message: 'Name is required',
                          value: null,
                        },
                      ],
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
                typeValidation: {
                  summary: 'Type validation error',
                  value: {
                    success: false,
                    message: 'Invalid request format',
                    error: {
                      code: 'TYPE_ERROR',
                      message: 'Expected number but received string',
                      details: [
                        {
                          field: 'age',
                          message: 'Must be a valid number',
                          value: 'not-a-number',
                        },
                      ],
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
              },
            },
          },
        },
        UnauthorizedError: {
          description: 'Unauthorized - Authentication required or invalid credentials',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                missingToken: {
                  summary: 'Missing authentication token',
                  value: {
                    success: false,
                    message: 'Authentication required',
                    error: {
                      code: 'MISSING_TOKEN',
                      message: 'Authorization header is required',
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
                invalidToken: {
                  summary: 'Invalid or expired token',
                  value: {
                    success: false,
                    message: 'Invalid authentication token',
                    error: {
                      code: 'INVALID_TOKEN',
                      message: 'Token is invalid or has expired',
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
                expiredToken: {
                  summary: 'Expired authentication token',
                  value: {
                    success: false,
                    message: 'Token has expired',
                    error: {
                      code: 'TOKEN_EXPIRED',
                      message: 'Please refresh your authentication token',
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
              },
            },
          },
          headers: {
            'WWW-Authenticate': {
              description: 'Authentication scheme required',
              schema: {
                type: 'string',
                example: 'Bearer',
              },
            },
          },
        },
        ForbiddenError: {
          description: 'Forbidden - Insufficient permissions for this resource',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                insufficientPermissions: {
                  summary: 'Insufficient permissions',
                  value: {
                    success: false,
                    message: 'Access denied',
                    error: {
                      code: 'INSUFFICIENT_PERMISSIONS',
                      message: 'You do not have permission to access this resource',
                      requiredRole: 'ADMIN',
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
                organizationAccess: {
                  summary: 'Organization access denied',
                  value: {
                    success: false,
                    message: 'Organization access denied',
                    error: {
                      code: 'ORGANIZATION_ACCESS_DENIED',
                      message: 'You are not a member of this organization',
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
              },
            },
          },
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                resourceNotFound: {
                  summary: 'Resource not found',
                  value: {
                    success: false,
                    message: 'Resource not found',
                    error: {
                      code: 'RESOURCE_NOT_FOUND',
                      message: 'The requested resource could not be found',
                      resourceType: 'Organization',
                      resourceId: 'org_12345',
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
              },
            },
          },
        },
        ConflictError: {
          description:
            'Conflict - Resource already exists or operation conflicts with current state',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                duplicateResource: {
                  summary: 'Duplicate resource',
                  value: {
                    success: false,
                    message: 'Resource already exists',
                    error: {
                      code: 'DUPLICATE_RESOURCE',
                      message: 'An organization with this name already exists',
                      conflictingField: 'name',
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
              },
            },
          },
        },
        RateLimitError: {
          description: 'Rate limit exceeded - Too many requests',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RateLimitErrorResponse' },
              examples: {
                rateLimitExceeded: {
                  summary: 'Rate limit exceeded',
                  value: {
                    success: false,
                    message: 'Rate limit exceeded',
                    error: {
                      code: 'RATE_LIMIT_EXCEEDED',
                      message: 'Too many requests. Please try again later.',
                      retryAfter: 60,
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
              },
            },
          },
          headers: {
            'X-RateLimit-Limit': {
              description: 'Request limit per window',
              schema: { type: 'integer', example: 100 },
            },
            'X-RateLimit-Remaining': {
              description: 'Remaining requests in window',
              schema: { type: 'integer', example: 0 },
            },
            'X-RateLimit-Reset': {
              description: 'Window reset time (Unix timestamp)',
              schema: { type: 'integer', example: 1691747400 },
            },
            'Retry-After': {
              description: 'Seconds to wait before retrying',
              schema: { type: 'integer', example: 60 },
            },
          },
        },
        InternalError: {
          description: 'Internal server error - Something went wrong on our end',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                serverError: {
                  summary: 'Internal server error',
                  value: {
                    success: false,
                    message: 'Internal server error',
                    error: {
                      code: 'INTERNAL_ERROR',
                      message: 'An unexpected error occurred. Please try again later.',
                      trackingId: 'err_7891011',
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
                databaseError: {
                  summary: 'Database connection error',
                  value: {
                    success: false,
                    message: 'Service temporarily unavailable',
                    error: {
                      code: 'DATABASE_ERROR',
                      message: 'Database connection failed. Please try again later.',
                      trackingId: 'err_7891012',
                    },
                    timestamp: '2025-08-03T10:30:00Z',
                  },
                },
              },
            },
          },
        },
        // ================================================
        // SUBSCRIPTION MANAGEMENT SCHEMAS
        // ================================================
        Plan: {
          type: 'object',
          required: ['id', 'name', 'price', 'currency', 'apiLimit'],
          properties: {
            id: {
              type: 'string',
              description: 'Unique plan identifier',
              example: 'plan_pro',
            },
            name: {
              type: 'string',
              description: 'Plan display name',
              example: 'Pro',
            },
            description: {
              type: 'string',
              nullable: true,
              description: 'Plan description',
              example: 'For growing businesses and production use',
            },
            price: {
              type: 'integer',
              description: 'Price in smallest currency unit (paise for INR)',
              example: 99900,
            },
            currency: {
              type: 'string',
              description: 'Currency code',
              example: 'INR',
              default: 'INR',
            },
            apiLimit: {
              type: 'integer',
              description: 'Monthly API call limit',
              example: 50000,
            },
            features: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'List of plan features',
              example: [
                '50,000 API calls per month',
                'Advanced text-to-action processing',
                'Priority support',
                'Advanced analytics & insights',
              ],
            },
            razorpayPlanId: {
              type: 'string',
              nullable: true,
              description: 'Razorpay plan ID for payment processing',
              example: 'plan_RAZORPAY_PRO_PLAN_ID',
            },
            isActive: {
              type: 'boolean',
              description: 'Whether plan is available for subscription',
              example: true,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Plan creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
          },
        },
        Subscription: {
          type: 'object',
          required: ['id', 'userId', 'planId', 'status', 'currentPeriodEnd'],
          properties: {
            id: {
              type: 'string',
              description: 'Unique subscription identifier',
              example: 'sub_123456789',
            },
            userId: {
              type: 'string',
              description: 'User ID associated with subscription',
              example: 'user_987654321',
            },
            planId: {
              type: 'string',
              description: 'Plan ID',
              example: 'plan_pro',
            },
            status: {
              type: 'string',
              enum: ['TRIALING', 'ACTIVE', 'INACTIVE', 'HALTED', 'CANCELED'],
              description: 'Current subscription status',
              example: 'ACTIVE',
            },
            currentPeriodEnd: {
              type: 'string',
              format: 'date-time',
              description: 'End of current billing period',
              example: '2025-09-14T00:00:00.000Z',
            },
            trialEnd: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'End of trial period',
              example: '2025-08-21T00:00:00.000Z',
            },
            cancelAtPeriodEnd: {
              type: 'boolean',
              description: 'Whether subscription will cancel at period end',
              example: false,
            },
            razorpaySubscriptionId: {
              type: 'string',
              nullable: true,
              description: 'Razorpay subscription ID',
              example: 'sub_RAZORPAY_123456',
            },
            razorpayCustomerId: {
              type: 'string',
              nullable: true,
              description: 'Razorpay customer ID',
              example: 'cust_RAZORPAY_789012',
            },
            plan: {
              $ref: '#/components/schemas/Plan',
              description: 'Associated plan details',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Subscription creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
          },
        },
        SubscriptionStatus: {
          type: 'object',
          properties: {
            hasSubscription: {
              type: 'boolean',
              description: 'Whether user has an active subscription',
              example: true,
            },
            subscription: {
              type: 'object',
              nullable: true,
              properties: {
                id: {
                  type: 'string',
                  description: 'Subscription ID',
                  example: 'sub_123456789',
                },
                status: {
                  type: 'string',
                  enum: ['TRIALING', 'ACTIVE', 'INACTIVE', 'HALTED', 'CANCELED'],
                  description: 'Current subscription status',
                  example: 'ACTIVE',
                },
                plan: {
                  type: 'object',
                  properties: {
                    id: {
                      type: 'string',
                      example: 'plan_pro',
                    },
                    name: {
                      type: 'string',
                      example: 'Pro',
                    },
                    price: {
                      type: 'integer',
                      example: 99900,
                    },
                    currency: {
                      type: 'string',
                      example: 'INR',
                    },
                    apiLimit: {
                      type: 'integer',
                      example: 50000,
                    },
                    features: {
                      type: 'array',
                      items: { type: 'string' },
                      example: ['50,000 API calls per month', 'Priority support'],
                    },
                  },
                },
                usage: {
                  type: 'object',
                  properties: {
                    current: {
                      type: 'integer',
                      description: 'Current month API usage',
                      example: 15423,
                    },
                    limit: {
                      type: 'integer',
                      description: 'Monthly API limit',
                      example: 50000,
                    },
                    percentage: {
                      type: 'integer',
                      description: 'Usage percentage',
                      example: 31,
                    },
                  },
                },
                currentPeriodEnd: {
                  type: 'string',
                  format: 'date-time',
                  description: 'End of current billing period',
                  example: '2025-09-14T00:00:00.000Z',
                },
                trialEnd: {
                  type: 'string',
                  format: 'date-time',
                  nullable: true,
                  description: 'End of trial period',
                  example: null,
                },
                cancelAtPeriodEnd: {
                  type: 'boolean',
                  description: 'Whether subscription will cancel at period end',
                  example: false,
                },
              },
            },
          },
        },
        ApiUsageStats: {
          type: 'object',
          properties: {
            currentUsage: {
              type: 'integer',
              description: 'Current month API usage count',
              example: 15423,
            },
            apiLimit: {
              type: 'integer',
              description: 'Monthly API limit for current plan',
              example: 50000,
            },
            usagePercentage: {
              type: 'number',
              description: 'Usage as percentage of limit',
              example: 30.85,
            },
            resetDate: {
              type: 'string',
              format: 'date-time',
              description: 'Next usage reset date (start of next month)',
              example: '2025-09-01T00:00:00.000Z',
            },
            plan: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                  example: 'Pro',
                },
                price: {
                  type: 'integer',
                  example: 99900,
                },
                currency: {
                  type: 'string',
                  example: 'INR',
                },
              },
            },
            subscription: {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                  example: 'sub_123456789',
                },
                status: {
                  type: 'string',
                  example: 'ACTIVE',
                },
                currentPeriodEnd: {
                  type: 'string',
                  format: 'date-time',
                  example: '2025-09-14T00:00:00.000Z',
                },
              },
            },
          },
        },
        CreateSubscriptionRequest: {
          type: 'object',
          required: ['planId'],
          properties: {
            planId: {
              type: 'string',
              description: 'ID of the plan to subscribe to',
              example: 'plan_pro',
            },
            customerDetails: {
              type: 'object',
              description: 'Optional customer details for Razorpay',
              properties: {
                email: {
                  type: 'string',
                  format: 'email',
                  description: 'Customer email',
                  example: 'customer@example.com',
                },
                name: {
                  type: 'string',
                  description: 'Customer name',
                  example: 'John Doe',
                },
                phone: {
                  type: 'string',
                  description: 'Customer phone number',
                  example: '+919876543210',
                },
              },
            },
          },
        },
        CreateSubscriptionResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Subscription created successfully',
            },
            data: {
              type: 'object',
              properties: {
                subscription: {
                  $ref: '#/components/schemas/Subscription',
                },
                razorpaySubscriptionId: {
                  type: 'string',
                  description: 'Razorpay subscription ID for payment',
                  example: 'sub_RAZORPAY_123456',
                },
                shortUrl: {
                  type: 'string',
                  description: 'Short URL for payment completion',
                  example: 'https://rzp.io/i/abc123',
                },
              },
            },
          },
        },
        CancelSubscriptionRequest: {
          type: 'object',
          properties: {
            cancelAtPeriodEnd: {
              type: 'boolean',
              description: 'Whether to cancel at end of current period or immediately',
              example: true,
              default: true,
            },
            reason: {
              type: 'string',
              description: 'Optional reason for cancellation',
              example: 'No longer needed',
            },
          },
        },
        SubscriptionError: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              description: 'Error message',
              example: 'Active subscription required',
            },
            error: {
              type: 'string',
              description: 'Error code',
              example: 'NO_ACTIVE_SUBSCRIPTION',
              enum: [
                'NO_ACTIVE_SUBSCRIPTION',
                'SUBSCRIPTION_EXPIRED',
                'API_LIMIT_EXCEEDED',
                'INVALID_PLAN',
                'PAYMENT_FAILED',
                'SUBSCRIPTION_ALREADY_EXISTS',
              ],
            },
            data: {
              type: 'object',
              nullable: true,
              description: 'Additional error context',
              properties: {
                currentUsage: {
                  type: 'integer',
                  example: 50000,
                },
                apiLimit: {
                  type: 'integer',
                  example: 50000,
                },
                usagePercentage: {
                  type: 'integer',
                  example: 100,
                },
                resetDate: {
                  type: 'string',
                  format: 'date-time',
                  example: '2025-09-01T00:00:00.000Z',
                },
                suggestedAction: {
                  type: 'string',
                  example: 'Please upgrade your plan or wait for the next billing cycle',
                },
              },
            },
          },
        },

        // --- Enterprise Payment Schemas ---
        PaymentProvider: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              enum: ['razorpay', 'stripe', 'paypal'],
              description: 'Payment provider identifier',
              example: 'razorpay',
            },
            name: {
              type: 'string',
              description: 'Provider display name',
              example: 'Razorpay',
            },
            status: {
              type: 'string',
              enum: ['active', 'coming_soon', 'deprecated'],
              description: 'Provider availability status',
              example: 'active',
            },
            supportedRegions: {
              type: 'array',
              items: { type: 'string' },
              description: 'Supported country codes',
              example: ['IN', 'US', 'GB'],
            },
            supportedCurrencies: {
              type: 'array',
              items: { type: 'string' },
              description: 'Supported currency codes',
              example: ['INR', 'USD', 'GBP'],
            },
            features: {
              type: 'array',
              items: { type: 'string' },
              description: 'Available features',
              example: ['subscriptions', 'oneTimePayments', 'refunds', 'webhooks'],
            },
          },
        },
        PaymentConfiguration: {
          type: 'object',
          properties: {
            providers: {
              type: 'array',
              items: { $ref: '#/components/schemas/PaymentProvider' },
              description: 'Configured payment providers',
            },
            primaryProvider: {
              $ref: '#/components/schemas/PaymentProvider',
              description: 'Primary payment provider for this organization',
            },
          },
        },
        SetupPaymentProviderRequest: {
          type: 'object',
          required: ['provider', 'config'],
          properties: {
            provider: {
              type: 'string',
              enum: ['razorpay', 'stripe', 'paypal'],
              description: 'Payment provider to setup',
              example: 'razorpay',
            },
            config: {
              type: 'object',
              required: ['keyId', 'keySecret'],
              properties: {
                keyId: {
                  type: 'string',
                  description: 'Provider API key ID',
                  example: 'rzp_test_xxxxxxxx',
                },
                keySecret: {
                  type: 'string',
                  description: 'Provider API key secret',
                  example: 'xxxxxxxxxxxxxxxx',
                },
                webhookSecret: {
                  type: 'string',
                  description: 'Webhook secret for signature verification',
                  example: 'webhook_secret_key',
                },
              },
            },
          },
        },
        CreateEnterpriseSubscriptionRequest: {
          type: 'object',
          required: ['planId'],
          properties: {
            planId: {
              type: 'string',
              description: 'Subscription plan identifier',
              example: 'enterprise_monthly',
            },
            customerData: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                  description: 'Customer full name',
                  example: 'John Doe',
                },
                email: {
                  type: 'string',
                  format: 'email',
                  description: 'Customer email address',
                  example: 'john@example.com',
                },
                phone: {
                  type: 'string',
                  description: 'Customer phone number',
                  example: '+919876543210',
                },
                address: {
                  type: 'object',
                  properties: {
                    line1: { type: 'string', example: '123 Main St' },
                    line2: { type: 'string', example: 'Apt 4B' },
                    city: { type: 'string', example: 'Mumbai' },
                    state: { type: 'string', example: 'Maharashtra' },
                    postal_code: { type: 'string', example: '400001' },
                    country: { type: 'string', example: 'IN' },
                  },
                },
              },
            },
          },
        },
        UpdateEnterpriseSubscriptionRequest: {
          type: 'object',
          properties: {
            planId: {
              type: 'string',
              description: 'New plan ID to upgrade/downgrade to',
              example: 'enterprise_yearly',
            },
            metadata: {
              type: 'object',
              description: 'Additional metadata for the subscription',
              additionalProperties: { type: 'string' },
              example: { upgrade_reason: 'better_pricing' },
            },
            notes: {
              type: 'object',
              description: 'Internal notes about the subscription',
              additionalProperties: { type: 'string' },
              example: { upgraded_by: 'admin' },
            },
          },
        },
        CancelEnterpriseSubscriptionRequest: {
          type: 'object',
          properties: {
            cancelAtPeriodEnd: {
              type: 'boolean',
              description: 'Whether to cancel at the end of the current period',
              default: true,
              example: true,
            },
            reason: {
              type: 'string',
              description: 'Reason for cancellation',
              example: 'Switching to different plan',
            },
          },
        },
        EnterpriseSubscription: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Subscription identifier',
              example: 'sub_KlGKmQWAmRt3LR',
            },
            planId: {
              type: 'string',
              description: 'Associated plan identifier',
              example: 'enterprise_monthly',
            },
            status: {
              type: 'string',
              enum: [
                'created',
                'authenticated',
                'active',
                'pending',
                'halted',
                'cancelled',
                'completed',
                'expired',
              ],
              description: 'Current subscription status',
              example: 'active',
            },
            currentStart: {
              type: 'string',
              format: 'date-time',
              description: 'Current billing period start',
            },
            currentEnd: {
              type: 'string',
              format: 'date-time',
              description: 'Current billing period end',
            },
            customerData: {
              type: 'object',
              description: 'Customer information',
            },
            metadata: {
              type: 'object',
              description: 'Additional metadata',
              additionalProperties: { type: 'string' },
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Subscription creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
          },
        },
        PaymentAnalytics: {
          type: 'object',
          properties: {
            totalRevenue: {
              type: 'number',
              description: 'Total revenue in the period',
              example: 50000.0,
            },
            transactionCount: {
              type: 'integer',
              description: 'Number of transactions',
              example: 125,
            },
            activeSubscriptions: {
              type: 'integer',
              description: 'Number of active subscriptions',
              example: 45,
            },
            avgTransactionValue: {
              type: 'number',
              description: 'Average transaction value',
              example: 400.0,
            },
            revenueByPlan: {
              type: 'object',
              description: 'Revenue breakdown by plan',
              additionalProperties: { type: 'number' },
              example: {
                enterprise_monthly: 30000.0,
                pro_monthly: 15000.0,
                basic_monthly: 5000.0,
              },
            },
            topCustomers: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  customerId: { type: 'string' },
                  revenue: { type: 'number' },
                  transactionCount: { type: 'integer' },
                },
              },
              description: 'Top customers by revenue',
            },
          },
        },
        PaymentHealth: {
          type: 'object',
          properties: {
            overall: {
              type: 'string',
              enum: ['healthy', 'degraded', 'down'],
              description: 'Overall payment system health',
              example: 'healthy',
            },
            providers: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  provider: { type: 'string', example: 'razorpay' },
                  status: {
                    type: 'string',
                    enum: ['healthy', 'degraded', 'down'],
                    example: 'healthy',
                  },
                  lastChecked: {
                    type: 'string',
                    format: 'date-time',
                    description: 'Last health check timestamp',
                  },
                  responseTime: {
                    type: 'number',
                    description: 'Response time in milliseconds',
                    example: 250.5,
                  },
                },
              },
              description: 'Health status of individual providers',
            },
          },
        },

        // --- Event Notification Schemas ---
        EventNotificationConfig: {
          type: 'object',
          properties: {
            eventType: {
              type: 'string',
              description: 'Event type identifier',
              example: 'user.registered',
            },
            templateName: {
              type: 'string',
              description: 'Template name to use for this event',
              example: 'welcome_email',
            },
            templateType: {
              type: 'string',
              enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP'],
              description: 'Notification channel type',
              example: 'EMAIL',
            },
            category: {
              type: 'string',
              enum: ['AUTH', 'MARKETING', 'TRANSACTIONAL', 'SYSTEM', 'SUPPORT'],
              description: 'Template category',
              example: 'AUTH',
            },
            recipients: {
              type: 'string',
              enum: ['user', 'organization_admins', 'organization_members', 'system_admins', 'all'],
              description: 'Recipient type for this event',
              example: 'user',
            },
            priority: {
              type: 'string',
              enum: ['low', 'normal', 'high', 'urgent'],
              description: 'Notification priority',
              example: 'normal',
            },
            enabled: {
              type: 'boolean',
              description: 'Whether this event notification is enabled',
              example: true,
            },
          },
        },
        UpdateEventConfigRequest: {
          type: 'object',
          properties: {
            templateName: {
              type: 'string',
              description: 'Template name to use',
              example: 'welcome_email',
            },
            templateType: {
              type: 'string',
              enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP'],
              description: 'Notification channel type',
            },
            category: {
              type: 'string',
              enum: ['AUTH', 'MARKETING', 'TRANSACTIONAL', 'SYSTEM', 'SUPPORT'],
              description: 'Template category',
            },
            recipients: {
              type: 'string',
              enum: ['user', 'organization_admins', 'organization_members', 'system_admins', 'all'],
              description: 'Recipient type',
            },
            priority: {
              type: 'string',
              enum: ['low', 'normal', 'high', 'urgent'],
              description: 'Notification priority',
            },
            enabled: {
              type: 'boolean',
              description: 'Enable/disable this event notification',
            },
          },
        },
        BulkUpdateEventConfigRequest: {
          type: 'object',
          required: ['configs'],
          properties: {
            configs: {
              type: 'array',
              items: {
                type: 'object',
                required: ['eventType'],
                properties: {
                  eventType: {
                    type: 'string',
                    description: 'Event type to update',
                  },
                  templateName: {
                    type: 'string',
                    description: 'Template name to use',
                  },
                  templateType: {
                    type: 'string',
                    enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP'],
                  },
                  category: {
                    type: 'string',
                    enum: ['AUTH', 'MARKETING', 'TRANSACTIONAL', 'SYSTEM', 'SUPPORT'],
                  },
                  recipients: {
                    type: 'string',
                    enum: [
                      'user',
                      'organization_admins',
                      'organization_members',
                      'system_admins',
                      'all',
                    ],
                  },
                  priority: {
                    type: 'string',
                    enum: ['low', 'normal', 'high', 'urgent'],
                  },
                  enabled: {
                    type: 'boolean',
                  },
                },
              },
              description: 'Array of event configurations to update',
            },
          },
        },
        TestEventNotificationRequest: {
          type: 'object',
          required: ['eventType'],
          properties: {
            eventType: {
              type: 'string',
              description: 'Event type to test',
              example: 'user.registered',
            },
            userId: {
              type: 'string',
              description: 'User ID for the event',
              example: 'user_123',
            },
            organizationId: {
              type: 'string',
              description: 'Organization ID for the event',
              example: 'org_456',
            },
            projectId: {
              type: 'string',
              description: 'Project ID for the event',
              example: 'proj_789',
            },
            teamId: {
              type: 'string',
              description: 'Team ID for the event',
              example: 'team_101',
            },
            apiKeyId: {
              type: 'string',
              description: 'API Key ID for the event',
              example: 'key_202',
            },
            subscriptionId: {
              type: 'string',
              description: 'Subscription ID for the event',
              example: 'sub_303',
            },
            paymentId: {
              type: 'string',
              description: 'Payment ID for the event',
              example: 'pay_404',
            },
            webhookId: {
              type: 'string',
              description: 'Webhook ID for the event',
              example: 'webhook_505',
            },
            workflowId: {
              type: 'string',
              description: 'Workflow ID for the event',
              example: 'workflow_606',
            },
            metadata: {
              type: 'object',
              description: 'Additional event metadata',
              additionalProperties: true,
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Event timestamp',
            },
          },
        },
        EventNotificationStats: {
          type: 'object',
          properties: {
            totalEvents: {
              type: 'integer',
              description: 'Total events processed',
              example: 1250,
            },
            successfulNotifications: {
              type: 'integer',
              description: 'Successfully sent notifications',
              example: 1200,
            },
            failedNotifications: {
              type: 'integer',
              description: 'Failed notifications',
              example: 50,
            },
            successRate: {
              type: 'number',
              description: 'Success rate percentage',
              example: 96.0,
            },
            byEventType: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  eventType: {
                    type: 'string',
                    example: 'user.registered',
                  },
                  count: {
                    type: 'integer',
                    example: 150,
                  },
                  successRate: {
                    type: 'number',
                    example: 98.5,
                  },
                },
              },
            },
            byTemplateType: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  templateType: {
                    type: 'string',
                    enum: ['SMS', 'EMAIL', 'PUSH', 'IN_APP'],
                  },
                  count: {
                    type: 'integer',
                  },
                  successRate: {
                    type: 'number',
                  },
                },
              },
            },
          },
        },

        // --- Notification Schemas ---
        SendNotificationRequest: {
          type: 'object',
          required: ['type', 'recipient'],
          properties: {
            type: {
              type: 'string',
              enum: ['sms', 'email', 'push', 'in_app'],
              description: 'Notification channel type',
              example: 'sms',
            },
            recipient: {
              type: 'string',
              description: 'Recipient identifier (phone, email, user ID)',
              example: '+919876543210',
            },
            templateId: {
              type: 'string',
              description: 'Template identifier for dynamic content',
              example: 'welcome_template',
            },
            content: {
              type: 'string',
              description: 'Direct message content (if not using template)',
              example: 'Welcome to our platform!',
            },
            data: {
              type: 'object',
              description: 'Template variables and data',
              additionalProperties: true,
              example: {
                userName: 'John Doe',
                companyName: 'My Enterprise',
              },
            },
            priority: {
              type: 'string',
              enum: ['low', 'normal', 'high', 'urgent'],
              description: 'Message priority level',
              default: 'normal',
              example: 'high',
            },
            scheduledAt: {
              type: 'string',
              format: 'date-time',
              description: 'Schedule message for future delivery',
              example: '2024-12-25T10:00:00Z',
            },
          },
        },
        Notification: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Notification identifier',
              example: 'notif_12345',
            },
            type: {
              type: 'string',
              enum: ['sms', 'email', 'push', 'in_app'],
              description: 'Notification channel',
            },
            recipient: {
              type: 'string',
              description: 'Recipient identifier',
            },
            status: {
              type: 'string',
              enum: ['pending', 'sent', 'delivered', 'failed', 'cancelled'],
              description: 'Delivery status',
              example: 'delivered',
            },
            content: {
              type: 'string',
              description: 'Final message content',
            },
            scheduledAt: {
              type: 'string',
              format: 'date-time',
              description: 'Scheduled delivery time',
            },
            sentAt: {
              type: 'string',
              format: 'date-time',
              description: 'Actual send time',
            },
            deliveredAt: {
              type: 'string',
              format: 'date-time',
              description: 'Delivery confirmation time',
            },
            errorMessage: {
              type: 'string',
              description: 'Error details if delivery failed',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
            },
          },
        },

        // --- SMS Template Schemas ---
        CreateSMSTemplateRequest: {
          type: 'object',
          required: ['name', 'content', 'category'],
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              description: 'Template name',
              example: 'Welcome Message',
            },
            content: {
              type: 'string',
              minLength: 1,
              maxLength: 1000,
              description: 'Template content with variables',
              example: 'Welcome {{userName}} to {{companyName}}! Your account is now active.',
            },
            category: {
              type: 'string',
              enum: ['onboarding', 'marketing', 'transactional', 'alerts', 'reminders'],
              description: 'Template category',
              example: 'onboarding',
            },
            variables: {
              type: 'array',
              items: { type: 'string' },
              description: 'Available template variables',
              example: ['userName', 'companyName'],
            },
            description: {
              type: 'string',
              maxLength: 500,
              description: 'Template description',
              example: 'Welcome message for new users',
            },
            tags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Tags for organization',
              example: ['welcome', 'onboarding'],
            },
          },
        },
        SMSTemplate: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Template identifier',
              example: 'tmpl_12345',
            },
            name: {
              type: 'string',
              description: 'Template name',
            },
            content: {
              type: 'string',
              description: 'Template content',
            },
            category: {
              type: 'string',
              description: 'Template category',
            },
            variables: {
              type: 'array',
              items: { type: 'string' },
              description: 'Template variables',
            },
            status: {
              type: 'string',
              enum: ['active', 'inactive', 'draft'],
              description: 'Template status',
              example: 'active',
            },
            usageCount: {
              type: 'integer',
              description: 'Number of times used',
              example: 150,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
          },
        },
        SendDirectSMSRequest: {
          type: 'object',
          required: ['templateId', 'recipient'],
          properties: {
            templateId: {
              type: 'string',
              description: 'SMS template identifier',
              example: 'welcome_template_id',
            },
            recipient: {
              type: 'string',
              description: 'Recipient phone number',
              example: '+919876543210',
            },
            variables: {
              type: 'object',
              description: 'Variable substitutions for template',
              additionalProperties: { type: 'string' },
              example: {
                userName: 'John Doe',
                companyName: 'My Enterprise',
              },
            },
            priority: {
              type: 'string',
              enum: ['low', 'normal', 'high', 'urgent'],
              description: 'Message priority',
              default: 'normal',
              example: 'high',
            },
          },
        },

        // --- Analytics Schemas ---
        UsageAnalytics: {
          type: 'object',
          properties: {
            period: {
              type: 'string',
              description: 'Analytics period',
              example: '30d',
            },
            metrics: {
              type: 'object',
              properties: {
                api_calls: {
                  type: 'object',
                  properties: {
                    total: { type: 'integer', example: 15000 },
                    successful: { type: 'integer', example: 14500 },
                    failed: { type: 'integer', example: 500 },
                    avg_response_time: { type: 'number', example: 250.5 },
                  },
                },
                sms_sent: {
                  type: 'object',
                  properties: {
                    total: { type: 'integer', example: 2500 },
                    delivered: { type: 'integer', example: 2450 },
                    failed: { type: 'integer', example: 50 },
                    delivery_rate: { type: 'number', example: 98.0 },
                  },
                },
                users_active: {
                  type: 'object',
                  properties: {
                    total: { type: 'integer', example: 1200 },
                    new: { type: 'integer', example: 150 },
                    returning: { type: 'integer', example: 1050 },
                  },
                },
              },
            },
            trends: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  date: { type: 'string', format: 'date' },
                  api_calls: { type: 'integer' },
                  sms_sent: { type: 'integer' },
                  users_active: { type: 'integer' },
                },
              },
              description: 'Daily trend data',
            },
          },
        },
        RealtimeMetrics: {
          type: 'object',
          properties: {
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Metrics timestamp',
            },
            active_users: {
              type: 'integer',
              description: 'Currently active users',
              example: 45,
            },
            requests_per_minute: {
              type: 'integer',
              description: 'Current request rate',
              example: 120,
            },
            avg_response_time: {
              type: 'number',
              description: 'Average response time in ms',
              example: 180.5,
            },
            error_rate: {
              type: 'number',
              description: 'Error rate percentage',
              example: 2.1,
            },
            queue_size: {
              type: 'integer',
              description: 'Pending notifications in queue',
              example: 25,
            },
          },
        },

        // --- Security Schemas ---
        SecurityEvent: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Event identifier',
              example: 'evt_12345',
            },
            type: {
              type: 'string',
              enum: [
                'login_attempt',
                'failed_auth',
                'rate_limit_exceeded',
                'suspicious_activity',
                'ip_blocked',
              ],
              description: 'Event type',
              example: 'failed_auth',
            },
            severity: {
              type: 'string',
              enum: ['low', 'medium', 'high', 'critical'],
              description: 'Event severity',
              example: 'high',
            },
            source_ip: {
              type: 'string',
              description: 'Source IP address',
              example: '192.168.1.100',
            },
            user_agent: {
              type: 'string',
              description: 'User agent string',
            },
            details: {
              type: 'object',
              description: 'Additional event details',
              additionalProperties: true,
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Event timestamp',
            },
          },
        },
        BlockIPRequest: {
          type: 'object',
          required: ['ipAddress', 'reason'],
          properties: {
            ipAddress: {
              type: 'string',
              description: 'IP address to block',
              example: '192.168.1.100',
            },
            reason: {
              type: 'string',
              description: 'Reason for blocking',
              example: 'Suspicious activity detected',
            },
            duration: {
              type: 'string',
              description: 'Block duration (e.g., 24h, 7d, permanent)',
              example: '24h',
            },
          },
        },

        // --- Webhook Schemas ---
        CreateWebhookRequest: {
          type: 'object',
          required: ['url', 'events'],
          properties: {
            url: {
              type: 'string',
              format: 'uri',
              description: 'Webhook endpoint URL',
              example: 'https://your-app.com/webhooks/skira',
            },
            events: {
              type: 'array',
              items: {
                type: 'string',
                enum: [
                  'payment.success',
                  'payment.failed',
                  'subscription.created',
                  'subscription.updated',
                  'subscription.cancelled',
                  'user.created',
                  'notification.sent',
                ],
              },
              description: 'Events to subscribe to',
              example: ['payment.success', 'subscription.created'],
            },
            secret: {
              type: 'string',
              description: 'Secret for webhook signature verification',
              example: 'your_webhook_secret',
            },
            description: {
              type: 'string',
              description: 'Webhook description',
              example: 'Payment notifications webhook',
            },
            active: {
              type: 'boolean',
              description: 'Whether webhook is active',
              default: true,
              example: true,
            },
          },
        },
        Webhook: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Webhook identifier',
              example: 'wh_12345',
            },
            url: {
              type: 'string',
              description: 'Webhook URL',
            },
            events: {
              type: 'array',
              items: { type: 'string' },
              description: 'Subscribed events',
            },
            active: {
              type: 'boolean',
              description: 'Webhook status',
            },
            lastDelivery: {
              type: 'string',
              format: 'date-time',
              description: 'Last successful delivery',
            },
            deliveryCount: {
              type: 'integer',
              description: 'Total deliveries',
              example: 150,
            },
            failureCount: {
              type: 'integer',
              description: 'Failed deliveries',
              example: 5,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and JWT token management',
      },
      {
        name: 'Users',
        description: 'User profile and account management',
      },
      {
        name: 'Notifications',
        description: 'Multi-channel notification system',
      },
      {
        name: 'Templates',
        description: 'Notification template management',
      },
      {
        name: 'Event Notifications',
        description: 'Event-driven notification system with automatic triggers',
      },
      {
        name: 'SMS Templates',
        description: 'SMS template management with database-driven templates',
      },
      {
        name: 'SMS Sending',
        description: 'SMS sending operations with MSG91 integration',
      },
      {
        name: 'SMS Analytics',
        description: 'SMS delivery analytics and statistics',
      },
      {
        name: 'Security',
        description: 'Security monitoring and analytics',
      },
      {
        name: 'System',
        description: 'System health and monitoring endpoints',
      },
      {
        name: 'Organizations',
        description: 'Enterprise organization management and multi-tenant operations',
      },
      {
        name: 'API Keys',
        description: 'Enterprise API key management with environment controls and usage analytics',
      },
      {
        name: 'Subscriptions',
        description:
          'Subscription and payment management with enterprise-grade API gating and usage tracking',
      },
      {
        name: 'Enterprise Payments',
        description:
          'Enterprise-grade centralized payment system supporting multiple providers (Razorpay, Stripe, PayPal)',
      },
      {
        name: 'Workflows',
        description: 'Automation workflows and process management',
      },
      {
        name: 'Webhooks',
        description: 'Webhook management for external integrations',
      },
    ],
  },
  apis: [
    './src/shared/routes/*.ts',
    './src/shared/controllers/*.ts',
    './src/domains/*/routes/*.ts',
    './src/domains/*/controllers/*.ts',
  ],
};

export const swaggerSpec = swaggerJSDoc(options);
