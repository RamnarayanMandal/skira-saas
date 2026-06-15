import { Router } from 'express';

// Import from domain-specific routes
import { authRouter } from '../../domains/auth/routes/auth.routes';
import enhancedAuthRouter from '../../domains/auth/routes/enhanced-auth.routes';
import onboardingRouter from '../../domains/auth/routes/onboarding.routes';

import { userRouter } from '../../domains/user/routes/user.routes';
import { apiKeyRoutes } from '../../domains/user/routes/api-key.routes';

import organizationRouter from '../../domains/organization/routes/organization.routes';
import organizationInvitationRouter from '../../domains/organization/routes/organization-invitation.routes';

import notificationRouter from '../../domains/notification/routes/notification.routes';
import emailTemplateRouter from '../../domains/notification/routes/email-template.routes';
import smsTemplateRouter from '../../domains/notification/routes/sms-template.routes';
import smsRouter from '../../domains/notification/routes/sms.routes';
import eventNotificationRouter from '../../domains/notification/routes/event-notification.routes';

import { analyticsRouter } from '../../domains/analytics/routes/analytics.routes';
import advancedAnalyticsRouter from '../../domains/analytics/routes/advanced-analytics.routes';

import { securityRouter } from '../../domains/security/routes/security.routes';
import securityDashboardRouter from '../../domains/security/routes/security-dashboard.routes';
import auditLogsRouter from '../../domains/security/routes/audit-logs.routes';
import gdprRouter from '../../domains/security/routes/gdpr.routes';
import ipManagementRouter from '../../domains/security/routes/ip-management.routes';
import indianSecurityRoutes from '../../domains/security/routes/indian-security.routes';

import { subscriptionRouter } from '../../domains/subscription/routes/subscription.routes';
import dataRetentionRouter from '../../domains/subscription/routes/data-retention.routes';

import { workflowRouter } from '../../domains/workflow/routes/workflow.routes';
import { webhookRouter } from '../../domains/workflow/routes/webhook.routes';

import enterprisePaymentRouter from '../../domains/payment/routes/enterprise-payment.routes';
import indianPaymentRoutes from '../../domains/payment/routes/indian-payment.routes';
import paymentRouter from '../../domains/payment/routes/payment.routes';

// Import health routes
import healthRouter from './health.routes';

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Onboarding
 *     description: Enterprise developer onboarding and setup
 *   - name: Organizations
 *     description: Multi-tenant organization management
 *   - name: API Keys
 *     description: API key management and authentication
 *   - name: Enhanced Auth
 *     description: Advanced authentication features (sessions, devices, security)
 *   - name: Authentication
 *     description: User authentication and JWT token management
 *   - name: Users
 *     description: User profile and account management
 *   - name: Notifications
 *     description: Multi-channel notification system
 *   - name: Templates
 *     description: Notification template management
 *   - name: SMS Templates
 *     description: SMS template management and messaging
 *   - name: Security
 *     description: Security monitoring and analytics
 *   - name: Webhooks
 *     description: Webhook management for external integrations
 *   - name: Analytics
 *     description: Usage analytics and real-time metrics
 *   - name: Workflows
 *     description: Automation workflows and process management
 *   - name: Subscriptions
 *     description: Subscription and payment management with Razorpay integration
 *   - name: Enterprise Payments
 *     description: Enterprise-grade centralized payment system supporting multiple providers
 *   - name: System
 *     description: System health and monitoring endpoints
 */

// Health endpoints
router.use('/health', healthRouter);

// Mount onboarding routes (enterprise setup)
router.use('/onboarding', onboardingRouter);

// Mount organization routes (should be first for proper routing)
router.use('/organizations', organizationRouter);
router.use('/organization-invitations', organizationInvitationRouter);

// Mount API key routes
router.use('/api-keys', apiKeyRoutes);

// Mount the authentication routes
router.use('/auth', authRouter);

// Mount enhanced authentication routes
router.use('/auth', enhancedAuthRouter);

// Mount the user routes
router.use('/users', userRouter);

// Mount the notification routes
router.use('/notifications', notificationRouter);
router.use('/email-templates', emailTemplateRouter);
router.use('/sms-templates', smsTemplateRouter);
router.use('/sms', smsRouter);
router.use('/event-notifications', eventNotificationRouter);

// Mount the security routes
router.use('/security', securityRouter);
router.use('/security-dashboard', securityDashboardRouter);
router.use('/audit-logs', auditLogsRouter);
router.use('/gdpr', gdprRouter);
router.use('/ip-management', ipManagementRouter);
router.use('/indian-security', indianSecurityRoutes);

// Mount the webhook routes
router.use('/webhooks', webhookRouter);

// Mount the analytics routes
router.use('/analytics', analyticsRouter);
router.use('/advanced-analytics', advancedAnalyticsRouter);

// Mount the workflow routes
router.use('/workflows', workflowRouter);

// Mount the subscription routes
router.use('/subscriptions', subscriptionRouter);
router.use('/data-retention', dataRetentionRouter);

