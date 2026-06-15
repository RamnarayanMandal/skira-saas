/**
 * Analytics Service
 * Handles usage analytics, performance metrics, and reporting
 */

import { API_ENDPOINTS } from './api/apiConfig';
import { apiService } from './api/apiService';

export interface AnalyticsOverview {
  totalRequests: number;
  successRate: number;
  avgResponseTime: number;
  errorRate: number;
  activeKeys: number;
  totalRevenue: number;
  growth: number;
  uniqueUsers: number;
  totalUsers: number;
  totalOrganizations: number;
  averageResponseTime: number;
  topEndpoints: Array<{
    endpoint: string;
    requests: number;
    averageResponseTime: number;
  }>;
  topUsers: Array<{
    userId: string;
    requests: number;
    lastActivity: string;
  }>;
  period: {
    start: string;
    end: string;
  };
}

export interface UsageMetrics {
  period: string;
  metric: string;
  data: Array<{
    timestamp: string;
    value: number;
    label: string;
  }>;
  summary: {
    total: number;
    average: number;
    min: number;
    max: number;
    change: number;
  };
}

export interface AdvancedAnalytics {
  insights: Array<{
    type: 'trend' | 'anomaly' | 'recommendation';
    title: string;
    description: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    confidence: number;
    data: Record<string, unknown>;
  }>;
  predictions: Array<{
    metric: string;
    predictedValue: number;
    confidence: number;
    timeframe: string;
  }>;
  recommendations: Array<{
    category: 'performance' | 'security' | 'cost' | 'usage';
    title: string;
    description: string;
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    effort: 'LOW' | 'MEDIUM' | 'HIGH';
    estimatedSavings?: number;
  }>;
}

// Legacy interfaces for backward compatibility
export interface AnalyticsFilters {
  timeRange: '1h' | '24h' | '7d' | '30d' | '90d';
  organizationId?: string;
  apiKeyId?: string;
  endpoint?: string;
  country?: string;
  userId?: string;
}

export interface RequestMetrics {
  date: string;
  requests: number;
  errors: number;
  responseTime: number;
  successRate: number;
  uniqueUsers: number;
}

export interface EndpointAnalytics {
  endpoint: string;
  requests: number;
  percentage: number;
  avgResponseTime: number;
  errorRate: number;
  lastAccessed: string;
}

export interface ErrorAnalytics {
  type: string;
  count: number;
  percentage: number;
  trend: number;
  description: string;
}

// Analytics functions
export const getAnalyticsOverview = async (params?: {
  period?: string;
  startDate?: string;
  endDate?: string;
}): Promise<AnalyticsOverview> => {
  const queryParams = new URLSearchParams();
  if (params?.period) queryParams.append('period', params.period);
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);

  const url = `${API_ENDPOINTS.ANALYTICS.OVERVIEW}?${queryParams.toString()}`;
  const response = await apiService.get(url);
  return response.data as AnalyticsOverview;
};

export const getUsageMetrics = async (params: {
  period: string;
  metric: string;
  startDate?: string;
  endDate?: string;
}): Promise<UsageMetrics> => {
  const queryParams = new URLSearchParams();
  queryParams.append('period', params.period);
  queryParams.append('metric', params.metric);
  if (params.startDate) queryParams.append('startDate', params.startDate);
  if (params.endDate) queryParams.append('endDate', params.endDate);

  const url = `${API_ENDPOINTS.ANALYTICS.USAGE}?${queryParams.toString()}`;
  const response = await apiService.get(url);
  return response.data as UsageMetrics;
};

export const getAdvancedAnalytics = async (params?: {
  includeInsights?: boolean;
  includePredictions?: boolean;
  includeRecommendations?: boolean;
}): Promise<AdvancedAnalytics> => {
  const queryParams = new URLSearchParams();
  if (params?.includeInsights !== undefined)
    queryParams.append('includeInsights', params.includeInsights.toString());
  if (params?.includePredictions !== undefined)
    queryParams.append('includePredictions', params.includePredictions.toString());
  if (params?.includeRecommendations !== undefined)
    queryParams.append('includeRecommendations', params.includeRecommendations.toString());

  const url = `${API_ENDPOINTS.ANALYTICS.ADVANCED}?${queryParams.toString()}`;
  const response = await apiService.get(url);
  return response.data as AdvancedAnalytics;
};

// Legacy analytics functions (keeping for backward compatibility)
export const getAnalyticsDashboard = async () => {
  const response = await apiService.get(API_ENDPOINTS.ANALYTICS.DASHBOARD);
  return response.data;
};

export const getAnalyticsUsage = async () => {
  const response = await apiService.get(API_ENDPOINTS.ANALYTICS.USAGE);
  return response.data;
};

export const getAnalyticsPerformance = async () => {
  const response = await apiService.get(API_ENDPOINTS.ANALYTICS.PERFORMANCE);
  return response.data;
};

export const getAnalyticsErrors = async () => {
  const response = await apiService.get(API_ENDPOINTS.ANALYTICS.ERRORS);
  return response.data;
};

export const getAnalyticsUsers = async () => {
  const response = await apiService.get(API_ENDPOINTS.ANALYTICS.USERS);
  return response.data;
};

// Legacy analytics service for backward compatibility
export const analyticsService = {
  getOverview: async (filters: AnalyticsFilters) => {
    const params = {
      period: filters.timeRange,
      startDate: undefined,
      endDate: undefined,
    };
    return await getAnalyticsOverview(params);
  },
  getRequestMetrics: async (): Promise<RequestMetrics[]> => {
    // Mock data for backward compatibility
    return [
      {
        date: new Date().toISOString(),
        requests: 1000,
        errors: 50,
        responseTime: 200,
        successRate: 95,
        uniqueUsers: 100,
      },
    ];
  },
  getTopEndpoints: async (): Promise<EndpointAnalytics[]> => {
    // Mock data for backward compatibility
    return [
      {
        endpoint: '/api/v1/auth',
        requests: 500,
        percentage: 50,
        avgResponseTime: 150,
        errorRate: 2,
        lastAccessed: new Date().toISOString(),
      },
    ];
  },
  getErrorAnalytics: async (): Promise<ErrorAnalytics[]> => {
    // Mock data for backward compatibility
    return [
      {
        type: 'ValidationError',
        count: 25,
        percentage: 50,
        trend: 0,
        description: 'Invalid input data',
      },
    ];
  },
  getUserAnalytics: getAnalyticsUsers,
  getRealtimeMetrics: getAnalyticsPerformance,
  getAnalyticsTrends: getAdvancedAnalytics,
  exportAnalytics: getAnalyticsOverview,
  getApiKeyAnalytics: getAnalyticsOverview,
  getOrganizationComparison: getAnalyticsOverview,
  customQuery: getAdvancedAnalytics,
  subscribeToRealtimeUpdates: () => () => {},
};
