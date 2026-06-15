import { TrendingUp, Activity, Users, Zap, Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { UsageMetrics, UsageStatisticsResponse } from '@/services/subscriptionService';
import React from 'react';

interface UsageTabProps {
  usageMetrics: UsageMetrics | null;
  usageStats?: UsageStatisticsResponse | null;
  isLoading: boolean;
  error: Error | null;
  onRefetch: () => void;
  onEnableUsageStats?: () => void;
}

export const UsageTab = React.memo<UsageTabProps>(
  ({ usageMetrics, usageStats, isLoading, error, onRefetch, onEnableUsageStats }) => {
    // Get usage percentage color
    const getUsageColor = (percentage: number) => {
      if (percentage >= 90) return 'text-red-600';
      if (percentage >= 75) return 'text-yellow-600';
      return 'text-green-600';
    };

    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading usage metrics...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
            <p className="text-lg font-medium text-red-600 mb-2">Failed to load usage metrics</p>
            <p className="text-sm text-muted-foreground mb-4">
              {error instanceof Error ? error.message : 'An unexpected error occurred'}
            </p>
            <div className="space-y-2">
              <Button onClick={onRefetch} variant="outline">
                Try Again
              </Button>
              <p className="text-xs text-muted-foreground">
                If the issue persists, please check your authentication status
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (!usageMetrics && !usageStats) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium mb-2">No Usage Data</p>
            <p className="text-muted-foreground mb-4">
              Usage metrics will appear here once you start using the service
            </p>
            <Button onClick={onRefetch} variant="outline">
              Refresh Data
            </Button>
          </div>
        </div>
      );
    }

    // Use new usage statistics API data if available, otherwise fall back to old metrics
    const currentUsage = usageStats?.data?.currentUsage || usageMetrics?.apiCalls || 0;
    const apiLimit = usageStats?.data?.apiLimit || 10000; // Default fallback
    const usagePercentage =
      usageStats?.data?.usagePercentage || Math.min((currentUsage / apiLimit) * 100, 100);
    const resetDate = usageStats?.data?.resetDate || usageMetrics?.period?.end;
    const planName = usageStats?.data?.plan?.name || 'Current Plan';
    const planPrice = usageStats?.data?.plan?.price || 0;

    // Calculate usage percentages for other metrics (fallback to old data)
    const webhookUsagePercentage = Math.min(
      ((usageMetrics?.webhookDeliveries || 0) / 5000) * 100,
      100
    );
    const storageUsagePercentage = Math.min(((usageMetrics?.storageUsed || 0) / 100) * 100, 100);

    return (
      <div className="space-y-6">
        {/* Usage Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Usage Overview</CardTitle>
            <p className="text-muted-foreground">
              {resetDate && `Reset date: ${new Date(resetDate).toLocaleDateString()}`}
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* API Calls */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Zap className="h-4 w-4 text-blue-500" />
                    <span className="font-medium">API Calls</span>
                  </div>
                  <span className={`text-sm font-semibold ${getUsageColor(usagePercentage)}`}>
                    {usagePercentage.toFixed(1)}%
                  </span>
                </div>
                <Progress
                  value={usagePercentage}
                  className="h-2"
                  style={
                    {
                      '--progress-background':
                        usagePercentage >= 90
                          ? 'hsl(var(--destructive))'
                          : usagePercentage >= 75
                            ? 'hsl(var(--warning))'
                            : 'hsl(var(--primary))',
                    } as React.CSSProperties
                  }
                />
                <p className="text-sm text-muted-foreground">
                  {currentUsage.toLocaleString()} / {apiLimit.toLocaleString()} requests
                </p>
              </div>

              {/* Webhook Deliveries */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Activity className="h-4 w-4 text-green-500" />
                    <span className="font-medium">Webhooks</span>
                  </div>
                  <span
                    className={`text-sm font-semibold ${getUsageColor(webhookUsagePercentage)}`}
                  >
                    {webhookUsagePercentage.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      webhookUsagePercentage >= 90
                        ? 'bg-red-500'
                        : webhookUsagePercentage >= 75
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                    }`}
                    style={{ width: `${webhookUsagePercentage}%` }}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  {(usageMetrics?.webhookDeliveries || 0).toLocaleString()} / 5,000 deliveries
                </p>
              </div>

              {/* Storage */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-purple-500" />
                    <span className="font-medium">Storage</span>
                  </div>
                  <span
                    className={`text-sm font-semibold ${getUsageColor(storageUsagePercentage)}`}
                  >
                    {storageUsagePercentage.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      storageUsagePercentage >= 90
                        ? 'bg-red-500'
                        : storageUsagePercentage >= 75
                          ? 'bg-yellow-500'
                          : 'bg-purple-500'
                    }`}
                    style={{ width: `${storageUsagePercentage}%` }}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  {(usageMetrics?.storageUsed || 0).toFixed(1)} / 100 GB
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Usage Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Current Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Plan Name</span>
                  <span className="font-semibold">{planName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Monthly Price</span>
                  <span className="font-semibold">₹{planPrice}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">API Limit</span>
                  <span className="font-semibold">{apiLimit.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Usage</span>
                  <span className="font-semibold">{usagePercentage.toFixed(1)}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Response Time</span>
                  <span className="font-semibold">~150ms</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Uptime</span>
                  <span className="font-semibold text-green-600">99.9%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Error Rate</span>
                  <span className="font-semibold text-green-600">0.1%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Usage Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Usage Management</CardTitle>
            <p className="text-muted-foreground">Monitor and manage your usage limits</p>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button variant="outline" onClick={onRefetch}>
                <TrendingUp className="h-4 w-4 mr-2" />
                Refresh Data
              </Button>
              {onEnableUsageStats && (
                <Button variant="outline" onClick={onEnableUsageStats}>
                  <Activity className="h-4 w-4 mr-2" />
                  Load Usage Statistics
                </Button>
              )}
              <Button variant="outline">
                <Zap className="h-4 w-4 mr-2" />
                Upgrade Plan
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
);

UsageTab.displayName = 'UsageTab';
