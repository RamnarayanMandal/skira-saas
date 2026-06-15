/**
 * Enterprise Onboarding Controller
 *
 * Handles the complete onboarding experience for new developers including:
 * - User registration and profile creation
 * - Organization setup
 * - Initial API key generation
 * - Authentication method configuration
 * - Enterprise features activation
 */

import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth';
import { authService } from '../services/auth.service';
import { userService } from '../../user/services/user.service';
import { OrganizationService } from '../../organization/services/organization.service';
import { ApiKeyService } from '../../user/services/api-key.service';
import { logger } from '../../../lib/logger';
import { successResponse, errorResponse } from '../../../shared/utils/response';
import { AppError } from '../../../shared/utils/errors';
import { prisma } from '../../../lib/prisma';

type OrganizationSize = 'INDIVIDUAL' | 'STARTUP' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'ENTERPRISE';

export class OnboardingController {
  private readonly organizationService: OrganizationService;
  private readonly apiKeyService: ApiKeyService;

  constructor() {
    this.organizationService = new OrganizationService(prisma);
    this.apiKeyService = new ApiKeyService();
  }

  /**
   * Complete user registration with organization setup
   * POST /api/v1/onboarding/register
   */
  async completeRegistration(req: Request, res: Response): Promise<void> {
    try {
      const {
        mobileNumber,
        otp,
        fullName,
        email,
        organizationName,
        organizationSlug,
        industry,
        teamSize,
        website,
        useCase,
      } = req.body;

      logger.info('Starting complete registration', {
        mobile: mobileNumber,
        metadata: {
          organizationName,
          industry,
          useCase,
        },
      });

      // Step 1: Verify OTP and authenticate user
      const authResult = await authService.verifyOtp(mobileNumber, otp, req);

      if (!authResult.success || !authResult.tokens || !authResult.user) {
        res.status(400).json(errorResponse(authResult.message));
        return;
      }

      const userId = authResult.user.id;

      // Step 2: Complete user profile
      if (fullName || email) {
        await userService.updateUserProfile(userId, {
          fullName: fullName?.trim(),
          email: email?.trim(),
        });
      }

      // Step 3: Create organization
      const organizationData = {
        name: organizationName,
        slug: organizationSlug,
        description: `${organizationName} - ${useCase || 'API Development'}`,
        industry: industry || 'TECHNOLOGY',
        size: this.mapTeamSizeToOrgSize(teamSize),
        website,
        contactEmail: email,
        billingEmail: email,
      };

      const organization = await this.organizationService.createOrganization(
        organizationData,
        userId,
      );

      // Step 4: Generate initial API keys for different environments
      const apiKeys = await this.createInitialApiKeys(organization.id, userId);

      // Step 5: Generate onboarding guide and resources
      const onboardingResources = this.generateOnboardingResources(organization, apiKeys);

      logger.info('Registration completed successfully', {
        userId,
        metadata: {
          organizationId: organization.id,
          apiKeysCreated: apiKeys.length,
        },
      });

      res.status(201).json(
        successResponse('Registration completed successfully', {
          user: {
            ...authResult.user,
            fullName,
            email,
          },
          tokens: authResult.tokens,
          organization,
          apiKeys,
          onboarding: onboardingResources,
        }),
      );
    } catch (error) {
      logger.error('Registration failed', {
        error: (error as Error).message,
        stack: (error as Error).stack,
      });

      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else {
        res.status(500).json(errorResponse('Registration failed'));
      }
    }
  }

