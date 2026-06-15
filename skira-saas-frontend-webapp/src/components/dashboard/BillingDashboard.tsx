/**
 * Billing Dashboard Component
 * Main component for billing and subscription management
 */

import React, { useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { useBillingData } from '@/hooks/useBillingData';

// Import tab components
// import { OverviewTab } from './billing/OverviewTab';
import { BillingHistoryTab } from './billing/BillingHistoryTab';
// import { UsageTab } from './billing/UsageTab';
// import { PaymentMethodsTab } from './billing/PaymentMethodsTab';
import { SubscriptionPlansTab } from './billing/SubscriptionPlansTab';
import { ActivePlanTab } from './billing/ActivePlanTab';
import { PaymentProviderSetup } from './billing/PaymentProviderSetup';
// import { SubscriptionDebug } from '../debug/SubscriptionDebug';

export function BillingDashboard() {
  const { user } = useAuthStore();
  const [processingAction, setProcessingAction] = useState<string | null>(null);

  // Use React Query for all billing data - centralized data fetching
  const {
    subscription,
    // subscriptions,
    billingHistory,
    // usageMetrics,
    // usageStats,
    isLoading,
    subscriptionsLoading,
    billingHistoryLoading,
    // usageMetricsLoading,
    //  usageStatsLoading,
    // subscriptionsError,
    billingHistoryError,
    // usageMetricsError,
    // usageStatsError,
    refetchAll,
    refetchSubscriptions,
    // refetchSubscriptions,
    refetchBillingHistory,
    // refetchUsageMetrics,
    // refetchUsageStats,
  } = useBillingData();

  // Debug logging
  console.log('🔍 BillingDashboard - Subscription data:', subscription);
  console.log('🔍 BillingDashboard - Loading states:', { subscriptionsLoading, billingHistoryLoading, isLoading });
  console.log('🔍 BillingDashboard - User:', user);

  // Listen for subscription updates after payment success
  React.useEffect(() => {
    const handleSubscriptionUpdated = (event: CustomEvent) => {
      console.log('🔄 Subscription updated event received:', event.detail);

      // Only refresh subscription data, not all billing data
      refetchSubscriptions();

      // Show a success message with plan details
      const { planName, billingCycle } = event.detail;
      toast.success(`Welcome to ${planName}!`, {
        description: `Your ${billingCycle} subscription is now active. You can access all premium features.`,
        duration: 6000,
      });

      console.log('✅ Only subscription data refreshed after payment success');
    };

    const handleRefreshBillingData = () => {
      console.log('🔄 Refresh billing data event received');
      refetchAll();
    };

    const handleRefreshSubscriptionData = () => {
      console.log('🔄 Refresh subscription data event received');
      refetchSubscriptions();
    };

    window.addEventListener('subscription-updated', handleSubscriptionUpdated as EventListener);
    window.addEventListener('refresh-billing-data', handleRefreshBillingData);
    window.addEventListener('refresh-subscription-data', handleRefreshSubscriptionData);

    return () => {
      window.removeEventListener(
        'subscription-updated',
        handleSubscriptionUpdated as EventListener
      );
      window.removeEventListener('refresh-billing-data', handleRefreshBillingData);
      window.removeEventListener('refresh-subscription-data', handleRefreshSubscriptionData);
    };
  }, [refetchAll, refetchSubscriptions]);

  // Memoize handlers to prevent unnecessary re-renders
  const handlePlanChange = useCallback(() => {
    refetchAll();
  }, [refetchAll]);

  // TODO: Implement download functionality later
  const handleDownloadInvoice = useCallback(async (invoiceId: string) => {
    setProcessingAction(`download-${invoiceId}`);
    try {
      // TODO: Implement actual download logic
      toast.success('Download functionality coming soon!');
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Download functionality not available yet.');
    } finally {
      setProcessingAction(null);
    }
  }, []);

  // TODO: Implement email functionality later
  const handleEmailInvoice = useCallback(async (invoiceId: string) => {
    setProcessingAction(`email-${invoiceId}`);
    try {
      // TODO: Implement actual email logic
      toast.success('Email functionality coming soon!');
    } catch (error) {
      console.error('Email failed:', error);
      toast.error('Email functionality not available yet.');
    } finally {
      setProcessingAction(null);
    }
  }, []);

  // Memoize the overall loading state
  const isOverallLoading = useMemo(() => {
    return isLoading || subscriptionsLoading || billingHistoryLoading;
  }, [isLoading, subscriptionsLoading, billingHistoryLoading]);

  if (isOverallLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Billing & Subscription</CardTitle>
            <CardDescription>Loading billing information...</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Billing & Subscription</h1>
          <p className="text-muted-foreground">
            Manage your subscription, billing history, and usage
          </p>
        </div>
                 <div className="flex gap-2">
           <Button onClick={() => refetchSubscriptions()} variant="outline">
             Refresh Subscription
           </Button>
           <Button onClick={refetchAll} variant="outline">
             Refresh All
           </Button>
         </div>
      </div>

             {/* Debug Component - Remove after fixing */}
       {/* <SubscriptionDebug /> */}

       <Tabs defaultValue="plans" className="space-y-6">
        <TabsList className="flex justify-start items-center content-center gap-2 bg-muted p-1 rounded-lg">
          <TabsTrigger
            value="plans"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200"
          >
            Plans & Billing
          </TabsTrigger>
          <TabsTrigger
            value="active_plan"
            data-tab="active-plan"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200"
          >
            Active Plan
          </TabsTrigger>
          {/* <TabsTrigger
            value="overview"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200"
          >
            Overview
          </TabsTrigger> */}
          <TabsTrigger
            value="billing"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200"
          >
            Billing History
          </TabsTrigger>
          <TabsTrigger
            value="payment_provider"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200"
          >
            Payment Setup
          </TabsTrigger>
          {/* <TabsTrigger
            value="payment"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200"
          >
            Payment Methods
          </TabsTrigger> */}
          {/* <TabsTrigger
            value="usage"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200"
          >
            Usage
          </TabsTrigger> */}
        </TabsList>

        <TabsContent value="plans" className="space-y-4">
          <SubscriptionPlansTab
            organizationId={user?.organizationId || ''}
            currentPlan={subscription?.plan.id}
            onPlanChange={handlePlanChange}
          />
        </TabsContent>

        <TabsContent value="active_plan" className="space-y-4">
          <ActivePlanTab
            subscription={subscription}
            isLoading={subscriptionsLoading}
            error={null}
            onRefetch={refetchAll}
          />
        </TabsContent>

        {/* <TabsContent value="overview" className="space-y-4">
           <OverviewTab 
             subscriptions={subscriptions}
             isLoading={subscriptionsLoading}
             error={subscriptionsError}
             onRefetch={refetchSubscriptions}
           />
         </TabsContent> */}

        <TabsContent value="billing" className="space-y-4">
          <BillingHistoryTab
            billingHistory={billingHistory}
            isLoading={billingHistoryLoading}
            error={billingHistoryError}
            onRefetch={refetchBillingHistory}
            processingAction={processingAction}
            onDownloadInvoice={handleDownloadInvoice}
            onEmailInvoice={handleEmailInvoice}
          />
        </TabsContent>

        <TabsContent value="payment_provider" className="space-y-4">
          <PaymentProviderSetup organizationId={user?.organizationId || ''} />
        </TabsContent>

        {/* <TabsContent value="payment" className="space-y-4">
          <PaymentMethodsTab organizationId={user?.organizationId || ''} />
        </TabsContent> */}

        {/* <TabsContent value="usage" className="space-y-4">
          <UsageTab
            usageMetrics={usageMetrics}
            usageStats={usageStats}
            isLoading={usageMetricsLoading || usageStatsLoading}
            error={usageMetricsError || usageStatsError}
            onRefetch={() => {
              refetchUsageMetrics();
              refetchUsageStats();
            }}
            onEnableUsageStats={enableUsageStats}
          />
        </TabsContent> */}
      </Tabs>
    </div>
  );
}