// Mount the payment routes
router.use('/payments', paymentRouter);
router.use('/enterprise/payments', enterprisePaymentRouter);
router.use('/indian-payments', indianPaymentRoutes);

/**
 * @swagger
 * /:
 *   get:
 *     tags: [System]
 *     summary: API root endpoint
 *     description: |
 *       Returns API information and available endpoints.
 *
 *       **Use Case**: API discovery and health verification
 *     responses:
 *       200:
 *         description: API information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 name:
 *                   type: string
 *                   example: "Skira Enterprise Backend API"
 *                 version:
 *                   type: string
 *                   example: "2.0.0"
 *                 description:
 *                   type: string
 *                   example: "Enterprise-grade authentication and notification API"
 *                 documentation:
 *                   type: string
 *                   example: "/api-docs"
 *                 architecture:
 *                   type: string
 *                   example: "Domain-Driven Design with Clean Architecture"
 *                 endpoints:
 *                   type: object
 *                   properties:
 *                     health:
 *                       type: string
 *                       example: "/api/v1/health"
 *                     authentication:
 *                       type: string
 *                       example: "/api/v1/auth"
 *                     users:
 *                       type: string
 *                       example: "/api/v1/users"
 *                     organizations:
 *                       type: string
 *                       example: "/api/v1/organizations"
 *                     apiKeys:
 *                       type: string
 *                       example: "/api/v1/api-keys"
 *                     notifications:
 *                       type: string
 *                       example: "/api/v1/notifications"
 *                     smsTemplates:
 *                       type: string
 *                       example: "/api/v1/sms-templates"
 *                     security:
 *                       type: string
 *                       example: "/api/v1/security"
 *                     webhooks:
 *                       type: string
 *                       example: "/api/v1/webhooks"
 *                     analytics:
 *                       type: string
 *                       example: "/api/v1/analytics"
 *                     workflows:
 *                       type: string
 *                       example: "/api/v1/workflows"
 *                     onboarding:
 *                       type: string
 *                       example: "/api/v1/onboarding"
 *                 features:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: [
 *                     "Domain-Driven Design Architecture",
 *                     "JWT Authentication with Token Blacklisting",
 *                     "OTP-based Verification with Cryptographic Security",
 *                     "Multi-tenant Organization Management",
 *                     "API Key Management & Rate Limiting",
 *                     "Multi-channel Notifications (SMS, Email, Push, In-App)",
 *                     "Template Management System",
 *                     "Webhook Management & Integration",
 *                     "Real-time Analytics & Usage Metrics",
 *                     "Workflow Automation Engine",
 *                     "Real-time Security Monitoring",
 *                     "Rate Limiting & DDoS Protection",
 *                     "IP Blocking & Threat Detection",
 *                     "Comprehensive Security Analytics"
 *                   ]
 *                 security:
 *                   type: object
 *                   properties:
 *                     encryption:
 *                       type: string
 *                       example: "AES-256 + Cryptographic tokens"
 *                     rateLimiting:
 *                       type: string
 *                       example: "Multi-layer with IP fingerprinting"
 *                     monitoring:
 *                       type: string
 *                       example: "Real-time threat detection"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *     security: []
 */
router.get('/', (_req, res) => {
  res.json({
    name: 'Skira Enterprise Backend API',
    version: '2.0.0',
    description:
      'Enterprise-grade authentication and notification API with advanced security features',
    architecture: 'Domain-Driven Design with Clean Architecture',
    documentation: '/api-docs',
    endpoints: {
      health: '/api/v1/health',
      authentication: '/api/v1/auth',
      users: '/api/v1/users',
      organizations: '/api/v1/organizations',
      apiKeys: '/api/v1/api-keys',
      notifications: '/api/v1/notifications',
      smsTemplates: '/api/v1/sms-templates',
      security: '/api/v1/security',
      webhooks: '/api/v1/webhooks',
      analytics: '/api/v1/analytics',
      workflows: '/api/v1/workflows',
      onboarding: '/api/v1/onboarding',
      payments: '/api/v1/payments',
    },
    features: [
      'Domain-Driven Design Architecture',
      'JWT Authentication with Token Blacklisting',
      'OTP-based Verification with Cryptographic Security',
      'Multi-tenant Organization Management',
      'API Key Management & Rate Limiting',
      'Multi-channel Notifications (SMS, Email, Push, In-App)',
      'Template Management System',
      'Webhook Management & Integration',
      'Real-time Analytics & Usage Metrics',
      'Workflow Automation Engine',
      'Real-time Security Monitoring',
      'Rate Limiting & DDoS Protection',
      'IP Blocking & Threat Detection',
      'Comprehensive Security Analytics',
    ],
    security: {
      encryption: 'AES-256 + Cryptographic tokens',
      rateLimiting: 'Multi-layer with IP fingerprinting',
      monitoring: 'Real-time threat detection',
      compliance: 'Enterprise security standards',
    },
    timestamp: new Date().toISOString(),
  });
});

export const apiRouter = router;
