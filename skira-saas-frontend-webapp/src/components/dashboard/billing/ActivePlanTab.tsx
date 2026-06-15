/**
 * Active Plan Tab Component
 * Shows the user's current active subscription plan
 */

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

import {
  Crown,
  Zap,
  Star,
  CheckCircle,
  Settings,
  AlertCircle,
  Loader2,
  TrendingUp,
  XCircle,
} from 'lucide-react';

import type { Subscription } from '@/services/subscriptionService';
import { useTheme } from 'next-themes';
import { useCancelSubscription } from '@/hooks/useSubscriptionManagement';
import { UpgradeSubscriptionDialog } from './UpgradeSubscriptionDialog';
import { CancelSubscriptionDialog } from './CancelSubscriptionDialog';

interface ActivePlanTabProps {
  subscription: Subscription | null;
  isLoading: boolean;
  error: Error | null;
  onRefetch: () => void;
}

export const ActivePlanTab: React.FC<ActivePlanTabProps> = ({
  subscription,
  isLoading,
  error,
  onRefetch,
}) => {
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);

  // Hooks for subscription management
  const cancelMutation = useCancelSubscription();
  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'free':
        return <Star className="h-6 w-6 text-yellow-500" />;
      case 'pro':
      case 'professional':
        return <Zap className="h-6 w-6 text-blue-500" />;
      case 'enterprise':
        return <Crown className="h-6 w-6 text-purple-500" />;
      default:
        return <Star className="h-6 w-6 " />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'TRIALING':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'INACTIVE':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'CANCELED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: string, currency: string = 'INR') => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
    }).format(numAmount);
  };

  const calculateDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getProgressPercentage = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    const totalDuration = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();

    return Math.min(Math.max((elapsed / totalDuration) * 100, 0), 100);
  };

  const { theme } = useTheme();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Plan</CardTitle>
            <CardDescription>Loading your subscription details...</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Plan</CardTitle>
            <CardDescription>Error loading subscription details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <p className="text-red-600 mb-4">Failed to load subscription details</p>
                <Button onClick={onRefetch} variant="outline">
                  Try Again
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Plan</CardTitle>
            <CardDescription>No active subscription found</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Star className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold  mb-2">No Active Plan</h3>
              <p className=" mb-6">
                You don't have an active subscription plan. Choose a plan to get started.
              </p>
              <Button onClick={onRefetch} variant="outline">
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const plan = subscription.plan;
  const daysRemaining = calculateDaysRemaining(subscription.currentPeriodEnd);
  const progressPercentage = getProgressPercentage(
    subscription.currentPeriodStart,
    subscription.currentPeriodEnd
  );

  return (
    <div className={`space-y-6 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}>
      {/* Current Plan Overview */}
      <Card
        className={`border-2 ${theme === 'dark' ? 'border-blue-200 dark-mode' : 'border-blue-200 light-mode'}`}
      >
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getPlanIcon(plan.name)}
              <div>
                <CardTitle className="text-2xl font-bold ">{plan.displayName}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </div>
            </div>
            <Badge
              className={`px-4 py-2 text-sm font-semibold border ${getStatusColor(subscription.status)}`}
            >
              {subscription.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Plan Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold ">{formatCurrency(plan.price)}</div>
              <div className="text-sm ">per {plan.interval}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold ">{plan.apiLimit.toLocaleString()}</div>
              <div className="text-sm ">API calls per month</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold ">{daysRemaining}</div>
              <div className="text-sm ">days remaining</div>
            </div>
          </div>

          {/* Billing Period Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="">Billing Period Progress</span>
              <span className="font-medium">{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            <div className="flex justify-between text-xs ">
              <span>Started: {formatDate(subscription.currentPeriodStart)}</span>
              <span>Ends: {formatDate(subscription.currentPeriodEnd)}</span>
            </div>
          </div>

          {/* Plan Features */}
          <div className="space-y-3">
            <h4 className="font-semibold ">Plan Features</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {Array.isArray(plan.features) ? (
                plan.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span className="text-sm ">{feature}</span>
                  </div>
                ))
              ) : (
                <div className="text-sm text-muted-foreground">
                  No features available for this plan
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subscription Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Subscription Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium  mb-2">Billing Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="">Plan:</span>
                    <span className="font-medium">{plan.displayName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="">Status:</span>
                    <Badge variant="outline" className={getStatusColor(subscription.status)}>
                      {subscription.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="">Billing Cycle:</span>
                    <span className="font-medium">{plan.interval}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="">Price:</span>
                    <span className="font-medium">{formatCurrency(plan.price, plan.currency)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium  mb-2">Important Dates</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="">Current Period Start:</span>
                    <span className="font-medium">
                      {formatDate(subscription.currentPeriodStart)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="">Current Period End:</span>
                    <span className="font-medium">{formatDate(subscription.currentPeriodEnd)}</span>
                  </div>
                  {subscription.trialEnd && (
                    <div className="flex justify-between">
                      <span className="">Trial Ends:</span>
                      <span className="font-medium">{formatDate(subscription.trialEnd)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="">Created:</span>
                    <span className="font-medium">{formatDate(subscription.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              onClick={() => setUpgradeDialogOpen(true)}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TrendingUp className="h-4 w-4" />
              Upgrade Plan
            </Button>
            <Button
              variant="outline"
              onClick={() => setCancelDialogOpen(true)}
              disabled={cancelMutation.isPending}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cancelMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <XCircle className="h-4 w-4" />
              Cancel Subscription
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Trial Information */}
      {subscription.trialEnd && (
        <Card className="border-2 ">
          <CardHeader>
            <CardTitle className="">Trial Period</CardTitle>
            <CardDescription className="">You're currently on a trial period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className=" font-medium">Trial ends on {formatDate(subscription.trialEnd)}</p>
                <p className=" text-sm">
                  Your subscription will automatically activate after the trial period
                </p>
              </div>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">Trial Active</Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cancellation Notice */}
      {subscription.cancelAtPeriodEnd && (
        <Card className="border-2 ">
          <CardHeader>
            <CardTitle className="text-orange-900">Subscription Cancelled</CardTitle>
            <CardDescription className="text-orange-700">
              Your subscription will end at the current billing period
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-900 font-medium">
                  Access until {formatDate(subscription.currentPeriodEnd)}
                </p>
                <p className="text-orange-700 text-sm">
                  You can reactivate your subscription anytime
                </p>
              </div>
              <Button
                variant="outline"
                className="border-orange-300 text-orange-700 hover:bg-orange-100"
              >
                Reactivate
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cancel Subscription Dialog */}
      <CancelSubscriptionDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        currentPlan={subscription?.plan?.displayName}
        currentPeriodEnd={subscription?.currentPeriodEnd}
        onSuccess={onRefetch}
      />

      <UpgradeSubscriptionDialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen} />
    </div>
  );
};
