#!/usr/bin/env bun

import swaggerJSDoc from 'swagger-jsdoc';
import fs from 'fs';
import path from 'path';

// Import the swagger configuration
import '../src/lib/swagger';

async function generateSwaggerJson() {
  console.log('🚀 Generating Complete Swagger JSON Documentation');
  console.log('=================================================');

  try {
    // Swagger configuration options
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

## Enterprise Features
- 🏢 **Multi-tenant Organizations** with role-based access control
- 🔑 **Environment-aware API Keys** (Dev/Staging/Production)
- 📊 **Usage Analytics & Monitoring** with detailed insights
- 🔒 **Advanced Security** with IP filtering and geo-blocking
- 🚨 **Real-time Alerts** for suspicious activities
- 🎯 **Custom Rate Limiting** per endpoint and user role
- 📈 **Performance Monitoring** with response time analytics

## Security & Compliance
- 🛡️ **HTTPS Everywhere** with TLS 1.3
- 🔐 **JWT with Refresh Tokens** and automatic rotation
- 🎭 **Role-Based Access Control (RBAC)** with fine-grained permissions
- 📝 **Comprehensive Audit Logging** for compliance
- 🔍 **API Request Monitoring** and anomaly detection
- 🚫 **Automatic Threat Blocking** with honeypot detection
- 📊 **Security Dashboard** with real-time metrics

## Base URL
- **Production**: \`https://api.skira.app\`
- **Staging**: \`https://staging-api.skira.app\`
- **Development**: \`http://localhost:3000\`

## Authentication
All protected endpoints require a valid JWT token in the Authorization header:
\`\`\`
Authorization: Bearer <your-jwt-token>
\`\`\`

## Error Handling
All endpoints return consistent error responses:
\`\`\`json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information",
  "code": "ERROR_CODE"
}
\`\`\`

## Rate Limiting
- **Standard**: 100 requests per 15 minutes
- **Premium**: 1000 requests per 15 minutes
- **Enterprise**: Custom limits based on plan
          `,
          contact: {
            name: 'Skira Support',
            email: 'support@skira.app',
            url: 'https://skira.app/support'
          },
          license: {
            name: 'MIT',
            url: 'https://opensource.org/licenses/MIT'
          },
          termsOfService: 'https://skira.app/terms'
        },
        servers: [
          {
            url: 'http://localhost:3000',
            description: 'Development server'
          },
          {
            url: 'https://staging-api.skira.app',
            description: 'Staging server'
          },
          {
            url: 'https://api.skira.app',
            description: 'Production server'
          }
        ],
        components: {
          securitySchemes: {
            bearerAuth: {
              type: 'http',
              scheme: 'bearer',
              bearerFormat: 'JWT',
              description: 'JWT token obtained from authentication endpoints'
            },
            apiKeyAuth: {
              type: 'apiKey',
              in: 'header',
              name: 'X-API-Key',
              description: 'API key for server-to-server authentication'
            }
          },
          schemas: {
            Error: {
              type: 'object',
              required: ['success', 'message'],
              properties: {
                success: {
                  type: 'boolean',
                  example: false
                },
                message: {
                  type: 'string',
                  example: 'An error occurred'
                },
                error: {
                  type: 'string',
                  example: 'Detailed error information'
                },
                code: {
                  type: 'string',
                  example: 'ERROR_CODE'
                }
              }
            },
            SuccessResponse: {
              type: 'object',
              required: ['success', 'message'],
              properties: {
                success: {
                  type: 'boolean',
                  example: true
                },
                message: {
                  type: 'string',
                  example: 'Operation completed successfully'
                },
                data: {
                  type: 'object',
                  description: 'Response data (varies by endpoint)'
                }
              }
            },
            User: {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                  example: 'user_12345'
                },
                email: {
                  type: 'string',
                  format: 'email',
                  example: 'user@example.com'
                },
                mobile: {
                  type: 'string',
                  example: '+918652322085'
                },
                fullName: {
                  type: 'string',
                  example: 'John Doe'
                },
                authMethod: {
                  type: 'string',
                  enum: ['PASSWORD', 'OTP', 'OAUTH'],
                  example: 'PASSWORD'
                },
                isActive: {
                  type: 'boolean',
                  example: true
                },
                role: {
                  type: 'string',
                  enum: ['USER', 'ADMIN', 'SUPER_ADMIN'],
                  example: 'USER'
                },
                createdAt: {
                  type: 'string',
                  format: 'date-time',
                  example: '2024-01-01T00:00:00.000Z'
                }
              }
            },
            AuthTokens: {
              type: 'object',
              properties: {
                accessToken: {
                  type: 'string',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                },
                refreshToken: {
                  type: 'string',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                },
                expiresIn: {
                  type: 'number',
                  example: 900
                }
              }
            }
          }
        },
        tags: [
          {
            name: 'Authentication',
            description: 'User authentication and authorization endpoints'
          },
          {
            name: 'Users',
            description: 'User management operations'
          },
          {
            name: 'Organizations',
            description: 'Organization and team management'
          },
          {
            name: 'Notifications',
            description: 'Multi-channel notification system'
          },
          {
            name: 'API Keys',
            description: 'API key management and analytics'
          },
          {
            name: 'Payments',
            description: 'Payment processing and subscriptions'
          },
          {
            name: 'Security',
            description: 'Security monitoring and controls'
          },
          {
            name: 'Analytics',
            description: 'Usage analytics and reporting'
          },
          {
            name: 'Health',
            description: 'System health and monitoring'
          }
        ]
      },
      apis: [
        // Authentication routes
        './src/domains/auth/routes/*.routes.ts',
        './src/domains/auth/controllers/*.controller.ts',
        
        // User routes
        './src/domains/user/routes/*.routes.ts',
        './src/domains/user/controllers/*.controller.ts',
        
        // Organization routes
        './src/domains/organization/routes/*.routes.ts',
        './src/domains/organization/controllers/*.controller.ts',
        
        // Notification routes
        './src/domains/notification/routes/*.routes.ts',
        './src/domains/notification/controllers/*.controller.ts',
        
        // Payment routes
        './src/domains/payment/routes/*.routes.ts',
        './src/domains/payment/controllers/*.controller.ts',
        
        // Subscription routes
        './src/domains/subscription/routes/*.routes.ts',
        './src/domains/subscription/controllers/*.controller.ts',
        
        // Security routes
        './src/domains/security/routes/*.routes.ts',
        './src/domains/security/controllers/*.controller.ts',
        
        // Analytics routes
        './src/domains/analytics/routes/*.routes.ts',
        './src/domains/analytics/controllers/*.controller.ts',
        
        // Workflow routes
        './src/domains/workflow/routes/*.routes.ts',
        './src/domains/workflow/controllers/*.controller.ts',
        
        // Shared routes
        './src/shared/routes/*.routes.ts',
        './src/shared/controllers/*.controller.ts',
        
        // Type definitions
        './src/domains/*/types/*.ts',
        './src/shared/types/*.ts'
      ]
    };

    console.log('📋 Generating Swagger specification...');
    const swaggerSpec = swaggerJSDoc(options);

    // Create output directory if it doesn't exist
    const outputDir = path.join(process.cwd(), 'docs', 'swagger');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Write the complete Swagger JSON file
    const outputPath = path.join(outputDir, 'api-documentation.json');
    fs.writeFileSync(outputPath, JSON.stringify(swaggerSpec, null, 2));

    console.log('✅ Swagger JSON generated successfully!');
    console.log(`📁 File location: ${outputPath}`);
    console.log('');

    // Display summary statistics
    const paths = Object.keys(swaggerSpec.paths || {});
    const components = Object.keys(swaggerSpec.components?.schemas || {});
    const tags = swaggerSpec.tags?.length || 0;

    console.log('📊 Documentation Summary:');
    console.log(`   API Endpoints: ${paths.length}`);
    console.log(`   Schema Components: ${components.length}`);
    console.log(`   Tags/Categories: ${tags}`);
    console.log('');

    // List all endpoints
    console.log('🚀 Available API Endpoints:');
    paths.forEach((path, index) => {
      const methods = Object.keys(swaggerSpec.paths[path]);
      console.log(`   ${index + 1}. ${path}`);
      console.log(`      Methods: ${methods.join(', ').toUpperCase()}`);
    });
    console.log('');

    // Generate a simplified JSON for frontend developers
    const simplifiedSpec = {
      openapi: swaggerSpec.openapi,
      info: {
        title: swaggerSpec.info.title,
        version: swaggerSpec.info.version,
        description: 'Simplified API documentation for frontend developers'
      },
      servers: swaggerSpec.servers,
      paths: swaggerSpec.paths,
      components: {
        securitySchemes: swaggerSpec.components?.securitySchemes,
        schemas: swaggerSpec.components?.schemas
      }
    };

    const simplifiedPath = path.join(outputDir, 'api-documentation-simplified.json');
    fs.writeFileSync(simplifiedPath, JSON.stringify(simplifiedSpec, null, 2));

    console.log('📱 Simplified version for frontend developers:');
    console.log(`📁 File location: ${simplifiedPath}`);
    console.log('');

    console.log('🌐 To view the documentation:');
    console.log('   1. Start the server: npm run start');
    console.log('   2. Visit: http://localhost:3000/api-docs');
    console.log('   3. Or import the JSON files into Postman/Insomnia');
    console.log('');

    console.log('📋 Files generated:');
    console.log(`   ✅ Complete: ${outputPath}`);
    console.log(`   ✅ Simplified: ${simplifiedPath}`);

  } catch (error) {
    console.error('❌ Error generating Swagger documentation:', error);
    process.exit(1);
  }
}

// Run the generator
generateSwaggerJson();

