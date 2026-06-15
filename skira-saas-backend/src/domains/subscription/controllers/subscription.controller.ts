import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { razorpayService } from '../../payment/services/razorpay.service';
import { apiUsageTracker } from '../../user/services/api-usage-tracker.service';
import { systemLogger } from '@/lib/logger';

const prisma = new PrismaClient({
  log: ['error'], // Only log errors, disable query logging
});

/**
 * Subscription Controller
 * Handles subscription creation and management
 */
export class SubscriptionController {
  /**
   * Create a new subscription
   * POST /api/subscriptions/create
   */
  async createSubscription(req: Request, res: Response) {
    try {
      const { planId } = req.body;
      const userId = (req as any).user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      if (!planId) {
        return res.status(400).json({
          success: false,
          message: 'Plan ID is required',
        });
      }

      // Get user details
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      // Get plan details
      const plan = await prisma.plan.findUnique({
        where: { id: planId },
      });

      if (!plan) {
        return res.status(404).json({
          success: false,
          message: 'Plan not found',
        });
      }

      if (!plan.isActive) {
        return res.status(400).json({
          success: false,
          message: 'Plan is not active',
        });
      }

      // Check if user already has an active subscription
      const existingSubscription = await prisma.subscription.findFirst({
        where: {
          userId,
          status: {
            in: ['ACTIVE', 'TRIALING'],
          },
        },
      });

      if (existingSubscription) {
        return res.status(400).json({
          success: false,
          message: 'User already has an active subscription',
        });
      }

      // For free plans, create subscription directly
      if (Number(plan.price) === 0) {
        const newSubscription = await prisma.subscription.create({
          data: {
            userId,
            planId,
            status: 'TRIALING',
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
            trialEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
          include: {
            plan: true,
          },
        });

        return res.status(201).json({
          success: true,
          message: 'Free trial subscription created successfully',
          data: {
            subscription: newSubscription,
          },
        });
      }

      // For paid plans, check if we have a Razorpay plan mapping
      const razorpayProvider = await prisma.paymentProvider.findFirst({
        where: { name: 'razorpay' },
      });

      if (!razorpayProvider) {
        return res.status(400).json({
          success: false,
          message: 'Razorpay provider not configured',
        });
      }

      const planMapping = await prisma.planProviderMapping.findFirst({
        where: {
          planId,
          providerId: razorpayProvider.id,
        },
      });

      if (!planMapping) {
        return res.status(400).json({
          success: false,
          message: 'Plan is not configured for payments',
        });
      }

      // Create or get Razorpay customer
      let customerId: string;

      const existingCustomer = await prisma.subscription.findFirst({
        where: {
          userId,
          razorpayCustomerId: { not: null },
        },
      });

      if (existingCustomer?.razorpayCustomerId) {
        customerId = existingCustomer.razorpayCustomerId;
      } else {
        const customer = await razorpayService.createCustomer({
          name: user.fullName || 'User',
          ...(user.email && { email: user.email }),
          ...(user.mobile && { contact: user.mobile }),
          notes: {
            userId: userId,
            planId: planId,
          },
        });
        customerId = customer.id;
      }

      // Create Razorpay subscription
      const razorpaySubscription = await razorpayService.createSubscription({
        plan_id: planMapping.providerPlanId,
        customer_id: customerId,
        total_count: 12, // 12 months
        notes: {
          userId: userId,
          planId: planId,
        },
      });

      // Create subscription record in database
      const newSubscription = await prisma.subscription.create({
        data: {
          userId,
          planId,
          status: 'INACTIVE', // Will be updated by webhook
          currentPeriodEnd: new Date(), // Will be updated by webhook
          razorpaySubscriptionId: razorpaySubscription.id,
          razorpayCustomerId: customerId,
          metadata: {
            razorpayData: JSON.stringify(razorpaySubscription),
          },
        },
        include: {
          plan: true,
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Subscription created successfully',
        data: {
          subscription: newSubscription,
          razorpaySubscriptionId: razorpaySubscription.id,
          shortUrl: razorpaySubscription.short_url,
        },
      });
    } catch (error) {
      systemLogger.error('Error creating subscription:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env['NODE_ENV'] === 'development' ? error : undefined,
      });
    }
  }

  /**
   * Get user's subscription status
   * GET /api/subscriptions/current
   */
  async getSubscriptionStatus(req: Request, res: Response) {
    try {
      systemLogger.info('Debug log', { event: 'debug_log' });

      const userId = (req as any).user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      systemLogger.info('🔍 Getting subscription status for user:', {
        data: userId,
        event: 'debug_log',
      });

      // Get user's active subscription
      const subscription = await prisma.subscription.findFirst({
        where: {
          userId,
          status: {
            in: ['ACTIVE', 'TRIALING', 'HALTED'],
          },
        },
        include: {
          plan: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      systemLogger.info('📊 Found subscription:', {
        data: subscription ? 'Yes' : 'No',
        event: 'debug_log',
      });

      if (!subscription) {
        systemLogger.info('ℹ️ No active subscription found for user', { event: 'debug_log' });
        return res.status(200).json({
          success: true,
          message: 'No active subscription found',
          data: {
            hasActiveSubscription: false,
            plan: null,
            status: null,
            apiLimit: 0,
            currentUsage: 0,
            currentPeriodEnd: null,
            trialEnd: null,
            cancelAtPeriodEnd: false,
            usagePercentage: 0,
            subscriptionId: null,
            createdAt: null,
            updatedAt: null,
          },
        });
      }

      // Get current API usage
      let currentUsage = 0;
      try {
        currentUsage = await apiUsageTracker.getCurrentUsage(userId);
        systemLogger.info('📈 Current API usage:', { data: currentUsage, event: 'debug_log' });
      } catch (usageError) {
        systemLogger.warn('⚠️ Could not get API usage:', { event: 'debug_warn' });
        currentUsage = 0;
      }

      const usagePercentage =
        subscription.plan.apiLimit > 0
          ? Math.round((currentUsage / subscription.plan.apiLimit) * 100)
          : 0;

      systemLogger.info('📊 Subscription details:', {
        data: {
          planName: subscription.plan.name,
          status: subscription.status,
          usage: `${currentUsage}/${subscription.plan.apiLimit}`,
          percentage: `${usagePercentage}%`,
        },
        event: 'debug_log',
      });

      return res.status(200).json({
        success: true,
        message: 'Subscription status retrieved successfully',
        data: {
          hasActiveSubscription: true,
          subscriptionId: subscription.id,
          plan: {
            id: subscription.plan.id,
            name: subscription.plan.name,
            price: subscription.plan.price,
            currency: subscription.plan.currency,
            features: subscription.plan.features,
            apiLimit: subscription.plan.apiLimit,
            description: subscription.plan.description,
            isActive: subscription.plan.isActive,
          },
          status: subscription.status,
          apiLimit: subscription.plan.apiLimit,
          currentUsage,
          currentPeriodEnd: subscription.currentPeriodEnd,
          trialEnd: subscription.trialEnd,
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
          usagePercentage,
          createdAt: subscription.createdAt,
          updatedAt: subscription.updatedAt,
          // Additional metadata
          metadata: {
            razorpaySubscriptionId: subscription.razorpaySubscriptionId,
            razorpayCustomerId: subscription.razorpayCustomerId,
            cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
            canceledAt: subscription.canceledAt,
          },
        },
      });
    } catch (error) {
      systemLogger.error('❌ Error getting subscription status:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve subscription status',
        error: process.env['NODE_ENV'] === 'development' ? error : undefined,
      });
    }
  }

  /**
   * Cancel subscription
   * POST /api/subscriptions/cancel
   */
  async cancelSubscription(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      const { cancelAtPeriodEnd = true } = req.body;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Get user's active subscription
      const subscription = await prisma.subscription.findFirst({
        where: {
          userId,
          status: {
            in: ['ACTIVE', 'TRIALING'],
          },
        },
      });

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: 'No active subscription found',
        });
      }

      // Cancel Razorpay subscription if it exists
      if (subscription.razorpaySubscriptionId) {
        await razorpayService.cancelSubscription(
          subscription.razorpaySubscriptionId,
          cancelAtPeriodEnd,
        );
      }

      // Update subscription in database
      const updatedSubscription = await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          cancelAtPeriodEnd,
          canceledAt: new Date(),
          ...(cancelAtPeriodEnd ? {} : { status: 'CANCELED' }),
        },
        include: {
          plan: true,
        },
      });

      return res.status(200).json({
        success: true,
        message: `Subscription ${cancelAtPeriodEnd ? 'will be canceled at period end' : 'canceled immediately'}`,
        data: {
          subscription: updatedSubscription,
        },
      });
    } catch (error) {
      systemLogger.error('Error canceling subscription:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env['NODE_ENV'] === 'development' ? error : undefined,
      });
    }
  }

  /**
   * Get available plans
   * GET /api/subscriptions/plans
   */
  async getPlans(_req: Request, res: Response) {
    try {
      const plans = await prisma.plan.findMany({
        where: {
          isActive: true,
        },
        orderBy: {
          price: 'asc',
        },
      });

      return res.status(200).json({
        success: true,
        message: 'Plans retrieved successfully',
        data: {
          plans,
        },
      });
    } catch (error) {
      systemLogger.error('Error getting plans:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env['NODE_ENV'] === 'development' ? error : undefined,
      });
    }
  }

  /**
   * Get user's API usage statistics
   * GET /api/subscriptions/usage
   */
  async getApiUsage(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Get user's active subscription
      const subscription = await prisma.subscription.findFirst({
        where: {
          userId,
          status: {
            in: ['ACTIVE', 'TRIALING'],
          },
        },
        include: {
          plan: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      if (!subscription) {
        return res.status(403).json({
          success: false,
          message: 'No active subscription found',
          error: 'NO_ACTIVE_SUBSCRIPTION',
        });
      }

      // Get current usage from database
      const currentUsage = await apiUsageTracker.getCurrentUsage(userId);
      const usagePercentage = Math.round((currentUsage / subscription.plan.apiLimit) * 100);

      // Calculate next reset date (start of next month)
      const now = new Date();
      const resetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

      return res.status(200).json({
        success: true,
        message: 'API usage statistics retrieved successfully',
        data: {
          currentUsage,
          apiLimit: subscription.plan.apiLimit,
          usagePercentage,
          resetDate,
          plan: {
            name: subscription.plan.name,
            price: subscription.plan.price,
            currency: subscription.plan.currency,
          },
          subscription: {
            id: subscription.id,
            status: subscription.status,
            currentPeriodEnd: subscription.currentPeriodEnd,
          },
        },
      });
    } catch (error) {
      systemLogger.error('Error getting API usage:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env['NODE_ENV'] === 'development' ? error : undefined,
      });
    }
  }

  /**
   * Calculate subscription cost with taxes and discounts
   * POST /api/subscriptions/calculate-cost
   */
  async calculateCost(req: Request, res: Response) {
    try {
      const { planId, couponCode, billingCycle = 'monthly', currency = 'INR' } = req.body;

      if (!planId) {
        return res.status(400).json({
          success: false,
          message: 'Plan ID is required',
        });
      }

      // Get plan details
      const plan = await prisma.plan.findUnique({
        where: { id: planId },
      });

      if (!plan) {
        return res.status(404).json({
          success: false,
          message: 'Plan not found',
        });
      }

      // Calculate base price based on billing cycle
      const basePriceDecimal = plan.price;
      const basePrice =
        billingCycle === 'yearly'
          ? Number(basePriceDecimal) * 12 * 0.8 // 20% discount for yearly
          : Number(basePriceDecimal);

      let discount = 0;
      let discountPercent = 0;
      let couponDetails = null;

      // Apply coupon if provided
      if (couponCode) {
        const coupon = await (prisma as any).coupon.findFirst({
          where: {
            code: couponCode,
            isActive: true,
            expiresAt: {
              gte: new Date(),
            },
          },
        });

        if (coupon && coupon.applicablePlans.includes(planId)) {
          // Check usage limit
          if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            // Skip this coupon as it's reached usage limit
          } else {
            couponDetails = coupon;
            if (coupon.discountType === 'PERCENTAGE') {
              discountPercent = coupon.discountValue;
              discount = (basePrice * coupon.discountValue) / 100;
            } else {
              discount = coupon.discountValue / 100; // Convert from cents to currency units
              discountPercent = (discount / basePrice) * 100;
            }
          }
        }
      }

      // Calculate tax (18% GST for India)
      const subtotal = basePrice - discount;
      const taxPercent = currency === 'INR' ? 18 : 0; // GST for India

      // India-specific tax breakdown
      let cgst = 0,
        sgst = 0,
        igst = 0;
      if (currency === 'INR') {
        // For interstate transactions, use IGST (18%)
        // For intrastate transactions, use CGST (9%) + SGST (9%)
        // Defaulting to IGST for simplicity
        igst = (subtotal * 18) / 100;
      }

      const tax = igst + cgst + sgst;
      const total = subtotal + tax;

      return res.status(200).json({
        success: true,
        data: {
          planPrice: basePrice,
          discount,
          tax,
          total,
          currency,
          breakdown: {
            subtotal,
            discountPercent,
            taxPercent,
            // India-specific tax breakdown
            gstBreakdown:
              currency === 'INR'
                ? {
                  igst: igst,
                  cgst: cgst,
                  sgst: sgst,
                  totalGST: tax,
                }
                : null,
          },
          coupon: couponDetails
            ? {
              code: couponDetails.code,
              discountType: couponDetails.discountType,
              discountValue: couponDetails.discountValue,
            }
            : null,
          billingCycle,
        },
      });
    } catch (error) {
      systemLogger.error('Error calculating cost:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env['NODE_ENV'] === 'development' ? error : undefined,
      });
    }
  }

  /**
   * Validate coupon code
   * POST /api/subscriptions/validate-coupon
   */
  async validateCoupon(req: Request, res: Response) {
    try {
      const { couponCode, planId } = req.body;

      if (!couponCode || !planId) {
        return res.status(400).json({
          success: false,
          message: 'Coupon code and plan ID are required',
        });
      }

      // Find the coupon
      const coupon = await (prisma as any).coupon.findFirst({
        where: {
          code: couponCode,
        },
      });

      if (!coupon) {
        return res.status(200).json({
          success: true,
          data: {
            valid: false,
            message: 'Invalid coupon code',
          },
        });
      }

      // Check if coupon is active
      if (!coupon.isActive) {
        return res.status(200).json({
          success: true,
          data: {
            valid: false,
            message: 'Coupon is no longer active',
          },
        });
      }

      // Check if coupon is expired
      if (coupon.expiresAt && coupon.expiresAt < new Date()) {
        return res.status(200).json({
          success: true,
          data: {
            valid: false,
            message: 'Coupon has expired',
          },
        });
      }

      // Check usage limit
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return res.status(200).json({
          success: true,
          data: {
            valid: false,
            message: 'Coupon usage limit exceeded',
          },
        });
      }

      // Check if coupon is applicable to the plan
      if (!coupon.applicablePlans.includes(planId)) {
        return res.status(200).json({
          success: true,
          data: {
            valid: false,
            message: 'Coupon is not applicable to this plan',
          },
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          valid: true,
          coupon: {
            code: coupon.code,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
            expiresAt: coupon.expiresAt,
            usageLimit: coupon.usageLimit,
            usedCount: coupon.usedCount,
          },
          message: 'Coupon is valid and applicable',
        },
      });
    } catch (error) {
      systemLogger.error('Error validating coupon:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env['NODE_ENV'] === 'development' ? error : undefined,
      });
    }
  }

  /**
   * Get billing history for an organization
   * GET /api/subscriptions/billing/history
   */
  async getBillingHistory(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      const { organizationId } = req.query;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      systemLogger.info('🔍 Getting billing history for user:', {
        data: userId,
        event: 'debug_log',
      });
      systemLogger.info('🏢 Organization ID from query:', {
        data: organizationId,
        event: 'debug_log',
      });

      let targetOrganizationId = organizationId as string;

      // If no organizationId provided, get user's primary organization
      if (!targetOrganizationId) {
        systemLogger.info('🔍 No organization ID provided, getting user organizations', {
          event: 'debug_log',
        });

        const userOrganizations = await prisma.organizationMember.findMany({
          where: {
            userId,
            status: 'ACTIVE',
          },
          include: {
            organization: true,
          },
          orderBy: {
            createdAt: 'asc', // Get the first organization (primary)
          },
          take: 1,
        });

        if (userOrganizations.length === 0) {
          return res.status(404).json({
            success: false,
            message: 'User is not a member of any organization',
          });
        }

        const primaryOrg = userOrganizations[0];
        if (!primaryOrg?.organizationId) {
          return res.status(404).json({
            success: false,
            message: "User's primary organization not found",
          });
        }
        targetOrganizationId = primaryOrg.organizationId;
        systemLogger.info('🏢 Using user primary organization', {
          organizationId: targetOrganizationId,
          event: 'debug_log',
        });
      }

      // Verify user has access to this organization
      const userAccess = await prisma.organizationMember.findFirst({
        where: {
          userId,
          organizationId: targetOrganizationId,
          status: 'ACTIVE',
        },
      });

      if (!userAccess) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this organization',
        });
      }

      // Get billing records for the organization
      const billingRecords = await prisma.billingRecord.findMany({
        where: {
          organizationId: targetOrganizationId,
        },
        include: {
          organization: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 50, // Limit to last 50 records
      });

      systemLogger.info('📊 Found billing records:', {
        data: billingRecords.length,
        event: 'debug_log',
      });

      // If no billing records found, return empty response
      if (billingRecords.length === 0) {
        return res.status(200).json({
          success: true,
          message: 'No billing history found',
          data: {
            billingRecords: [],
            total: 0,
            hasRecords: false,
            message: 'No billing records found for this organization',
            organizationId: targetOrganizationId,
          },
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Billing history retrieved successfully',
        data: {
          billingRecords,
          total: billingRecords.length,
          hasRecords: true,
          organizationId: targetOrganizationId,
        },
      });
    } catch (error) {
      systemLogger.error('❌ Error getting billing history:', { event: 'debug_error' });
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve billing history',
        error: process.env['NODE_ENV'] === 'development' ? error : undefined,
      });
    }
  }
}

export const subscriptionController = new SubscriptionController();
