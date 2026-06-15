import { Router } from 'express';
import { enterprisePaymentController } from '../controllers/enterprise-payment.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';
import { validateBody, validateQuery } from '../../../shared/middlewares/validation';
import { z } from 'zod';

const router = Router();

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Validation schemas
const setupPaymentProviderSchema = z.object({
  provider: z.enum(['razorpay', 'stripe', 'paypal']),
  organizationId: z.string().min(1),
  config: z.object({
    keyId: z.string().min(1),
    keySecret: z.string().min(1),
    webhookSecret: z.string().optional(),
  }),
});

const createSubscriptionSchema = z.object({
  planId: z.string().min(1),
  organizationId: z.string().min(1),
  userId: z.string().min(1),
  customerData: z
    .object({
      name: z.string().min(1),
      email: z.string().email(),
      phone: z.string().optional(),
      address: z
        .object({
          line1: z.string().optional(),
          line2: z.string().optional(),
          city: z.string().optional(),
          state: z.string().optional(),
          postal_code: z.string().optional(),
          country: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
});

const updateSubscriptionSchema = z.object({
  planId: z.string().optional(),
  metadata: z.record(z.string()).optional(),
  notes: z.record(z.string()).optional(),
});

const cancelSubscriptionSchema = z.object({
  cancelAtPeriodEnd: z.boolean().default(true),
  reason: z.string().optional(),
});

const analyticsQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  provider: z.enum(['razorpay', 'stripe', 'paypal']).optional(),
});

/**
 * Enterprise Payment Routes
 * Base path: /api/enterprise/payments
 */

// Get organization payment configuration
router.get(
  '/config',
  enterprisePaymentController.getPaymentConfig.bind(enterprisePaymentController),
);

// Setup payment provider for organization
router.post(
  '/setup',
  validateBody(setupPaymentProviderSchema),
  enterprisePaymentController.setupPaymentProvider.bind(enterprisePaymentController),
);

// Create enterprise subscription
router.post(
  '/subscriptions',
  validateBody(createSubscriptionSchema),
  enterprisePaymentController.createEnterpriseSubscription.bind(enterprisePaymentController),
);

// Update subscription
router.put(
  '/subscriptions/:id',
  validateBody(updateSubscriptionSchema),
  enterprisePaymentController.updateEnterpriseSubscription.bind(enterprisePaymentController),
);

// Cancel subscription
router.post(
  '/subscriptions/:id/cancel',
  validateBody(cancelSubscriptionSchema),
  enterprisePaymentController.cancelEnterpriseSubscription.bind(enterprisePaymentController),
);

// Migrate existing subscription to centralized system
router.post(
  '/migrate/:subscriptionId',
  enterprisePaymentController.migrateSubscription.bind(enterprisePaymentController),
);

// Get payment analytics
router.get(
  '/analytics',
  validateQuery(analyticsQuerySchema),
  enterprisePaymentController.getPaymentAnalytics.bind(enterprisePaymentController),
);

// **PHASE 1 CRITICAL APIs - Payment Checkout Flow**

// Create checkout session for payment
router.post(
  '/checkout/create-session',
  validateBody(
    z.object({
      planId: z.string().min(1),
      billingCycle: z.enum(['monthly', 'yearly']).default('monthly'),
      couponCode: z.string().optional(),
      organizationId: z.string().min(1),
      userId: z.string().min(1),
      customerData: z
        .object({
          name: z.string().min(1),
          email: z.string().email(),
          phone: z.string().optional(),
        })
        .optional(),
      successUrl: z.string().url().optional(),
      cancelUrl: z.string().url().optional(),
    }),
  ),
  enterprisePaymentController.createCheckoutSession.bind(enterprisePaymentController),
);

// Verify payment after successful checkout
router.post(
  '/checkout/verify-payment',
  validateBody(
    z.object({
      sessionId: z.string().min(1),
      paymentId: z.string().min(1),
      signature: z.string().optional(),
      organizationId: z.string().min(1),
      userId: z.string().min(1),
    }),
  ),
  enterprisePaymentController.verifyPayment.bind(enterprisePaymentController),
);

// Handle payment success callback from frontend
router.post(
  '/success',
  validateBody(
    z.object({
      paymentId: z.string().min(1),
      signature: z.string().min(1),
      sessionId: z.string().min(1),
      organizationId: z.string().min(1),
      userId: z.string().min(1),
    }),
  ),
  enterprisePaymentController.handlePaymentSuccess.bind(enterprisePaymentController),
);

// Health check for payment providers
router.get(
  '/health',
  enterprisePaymentController.getPaymentHealth.bind(enterprisePaymentController),
);

// Get supported payment providers
router.get(
  '/providers',
  enterprisePaymentController.getSupportedProviders.bind(enterprisePaymentController),
);

// Debug endpoint to check payment sessions
router.get(
  '/debug/sessions',
  enterprisePaymentController.debugSessions.bind(enterprisePaymentController),
);

// Debug endpoint to create test session
router.post(
  '/debug/create-test-session',
  enterprisePaymentController.createTestSession.bind(enterprisePaymentController),
);

// Unified webhook endpoint for all providers
// Note: This should be public (no auth) for webhook processing
router.post(
  '/webhook/:provider',
  (_req, _res, next) => {
    // Skip authentication for webhook endpoints
    next();
  },
  enterprisePaymentController.processUnifiedWebhook.bind(enterprisePaymentController),
);

export default router;
