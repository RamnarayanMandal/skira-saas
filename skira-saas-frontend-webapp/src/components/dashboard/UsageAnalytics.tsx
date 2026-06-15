/**
 * Usage Analytics Dashboard
 * Displays charts and metrics for API usage and performance with real-time updates
 */

import { useState } from 'react';
import { TrendingUp, TrendingDown, Activity, Users, Zap, RefreshCw, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { type AnalyticsFilters } from '@/services/analyticsService';

// Import React Query hooks
import {
  useAnalyticsOverview,
  useRequestMetrics,
  useTopEndpoints,
  useErrorAnalytics,
  useRefreshAnalytics,
} from '@/hooks/useAnalytics';
import { useTheme } from 'next-themes';

export function UsageAnalytics() {
  const [timeRange, setTimeRange] = useState<AnalyticsFilters['timeRange']>('7d');
  const [selectedTab, setSelectedTab] = useState('overview');
  const { theme } = useTheme();

  // Create filters object
  const filters: AnalyticsFilters = { timeRange };

  // React Query hooks
  const {
    data: overview,
    isPending: overviewLoading,
    error: overviewError,
  } = useAnalyticsOverview(filters);

  const {
    data: requestsData = [],
    isPending: requestsLoading,
    error: requestsError,
  } = useRequestMetrics(filters);

  const {
    data: topEndpoints = [],
    isPending: endpointsLoading,
    error: endpointsError,
  } = useTopEndpoints(filters, 5);

  const {
    data: errorsByType = [],
    isPending: errorsLoading,
    error: errorsError,
  } = useErrorAnalytics(filters);

  const refreshMutation = useRefreshAnalytics();

  // Check for any errors
  const hasError = overviewError || requestsError || endpointsError || errorsError;

  // Refresh analytics manually
  const handleRefresh = async () => {
    try {
      toast.info('Refreshing analytics data...');
      await refreshMutation.mutateAsync(filters);
      toast.success('Analytics data refreshed successfully');
    } catch (err) {
      console.error('Failed to refresh analytics data:', err);
      toast.error('Failed to refresh analytics data');
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const SimpleBarChart = ({
    data,
    dataKey,
    color = '#3b82f6',
  }: {
    data: Array<Record<string, string | number>>;
    dataKey: string;
    color?: string;
  }) => {
    const maxValue = Math.max(...data.map(item => Number(item[dataKey]) || 0));

    return (
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="w-20 text-sm text-muted-foreground truncate">
              {item.date
                ? new Date(item.date).toLocaleDateString()
                : item.endpoint || item.country || item.type}
            </div>
            <div className="flex-1 relative">
              <div className="h-6 bg-secondary rounded-sm overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${((Number(item[dataKey]) || 0) / maxValue) * 100}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
            </div>
            <div className="w-16 text-sm font-medium text-right">
              {formatNumber(Number(item[dataKey]) || 0)}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const MetricCard = ({
    title,
    value,
    icon: Icon,
    trend,
    suffix = '',
    description,
  }: {
    title: string;
    value: number | string;
    icon: React.ComponentType<{ className?: string }>;
    trend?: number;
    suffix?: string;
    description?: string;
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {typeof value === 'number' ? formatNumber(value) : value}
          {suffix}
        </div>
        {trend !== undefined && (
          <div className="flex items-center pt-1">
            {trend > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
            )}
            <span className={`text-xs ${trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
              {trend > 0 ? '+' : ''}
              {trend}%
            </span>
            <span className="text-xs text-muted-foreground ml-1">from last period</span>
          </div>
        )}
        {description && <p className="text-xs text-muted-foreground pt-1">{description}</p>}
      </CardContent>
    </Card>
  );

  // Show loading state if any query is loading
  const isLoading = overviewLoading || requestsLoading || endpointsLoading || errorsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading analytics...</span>
      </div>
    );
  }

  // Show error state if any query has an error
  if (hasError) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-500 mb-4">Failed to load analytics data</p>
          <Button onClick={handleRefresh} disabled={refreshMutation.isPending}>
            {refreshMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        {/* <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Activity className="h-8 w-8" />
            Usage Analytics
          </h2>
          <p className="text-muted-foreground">
            Monitor your API usage, performance, and user engagement
          </p>
        </div> */}
        <div className="flex items-center gap-4">
          <Select
            value={timeRange}
            onValueChange={value => setTimeRange(value as AnalyticsFilters['timeRange'])}
          >
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Time range" />
            </SelectTrigger>
            <SelectContent className={`${theme === 'dark' ? 'bg-gray-900' : 'bg-white'}`}>
              <SelectItem value="24h">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleRefresh} disabled={refreshMutation.isPending}>
            {refreshMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Refresh
          </Button>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Requests"
          value={overview?.totalRequests || 0}
          icon={Activity}
          trend={overview?.growth}
          description="API calls this period"
        />
        <MetricCard
          title="Success Rate"
          value={overview?.successRate || 0}
          suffix="%"
          icon={TrendingUp}
          description="Successful responses"
        />
        <MetricCard
          title="Avg Response Time"
          value={overview?.avgResponseTime || 0}
          suffix="ms"
          icon={Zap}
          description="Average latency"
        />
        <MetricCard
          title="Active Keys"
          value={overview?.activeKeys || 0}
          icon={Users}
          description="Keys used this period"
        />
      </div>

      {/* Detailed Analytics */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList
          className={` flex justify-start items-center gap-2 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
        >
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="endpoints">Endpoints</TabsTrigger>
          <TabsTrigger value="errors">Errors</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Request Volume</CardTitle>
                <CardDescription>Daily API requests over the selected period</CardDescription>
              </CardHeader>
              <CardContent>
                {requestsData.length > 0 ? (
                  <SimpleBarChart
                    data={requestsData as unknown as Array<Record<string, string | number>>}
                    dataKey="requests"
                    color="#3b82f6"
                  />
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Response Times</CardTitle>
                <CardDescription>Average response time trend</CardDescription>
              </CardHeader>
              <CardContent>
                {requestsData.length > 0 ? (
                  <SimpleBarChart
                    data={requestsData as unknown as Array<Record<string, string | number>>}
                    dataKey="avgResponseTime"
                    color="#10b981"
                  />
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest API usage and events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center text-muted-foreground py-8">
                  No recent activity to display
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="endpoints" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top API Endpoints</CardTitle>
              <CardDescription>Most frequently used endpoints by request volume</CardDescription>
            </CardHeader>
            <CardContent>
              {topEndpoints.length > 0 ? (
                <SimpleBarChart
                  data={topEndpoints as unknown as Array<Record<string, string | number>>}
                  dataKey="requests"
                  color="#8b5cf6"
                />
              ) : (
                <div className="flex items-center justify-center h-32 text-muted-foreground">
                  No endpoint data available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="errors" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Error Distribution</CardTitle>
                <CardDescription>Breakdown of error types</CardDescription>
              </CardHeader>
              <CardContent>
                {errorsByType.length > 0 ? (
                  <SimpleBarChart
                    data={errorsByType as unknown as Array<Record<string, string | number>>}
                    dataKey="count"
                    color="#ef4444"
                  />
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    No error data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Error Trends</CardTitle>
                <CardDescription>Daily error count over time</CardDescription>
              </CardHeader>
              <CardContent>
                {requestsData.length > 0 ? (
                  <SimpleBarChart
                    data={requestsData as unknown as Array<Record<string, string | number>>}
                    dataKey="errors"
                    color="#f97316"
                  />
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    No error trend data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
