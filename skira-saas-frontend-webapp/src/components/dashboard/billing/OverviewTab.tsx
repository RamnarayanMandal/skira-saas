import { Activity, CreditCard, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Subscription } from '@/services/subscriptionService';
// import { useTheme } from 'next-themes';
import React from 'react';

interface OverviewTabProps {
  subscriptions: Subscription[];
  isLoading: boolean;
  error: Error | null;
  onRefetch: () => void;
}

export const OverviewTab = React.memo<OverviewTabProps>(
  ({ subscriptions, isLoading, error, onRefetch }) => {
    // const { theme } = useTheme();

    const subscription = subscriptions[0]; // Get the first subscription

    // Format date
    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    };

    // Get status badge
    const getStatusBadge = (status: string) => {
      const statusColors = {
        active: 'bg-green-100 text-green-800',
        trialing: 'bg-blue-100 text-blue-800',
        past_due: 'bg-yellow-100 text-yellow-800',
        canceled: 'bg-muted text-foreground',
        unpaid: 'bg-red-100 text-red-800',
      };

      return (
        <Badge
          variant="outline"
          className={
            statusColors[status as keyof typeof statusColors] || 'bg-muted text-foreground'
          }
        >
          {status.toUpperCase()}
        </Badge>
      );
    };

    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading subscription data...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
            <p className="text-lg font-medium text-red-600 mb-2">
              Failed to load subscription data
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              {error instanceof Error ? error.message : 'An unexpected error occurred'}
            </p>
            <Button onClick={onRefetch} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      );
    }

    if (!subscription) {
      return (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>No Active Subscription</CardTitle>
              <p className="text-muted-foreground">You don't have an active subscription</p>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  Get started with a subscription to access premium features
                </p>
                <Button>View Plans</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Current Subscription Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Current Subscription</CardTitle>
                <p className="text-muted-foreground">Your active subscription details</p>
              </div>
              {getStatusBadge(subscription.status)}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Plan</p>
                <p className="text-lg font-semibold">{subscription.plan.displayName}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Price</p>
                <p className="text-lg font-semibold">{subscription.plan.price}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Billing Cycle</p>
                <p className="text-lg font-semibold capitalize">
                  {subscription.plan.interval} ({subscription.plan.intervalCount}{' '}
                  {subscription.plan.interval})
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">API Limit</p>
                <p className="text-lg font-semibold">
                  {subscription.plan.apiLimit.toLocaleString()} requests/month
                </p>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Current Period</p>
                  <p className="text-sm">
                    {formatDate(subscription.currentPeriodStart)} -{' '}
                    {formatDate(subscription.currentPeriodEnd)}
                  </p>
                </div>
                {subscription.trialEnd && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">Trial Ends</p>
                    <p className="text-sm">{formatDate(subscription.trialEnd)}</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Manage Billing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Update payment methods and view billing history
              </p>
              <Button variant="outline" className="w-full">
                View Billing
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Usage Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Monitor your API usage and performance metrics
              </p>
              <Button variant="outline" className="w-full">
                View Usage
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Plan Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Explore features included in your current plan
              </p>
              <Button variant="outline" className="w-full">
                View Features
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
);

OverviewTab.displayName = 'OverviewTab';
