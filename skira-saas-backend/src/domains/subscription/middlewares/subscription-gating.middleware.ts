import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { apiUsageTracker } from '../../user/services/api-usage-tracker.service';
import { systemLogger } from '../../../lib/logger';

const prisma = new PrismaClient({
  log: ['error'], // Only log errors, disable query logging
});

interface SubscriptionAuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email?: string;
    mobile?: string;
    mobileNumber?: string;
    id?: string;
    [key: string]: any;
  };
}

/**
 * Subscription Gating Middleware
 *
 * This middleware enforces subscription-based access control for API endpoints.
 * It performs three key checks:
 * 1. Active Subscription: Ensures user has an active or trialing subscription
 * 2. Period Validity: Checks that the subscription hasn't expired
 * 3. API Limit: Verifies user hasn't exceeded their monthly API quota
 *
 * If all checks pass, it increments the user's API usage count.
 */
export const subscriptionGatingMiddleware = async (
  req: SubscriptionAuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // Get user ID from authenticated request (set by authMiddleware)
    const userId = req.user?.userId || req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
        error: 'USER_NOT_AUTHENTICATED',
      });
      return;
    }

    // Check 1: Get user's active subscription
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

    // If no active subscription found, reject request
    if (!subscription) {
      res.status(403).json({
        success: false,
        message: 'Active subscription required',
        error: 'NO_ACTIVE_SUBSCRIPTION',
        data: {
          hasSubscription: false,
          suggestedAction: 'Please subscribe to a plan to access this feature',
        },
      });
      return;
    }

    // Check 2: Verify subscription period hasn't expired
    const now = new Date();
    if (subscription.currentPeriodEnd < now) {
      // Update subscription status to INACTIVE
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: { status: 'INACTIVE' },
      });

      res.status(403).json({
        success: false,
        message: 'Subscription has expired',
        error: 'SUBSCRIPTION_EXPIRED',
        data: {
          expiredAt: subscription.currentPeriodEnd,
          suggestedAction: 'Please renew your subscription to continue using this feature',
        },
      });
      return;
    }

    // Check 3: Verify API usage limit
    const currentUsage = await apiUsageTracker.getCurrentUsage(userId);
    const apiLimit = subscription.plan.apiLimit;

    if (currentUsage >= apiLimit) {
      res.status(429).json({
        success: false,
        message: 'API usage limit exceeded for the month',
        error: 'API_LIMIT_EXCEEDED',
        data: {
          currentUsage,
          apiLimit,
          usagePercentage: 100,
          resetDate: getNextMonthStart(),
          suggestedAction: 'Please upgrade your plan or wait for the next billing cycle',
        },
      });
      return;
    }

    // All checks passed - increment usage counter
    const newUsageCount = await apiUsageTracker.incrementUsage(userId);

    // Add subscription info to request for downstream use
    (req as any).subscription = {
      id: subscription.id,
      planName: subscription.plan.name,
      apiLimit: subscription.plan.apiLimit,
      currentUsage: newUsageCount,
      usagePercentage: Math.round((newUsageCount / subscription.plan.apiLimit) * 100),
      status: subscription.status,
    };

    // Log API usage for analytics
    systemLogger.info(
      'API usage tracked - User: ${userId}, Plan: ${subscription.plan.name}, Usage: ${newUsageCount}/${apiLimit}',
      { event: 'debug_log' },
    );

    next();
  } catch (error) {
    systemLogger.error('Error in subscription gating middleware:', { event: 'debug_error' });
    res.status(500).json({
      success: false,
      message: 'Internal server error during subscription verification',
      error: 'SUBSCRIPTION_CHECK_FAILED',
    });
    return;
  }
};

/**
 * Optional middleware variant that only checks subscription without incrementing usage
 * Useful for read-only endpoints or subscription status checks
 */
export const subscriptionCheckMiddleware = async (
  req: SubscriptionAuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
        error: 'USER_NOT_AUTHENTICATED',
      });
      return;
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
      res.status(403).json({
        success: false,
        message: 'Active subscription required',
        error: 'NO_ACTIVE_SUBSCRIPTION',
      });
      return;
    }

    // Check if subscription is still valid
    const now = new Date();
    if (subscription.currentPeriodEnd < now) {
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: { status: 'INACTIVE' },
      });

      res.status(403).json({
        success: false,
        message: 'Subscription has expired',
        error: 'SUBSCRIPTION_EXPIRED',
      });
      return;
    }

    // Add subscription info to request without incrementing usage
    const currentUsage = await apiUsageTracker.getCurrentUsage(userId);
    (req as any).subscription = {
      id: subscription.id,
      planName: subscription.plan.name,
      apiLimit: subscription.plan.apiLimit,
      currentUsage,
      usagePercentage: Math.round((currentUsage / subscription.plan.apiLimit) * 100),
      status: subscription.status,
    };

    next();
  } catch (error) {
    systemLogger.error('Error in subscription check middleware:', { event: 'debug_error' });
    res.status(500).json({
      success: false,
      message: 'Internal server error during subscription verification',
      error: 'SUBSCRIPTION_CHECK_FAILED',
    });
    return;
  }
};

/**
 * Middleware to check if user has premium subscription
 * Useful for premium-only features
 */
export const premiumSubscriptionMiddleware = async (
  req: SubscriptionAuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
        error: 'USER_NOT_AUTHENTICATED',
      });
      return;
    }

    // Get user's subscription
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
    });

    if (!subscription) {
      res.status(403).json({
        success: false,
        message: 'Premium subscription required',
        error: 'NO_PREMIUM_SUBSCRIPTION',
      });
      return;
    }

    // Check if it's a premium plan (price > 0)
    if (subscription.plan.price.toNumber() === 0) {
      res.status(403).json({
        success: false,
        message: 'This feature requires a premium subscription',
        error: 'PREMIUM_SUBSCRIPTION_REQUIRED',
        data: {
          currentPlan: subscription.plan.name,
          suggestedAction: 'Please upgrade to a premium plan to access this feature',
        },
      });
      return;
    }

    next();
  } catch (error) {
    systemLogger.error('Error in premium subscription middleware:', { event: 'debug_error' });
    res.status(500).json({
      success: false,
      message: 'Internal server error during premium subscription verification',
      error: 'PREMIUM_CHECK_FAILED',
    });
    return;
  }
};

/**
 * Helper function to get the start of next month
 */
function getNextMonthStart(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
}

/**
 * Utility function to get subscription info for a user (for use in controllers)
 */
export async function getUserSubscriptionInfo(userId: string) {
  try {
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

    if (!subscription) {
      return null;
    }

    const currentUsage = await apiUsageTracker.getCurrentUsage(userId);

    return {
      id: subscription.id,
      status: subscription.status,
      plan: {
        id: subscription.plan.id,
        name: subscription.plan.name,
        price: subscription.plan.price,
        currency: subscription.plan.currency,
        apiLimit: subscription.plan.apiLimit,
        features: subscription.plan.features,
      },
      usage: {
        current: currentUsage,
        limit: subscription.plan.apiLimit,
        percentage: Math.round((currentUsage / subscription.plan.apiLimit) * 100),
      },
      currentPeriodEnd: subscription.currentPeriodEnd,
      trialEnd: subscription.trialEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    };
  } catch (error) {
    systemLogger.error('Error getting user subscription info:', { event: 'debug_error' });
    return null;
  }
}