  /**
   * Get onboarding status and next steps
   * GET /api/v1/onboarding/status
   */
  async getOnboardingStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(errorResponse('Unauthorized'));
        return;
      }

      const userId = req.user.userId;

      // Check user profile completion
      const userProfile = await userService.getUserProfile(userId);
      const profileComplete = !!(userProfile?.fullName && userProfile?.email);

      // Check organization setup
      const organizations = await this.organizationService.listOrganizations(userId);
      const hasOrganization = organizations.organizations.length > 0;

      // Check API keys setup - simplified for now
      const hasApiKeys = false;
      const apiKeyStats = { total: 0, active: 0, environments: {} };

      if (hasOrganization) {
        // API key checking will be implemented when getOrganizationApiKeyStats is available
      }

      // Generate next steps
      const nextSteps = this.generateNextSteps({
        profileComplete,
        hasOrganization,
        hasApiKeys,
        organizations: organizations.organizations,
      });

      // Calculate completion percentage
      const completionSteps = [profileComplete, hasOrganization, hasApiKeys];
      const completionPercentage = Math.round(
        (completionSteps.filter(Boolean).length / completionSteps.length) * 100,
      );

      res.status(200).json(
        successResponse('Onboarding status retrieved', {
          user: userProfile,
          completion: {
            percentage: completionPercentage,
            profileComplete,
            hasOrganization,
            hasApiKeys,
          },
          organizations: organizations.organizations,
          apiKeyStats,
          nextSteps,
          quickStart: this.getQuickStartGuide(),
        }),
      );
    } catch (error) {
      logger.error('Failed to get onboarding status', {
        error: (error as Error).message,
        userId: req.user?.userId,
      });
      res.status(500).json(errorResponse('Failed to get onboarding status'));
    }
  }

  /**
   * Setup OAuth/social authentication
   * POST /api/v1/onboarding/setup-oauth
   */
  async setupOAuth(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(errorResponse('Unauthorized'));
        return;
      }

      const { provider, redirectUrl, scopes } = req.body;

      // Validate OAuth provider
      const supportedProviders = ['google', 'github', 'microsoft', 'apple'];
      if (!supportedProviders.includes(provider)) {
        res.status(400).json(errorResponse('Unsupported OAuth provider'));
        return;
      }

      // Generate OAuth configuration
      const oauthConfig = this.generateOAuthConfig(provider, redirectUrl, scopes);

      // Store OAuth preferences (in production, this would be saved to database)
      logger.info('OAuth setup initiated', {
        userId: req.user.userId,
        metadata: { provider, scopes: scopes || [] },
      });

      res.status(200).json(
        successResponse('OAuth setup completed', {
          provider,
          config: oauthConfig,
          integrationGuide: this.getOAuthIntegrationGuide(provider),
          testEndpoints: this.getOAuthTestEndpoints(provider),
        }),
      );
    } catch (error) {
      logger.error('OAuth setup failed', {
        error: (error as Error).message,
        userId: req.user?.userId,
      });
      res.status(500).json(errorResponse('OAuth setup failed'));
    }
  }

  /**
   * Generate API documentation and integration guide
   * GET /api/v1/onboarding/integration-guide
   */
  async getIntegrationGuide(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(errorResponse('Unauthorized'));
        return;
      }

      const { language, framework } = req.query;

      const integrationGuide = {
        authentication: this.getAuthenticationGuide(language as string),
        apiReference: this.getApiReference(),
        sdks: this.getAvailableSDKs(),
        codeExamples: this.getCodeExamples(language as string, framework as string),
        bestPractices: this.getSecurityBestPractices(),
        troubleshooting: this.getTroubleshootingGuide(),
      };

      res.status(200).json(successResponse('Integration guide generated', integrationGuide));
    } catch (error) {
      logger.error('Failed to generate integration guide', {
        error: (error as Error).message,
        userId: req.user?.userId,
      });
      res.status(500).json(errorResponse('Failed to generate integration guide'));
    }
  }

  /**
   * Create sample project with API integration
   * POST /api/v1/onboarding/create-sample-project
   */
  async createSampleProject(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(errorResponse('Unauthorized'));
        return;
      }

      const { organizationId, projectType, technology } = req.body;

      // Verify organization access
      const organization = await this.organizationService.getOrganizationById(
        organizationId,
        req.user.userId,
      );
      if (!organization) {
        res.status(404).json(errorResponse('Organization not found'));
        return;
      }

      // Create sample project
      const sampleProject = await this.organizationService.createProject(
        organizationId,
        req.user.userId,
        {
          name: `Sample ${projectType} Project`,
          description: `Sample project demonstrating ${projectType} integration with our API`,
          environment: 'DEVELOPMENT',
          settings: {
            projectType,
            technology,
            sampleData: true,
          },
        },
      );

      // Generate sample code and resources
      const sampleResources = this.generateSampleProjectResources(projectType, technology);

      res.status(201).json(
        successResponse('Sample project created', {
          project: sampleProject,
          resources: sampleResources,
          nextSteps: this.getSampleProjectNextSteps(projectType),
        }),
      );
    } catch (error) {
      logger.error('Failed to create sample project', {
        error: (error as Error).message,
        userId: req.user?.userId,
      });
      res.status(500).json(errorResponse('Failed to create sample project'));
    }
  }

  // ===============================================
  // PRIVATE HELPER METHODS
  // ===============================================

  private async createInitialApiKeys(organizationId: string, userId: string): Promise<any[]> {
    const environments = ['DEVELOPMENT', 'STAGING', 'PRODUCTION'];
    const apiKeys = [];

    for (const environment of environments) {
      try {
        const apiKey = await this.apiKeyService.createApiKey(
          {
            organizationId,
            name: `${environment} Key`,
            environment: environment as any,
            description: `Default ${environment.toLowerCase()} API key`,
            permissions: environment === 'PRODUCTION' ? ['read'] : ['read', 'write'],
            rateLimit: environment === 'PRODUCTION' ? 1000 : 10000,
            ipWhitelist: [],
            expiresAt: undefined, // No expiration for initial keys
          },
          userId,
        );

        apiKeys.push(apiKey);
      } catch (error) {
        logger.warn(`Failed to create ${environment} API key`, {
          error: (error as Error).message,
          metadata: { organizationId, environment },
        });
      }
    }

    return apiKeys;
  }

  private mapTeamSizeToOrgSize(teamSize: string): OrganizationSize {
    const sizeMap: Record<string, OrganizationSize> = {
      '1': 'STARTUP',
      '2-10': 'STARTUP',
      '11-50': 'SMALL',
      '51-200': 'MEDIUM',
      '201-1000': 'LARGE',
      '1000+': 'ENTERPRISE',
    };

    return sizeMap[teamSize] || 'STARTUP';
  }

  private generateOnboardingResources(organization: any, apiKeys: any[]): any {
    return {
      welcomeMessage: `Welcome to ${organization.name}! Your organization is ready for API development.`,
      quickStart: {
        steps: [
          'Test your API keys using our interactive API explorer',
          'Review the authentication documentation',
          'Make your first API call',
          'Explore advanced features like webhooks and rate limiting',
        ],
        estimatedTime: '15 minutes',
      },
      resources: {
        documentation: '/docs/getting-started',
        apiExplorer: '/api-explorer',
        examples: '/examples',
        support: '/support',
      },
      apiKeys: apiKeys.map(key => ({
        id: key.id,
        name: key.name,
        environment: key.environment,
        keyPrefix: key.keyPrefix,
        permissions: key.permissions,
        rateLimit: key.rateLimit,
      })),
    };
  }

  private generateNextSteps(status: any): string[] {
    const steps = [];

    if (!status.profileComplete) {
      steps.push('Complete your profile with full name and email');
    }

    if (!status.hasOrganization) {
      steps.push('Create your first organization');
    }

    if (!status.hasApiKeys) {
      steps.push('Generate your first API key');
    }

    if (status.hasApiKeys) {
      steps.push('Make your first API call');
      steps.push('Set up webhooks for real-time updates');
      steps.push('Configure rate limits and permissions');
    }

    return steps;
  }

  private getQuickStartGuide(): any {
    return {
      title: 'Quick Start Guide',
      estimatedTime: '10 minutes',
      steps: [
        {
          title: 'Authenticate',
          description: 'Use your API key in the Authorization header',
          example: 'Authorization: Bearer your_api_key_here',
        },
        {
          title: 'Make your first call',
          description: 'Test the API with a simple GET request',
          example: 'GET /api/v1/health',
        },
        {
          title: 'Explore endpoints',
          description: 'Browse available endpoints in our interactive documentation',
          link: '/api-docs',
        },
      ],
    };
  }

  private generateOAuthConfig(provider: string, redirectUrl: string, scopes?: string[]): any {
    const configs = {
      google: {
        authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        scopes: scopes || ['openid', 'email', 'profile'],
        responseType: 'code',
        redirectUrl,
      },
      github: {
        authUrl: 'https://github.com/login/oauth/authorize',
        tokenUrl: 'https://github.com/login/oauth/access_token',
        scopes: scopes || ['user:email'],
        responseType: 'code',
        redirectUrl,
      },
      microsoft: {
        authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
        tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
        scopes: scopes || ['openid', 'email', 'profile'],
        responseType: 'code',
        redirectUrl,
      },
    };

    return configs[provider as keyof typeof configs] || null;
  }

  private getOAuthIntegrationGuide(provider: string): any {
    return {
      title: `${provider.charAt(0).toUpperCase() + provider.slice(1)} OAuth Integration`,
      steps: [
        'Register your application with the OAuth provider',
        'Configure redirect URLs',
        'Implement the authorization flow',
        'Handle the callback and exchange code for tokens',
        'Use tokens to access user information',
      ],
      documentation: `/docs/oauth/${provider}`,
      examples: `/examples/oauth/${provider}`,
    };
  }

  private getOAuthTestEndpoints(provider: string): any {
    return {
      authorize: `/api/v1/auth/oauth/${provider}/authorize`,
      callback: `/api/v1/auth/oauth/${provider}/callback`,
      userInfo: `/api/v1/auth/oauth/${provider}/user`,
    };
  }

  private getAuthenticationGuide(language?: string): any {
    const guides = {
      javascript: {
        title: 'JavaScript/Node.js Authentication',
        examples: [
          {
            title: 'Using fetch API',
            code: `
const response = await fetch('/api/v1/endpoint', {
  headers: {
    'Authorization': 'Bearer your_api_key',
    'Content-Type': 'application/json'
  }
});`,
          },
          {
            title: 'Using axios',
            code: `
const axios = require('axios');

const response = await axios.get('/api/v1/endpoint', {
  headers: {
    'Authorization': 'Bearer your_api_key'
  }
});`,
          },
        ],
      },
      python: {
        title: 'Python Authentication',
        examples: [
          {
            title: 'Using requests',
            code: `
import requests

headers = {
    'Authorization': 'Bearer your_api_key',
    'Content-Type': 'application/json'
}

response = requests.get('/api/v1/endpoint', headers=headers)`,
          },
        ],
      },
      curl: {
        title: 'cURL Authentication',
        examples: [
          {
            title: 'Basic API call',
            code: `curl -H "Authorization: Bearer your_api_key" \\
     -H "Content-Type: application/json" \\
     /api/v1/endpoint`,
          },
        ],
      },
    };

    return guides[language as keyof typeof guides] || guides.curl;
  }

  private getApiReference(): any {
    return {
      baseUrl: '/api/v1',
      authentication: 'Bearer token',
      endpoints: [
        {
          category: 'Authentication',
          endpoints: [
            'POST /auth/otp/generate - Generate OTP',
            'POST /auth/otp/verify - Verify OTP',
            'POST /auth/refresh - Refresh token',
          ],
        },
        {
          category: 'Users',
          endpoints: ['GET /users/me - Get current user', 'PUT /users/me - Update profile'],
        },
        {
          category: 'Organizations',
          endpoints: [
            'GET /organizations - List organizations',
            'POST /organizations - Create organization',
            'GET /organizations/:id - Get organization',
          ],
        },
        {
          category: 'API Keys',
          endpoints: [
            'GET /api-keys - List API keys',
            'POST /api-keys - Create API key',
            'PUT /api-keys/:id - Update API key',
          ],
        },
      ],
    };
  }

  private getAvailableSDKs(): any {
    return {
      javascript: {
        name: 'JavaScript/Node.js SDK',
        package: '@your-company/api-sdk',
        installation: 'npm install @your-company/api-sdk',
        documentation: '/docs/sdks/javascript',
      },
      python: {
        name: 'Python SDK',
        package: 'your-company-api',
        installation: 'pip install your-company-api',
        documentation: '/docs/sdks/python',
      },
      go: {
        name: 'Go SDK',
        package: 'github.com/your-company/go-sdk',
        installation: 'go get github.com/your-company/go-sdk',
        documentation: '/docs/sdks/go',
      },
    };
  }

  private getCodeExamples(language?: string, framework?: string): any {
    return {
      authentication: this.getAuthenticationGuide(language),
      basicUsage: {
        title: 'Basic API Usage',
        description: 'Common patterns for using the API',
        examples: this.generateFrameworkExamples(framework),
      },
    };
  }

  private generateFrameworkExamples(framework?: string): any[] {
    const examples = {
      express: [
        {
          title: 'Express.js Middleware',
          code: `
const { ApiClient } = require('@your-company/api-sdk');

const apiClient = new ApiClient({
  apiKey: process.env['API_KEY']
});

app.use('/api', async (req, res, next) => {
  try {
    req.apiClient = apiClient;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
});`,
        },
      ],
      nextjs: [
        {
          title: 'Next.js API Route',
          code: `
import { ApiClient } from '@your-company/api-sdk';

const apiClient = new ApiClient({
  apiKey: process.env['API_KEY']
});

export default async function handler(req, res) {
  try {
    const data = await apiClient.getData();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: 'API call failed' });
  }
}`,
        },
      ],
    };

    return examples[framework as keyof typeof examples] || [];
  }

  private getSecurityBestPractices(): any {
    return {
      title: 'Security Best Practices',
      practices: [
        {
          title: 'API Key Security',
          description: 'Never expose API keys in client-side code',
          details: [
            'Store API keys in environment variables',
            'Use different keys for different environments',
            'Rotate keys regularly',
            'Restrict key permissions to minimum required',
          ],
        },
        {
          title: 'Request Security',
          description: 'Implement proper request validation',
          details: [
            'Validate all input parameters',
            'Use HTTPS for all API calls',
            'Implement rate limiting',
            'Monitor for suspicious activity',
          ],
        },
      ],
    };
  }

  private getTroubleshootingGuide(): any {
    return {
      title: 'Common Issues and Solutions',
      issues: [
        {
          error: '401 Unauthorized',
          causes: ['Invalid API key', 'Expired token', 'Missing Authorization header'],
          solutions: ['Check API key format', 'Regenerate API key', 'Verify header format'],
        },
        {
          error: '429 Rate Limited',
          causes: ['Exceeded rate limit', 'Too many concurrent requests'],
          solutions: ['Implement exponential backoff', 'Reduce request frequency', 'Upgrade plan'],
        },
        {
          error: '400 Bad Request',
          causes: ['Invalid request format', 'Missing required parameters'],
          solutions: ['Check API documentation', 'Validate request body', 'Review parameter types'],
        },
      ],
    };
  }

  private generateSampleProjectResources(projectType: string, technology: string): any {
    return {
      title: `${projectType} Sample Project`,
      technology,
      files: [
        {
          name: 'README.md',
          description: 'Project setup and usage instructions',
        },
        {
          name: 'config.js',
          description: 'API configuration and settings',
        },
        {
          name: 'example.js',
          description: 'Sample API integration code',
        },
      ],
      documentation: `/docs/samples/${projectType.toLowerCase()}`,
      repository: `https://github.com/your-company/sample-${projectType.toLowerCase()}`,
    };
  }

  private getSampleProjectNextSteps(projectType: string): string[] {
    const commonSteps = [
      'Download the sample project',
      'Configure your API key',
      'Run the example application',
      'Explore the code and customize',
    ];

    const typeSpecificSteps: Record<string, string[]> = {
      'Web App': [...commonSteps, 'Deploy to your hosting platform'],
      'Mobile App': [...commonSteps, 'Test on device or simulator'],
      'Backend Service': [...commonSteps, 'Set up database connection', 'Configure webhooks'],
    };

    return typeSpecificSteps[projectType] || commonSteps;
  }
}
