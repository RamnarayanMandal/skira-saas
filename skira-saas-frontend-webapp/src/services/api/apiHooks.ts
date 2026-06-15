/**
 * API Hooks
 * React Query integration with centralized API service
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  User,
  Organization,
  OrganizationMember,
  Project,
  ApiKey,
  ApiKeyUsage,
  Notification,
  NotificationTemplate,
  NotificationPreferences,
  SecurityEvent,
  AnalyticsData,
  PaginatedRequest,
  PaginatedResponse,
  ApiRequestConfig,
} from './apiTypes';
import { apiService } from './apiService';
import { API_ENDPOINTS } from './apiConfig';
import { cacheInvalidators } from './apiCache';

// Query Keys Factory
export const queryKeys = {
  // Auth
  user: () => ['user'] as const,
  userProfile: () => [...queryKeys.user(), 'profile'] as const,

  // Organizations
  organizations: () => ['organizations'] as const,
  organization: (id: string) => [...queryKeys.organizations(), id] as const,
  organizationMembers: (id: string) => [...queryKeys.organization(id), 'members'] as const,
  organizationProjects: (id: string) => [...queryKeys.organization(id), 'projects'] as const,
  organizationAnalytics: (id: string, timeRange?: string) =>
    [...queryKeys.organization(id), 'analytics', timeRange] as const,

  // Projects
  projects: () => ['projects'] as const,
  project: (id: string) => [...queryKeys.projects(), id] as const,
  projectAnalytics: (id: string, timeRange?: string) =>
    [...queryKeys.project(id), 'analytics', timeRange] as const,

  // API Keys
  apiKeys: () => ['apiKeys'] as const,
  apiKey: (id: string) => [...queryKeys.apiKeys(), id] as const,
  apiKeyUsage: (id: string, timeRange?: string) =>
    [...queryKeys.apiKey(id), 'usage', timeRange] as const,

  // Notifications
  notifications: () => ['notifications'] as const,
  notification: (id: string) => [...queryKeys.notifications(), id] as const,
  notificationHistory: (params?: PaginatedRequest) =>
    [...queryKeys.notifications(), 'history', params] as const,
  notificationTemplates: () => [...queryKeys.notifications(), 'templates'] as const,
  notificationPreferences: () => [...queryKeys.notifications(), 'preferences'] as const,

  // Security
  security: () => ['security'] as const,
  securityEvents: (params?: PaginatedRequest) =>
    [...queryKeys.security(), 'events', params] as const,
  securityAnalytics: (timeRange?: string) =>
    [...queryKeys.security(), 'analytics', timeRange] as const,

  // Analytics
  analytics: () => ['analytics'] as const,
  dashboardAnalytics: (timeRange?: string) =>
    [...queryKeys.analytics(), 'dashboard', timeRange] as const,
  usageAnalytics: (timeRange?: string) => [...queryKeys.analytics(), 'usage', timeRange] as const,
} as const;

// ==================== AUTH HOOKS ====================

/**
 * Get current user profile
 */
export const useUserProfile = (config?: ApiRequestConfig) => {
  return useQuery({
    queryKey: queryKeys.userProfile(),
    queryFn: () => apiService.get<User>(API_ENDPOINTS.USERS.ME, config),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });
};

/**
 * Update user profile
 */
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<User>) =>
      apiService.put<User>(API_ENDPOINTS.USERS.UPDATE_PROFILE, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userProfile() });
      cacheInvalidators.user();
    },
  });
};

/**
 * Upload user avatar
 */
export const useUploadAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('avatar', file);
      return apiService.post<{ url: string }>(API_ENDPOINTS.USERS.UPLOAD_AVATAR, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userProfile() });
    },
  });
};

// ==================== ORGANIZATION HOOKS ====================

/**
 * Get all organizations for current user
 */
export const useOrganizations = () => {
  return useQuery({
    queryKey: queryKeys.organizations(),
    queryFn: () => apiService.get<Organization[]>(API_ENDPOINTS.ORGANIZATIONS.LIST),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * Get organization by ID
 */
export const useOrganization = (id: string) => {
  return useQuery({
    queryKey: queryKeys.organization(id),
    queryFn: () => apiService.get<Organization>(API_ENDPOINTS.ORGANIZATIONS.GET(id)),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * Create new organization
 */
export const useCreateOrganization = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Organization>) =>
      apiService.post<Organization>(API_ENDPOINTS.ORGANIZATIONS.CREATE, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.organizations() });
      cacheInvalidators.organization();
    },
  });
};

/**
 * Update organization
 */
export const useUpdateOrganization = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Organization>) =>
      apiService.put<Organization>(API_ENDPOINTS.ORGANIZATIONS.UPDATE(id), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.organization(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.organizations() });
      cacheInvalidators.organization(id);
    },
  });
};

/**
 * Get organization members
 */
export const useOrganizationMembers = (id: string, params?: PaginatedRequest) => {
  return useQuery({
    queryKey: queryKeys.organizationMembers(id),
    queryFn: () =>
      apiService.get<PaginatedResponse<OrganizationMember>>(
        API_ENDPOINTS.ORGANIZATIONS.MEMBERS(id),
        { ...(params && { body: JSON.stringify(params) }) }
      ),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Invite organization member
 */
export const useInviteOrganizationMember = (organizationId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { email: string; role: string; permissions: string[] }) =>
      apiService.post<OrganizationMember>(
        API_ENDPOINTS.ORGANIZATIONS.INVITE_MEMBER(organizationId),
        data
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.organizationMembers(organizationId),
      });
    },
  });
};

/**
 * Update organization member
 */
export const useUpdateOrganizationMember = (organizationId: string, memberId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { role: string; permissions: string[] }) =>
      apiService.put<OrganizationMember>(
        API_ENDPOINTS.ORGANIZATIONS.UPDATE_MEMBER(organizationId, memberId),
        data
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.organizationMembers(organizationId),
      });
    },
  });
};

/**
 * Remove organization member
 */
export const useRemoveOrganizationMember = (organizationId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (memberId: string) =>
      apiService.delete(API_ENDPOINTS.ORGANIZATIONS.REMOVE_MEMBER(organizationId, memberId)),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.organizationMembers(organizationId),
      });
    },
  });
};

// ==================== PROJECT HOOKS ====================

/**
 * Get organization projects
 */
export const useOrganizationProjects = (organizationId: string) => {
  return useQuery({
    queryKey: queryKeys.organizationProjects(organizationId),
    queryFn: () => apiService.get<Project[]>(API_ENDPOINTS.ORGANIZATIONS.PROJECTS(organizationId)),
    enabled: !!organizationId,
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Get project by ID
 */
export const useProject = (id: string) => {
  return useQuery({
    queryKey: queryKeys.project(id),
    queryFn: () => apiService.get<Project>(API_ENDPOINTS.PROJECTS.GET(id)),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Create new project
 */
export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Project>) =>
      apiService.post<Project>(API_ENDPOINTS.PROJECTS.CREATE, data),
    onSuccess: response => {
      const project = response.data;
      if (project.organizationId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.organizationProjects(project.organizationId),
        });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.projects() });
    },
  });
};

/**
 * Update project
 */
export const useUpdateProject = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Project>) =>
      apiService.put<Project>(API_ENDPOINTS.PROJECTS.UPDATE(id), data),
    onSuccess: response => {
      const project = response.data;
      queryClient.invalidateQueries({ queryKey: queryKeys.project(id) });
      if (project.organizationId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.organizationProjects(project.organizationId),
        });
      }
    },
  });
};

/**
 * Delete project
 */
export const useDeleteProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiService.delete(API_ENDPOINTS.PROJECTS.DELETE(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects() });
      queryClient.invalidateQueries({ queryKey: queryKeys.organizations() });
    },
  });
};

// ==================== API KEY HOOKS ====================

/**
 * Get all API keys
 */
export const useApiKeys = (params?: {
  page?: number;
  environment?: string;
  organizationId?: string;
}) => {
  return useQuery({
    queryKey: queryKeys.apiKeys(),
    queryFn: () => {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.environment) queryParams.append('environment', params.environment);
      // Only include organizationId if it exists and is not empty
      if (params?.organizationId && params.organizationId.trim() !== '') {
        queryParams.append('organizationId', params.organizationId);
      }

      return apiService.get<PaginatedResponse<ApiKey>>(
        `${API_ENDPOINTS.API_KEYS.LIST}?${queryParams.toString()}`
      );
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

/**
 * Get API key by ID
 */
export const useApiKey = (id: string) => {
  return useQuery({
    queryKey: queryKeys.apiKey(id),
    queryFn: () => apiService.get<ApiKey>(API_ENDPOINTS.API_KEYS.GET(id)),
    enabled: !!id,
    staleTime: 2 * 60 * 1000,
  });
};

/**
 * Create new API key
 */
export const useCreateApiKey = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<ApiKey>) =>
      apiService.post<ApiKey>(API_ENDPOINTS.API_KEYS.CREATE, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.apiKeys() });
      cacheInvalidators.apiKeys();
    },
  });
};

/**
 * Update API key
 */
export const useUpdateApiKey = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<ApiKey>) =>
      apiService.put<ApiKey>(API_ENDPOINTS.API_KEYS.UPDATE(id), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.apiKey(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.apiKeys() });
      cacheInvalidators.apiKeys();
    },
  });
};

/**
 * Delete API key
 */
export const useDeleteApiKey = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiService.delete(API_ENDPOINTS.API_KEYS.DELETE(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.apiKeys() });
      cacheInvalidators.apiKeys();
    },
  });
};

/**
 * Get API key usage analytics
 */
export const useApiKeyUsage = (id: string, timeRange?: string) => {
  return useQuery({
    queryKey: queryKeys.apiKeyUsage(id, timeRange),
    queryFn: () =>
      apiService.get<ApiKeyUsage[]>(API_ENDPOINTS.API_KEYS.USAGE(id), {
        ...(timeRange && { body: JSON.stringify({ timeRange }) }),
      }),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

// ==================== NOTIFICATION HOOKS ====================

/**
 * Get notification history
 */
export const useNotificationHistory = (params?: PaginatedRequest) => {
  return useQuery({
    queryKey: queryKeys.notificationHistory(params),
    queryFn: () =>
      apiService.get<PaginatedResponse<Notification>>(API_ENDPOINTS.NOTIFICATIONS.HISTORY, {
        ...(params && { body: JSON.stringify(params) }),
      }),
    staleTime: 2 * 60 * 1000,
  });
};

/**
 * Send notification
 */
export const useSendNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Notification>) =>
      apiService.post<Notification>(API_ENDPOINTS.NOTIFICATIONS.SEND, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications() });
    },
  });
};

/**
 * Get notification templates
 */
export const useNotificationTemplates = () => {
  return useQuery({
    queryKey: queryKeys.notificationTemplates(),
    queryFn: () => apiService.get<NotificationTemplate[]>(API_ENDPOINTS.NOTIFICATIONS.TEMPLATES),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

/**
 * Create notification template
 */
export const useCreateNotificationTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<NotificationTemplate>) =>
      apiService.post<NotificationTemplate>(API_ENDPOINTS.NOTIFICATIONS.CREATE_TEMPLATE, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationTemplates() });
    },
  });
};

/**
 * Get notification preferences
 */
export const useNotificationPreferences = () => {
  return useQuery({
    queryKey: queryKeys.notificationPreferences(),
    queryFn: () => apiService.get<NotificationPreferences>(API_ENDPOINTS.NOTIFICATIONS.PREFERENCES),
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * Update notification preferences
 */
export const useUpdateNotificationPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<NotificationPreferences>) =>
      apiService.put<NotificationPreferences>(API_ENDPOINTS.NOTIFICATIONS.UPDATE_PREFERENCES, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationPreferences() });
    },
  });
};

// ==================== SECURITY HOOKS ====================

/**
 * Get security events
 */
export const useSecurityEvents = (params?: PaginatedRequest) => {
  return useQuery({
    queryKey: queryKeys.securityEvents(params),
    queryFn: () =>
      apiService.get<PaginatedResponse<SecurityEvent>>(API_ENDPOINTS.SECURITY.EVENTS, {
        ...(params && { body: JSON.stringify(params) }),
      }),
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

/**
 * Get security analytics
 */
export const useSecurityAnalytics = (timeRange?: string) => {
  return useQuery({
    queryKey: queryKeys.securityAnalytics(timeRange),
    queryFn: () =>
      apiService.get<AnalyticsData>(API_ENDPOINTS.SECURITY.ANALYTICS, {
        ...(timeRange && { body: JSON.stringify({ timeRange }) }),
      }),
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Block IP address
 */
export const useBlockIP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { ipAddress: string; reason: string }) =>
      apiService.post(API_ENDPOINTS.SECURITY.BLOCK_IP, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.security() });
    },
  });
};

// ==================== ANALYTICS HOOKS ====================

/**
 * Get dashboard analytics
 */
export const useDashboardAnalytics = (timeRange?: string) => {
  return useQuery({
    queryKey: queryKeys.dashboardAnalytics(timeRange),
    queryFn: () =>
      apiService.get<AnalyticsData>(API_ENDPOINTS.ANALYTICS.DASHBOARD, {
        ...(timeRange && { body: JSON.stringify({ timeRange }) }),
      }),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

/**
 * Get usage analytics
 */
export const useUsageAnalytics = (timeRange?: string) => {
  return useQuery({
    queryKey: queryKeys.usageAnalytics(timeRange),
    queryFn: () =>
      apiService.get<AnalyticsData>(API_ENDPOINTS.ANALYTICS.USAGE, {
        ...(timeRange && { body: JSON.stringify({ timeRange }) }),
      }),
    staleTime: 30 * 60 * 1000,
  });
};

// ==================== UTILITY HOOKS ====================

/**
 * Invalidate all queries
 */
export const useInvalidateAll = () => {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries();
    cacheInvalidators.all();
  };
};

/**
 * Prefetch data for better UX
 */
export const usePrefetchData = () => {
  const queryClient = useQueryClient();

  return {
    prefetchUserProfile: () =>
      queryClient.prefetchQuery({
        queryKey: queryKeys.userProfile(),
        queryFn: () => apiService.get<User>(API_ENDPOINTS.USERS.ME),
        staleTime: 5 * 60 * 1000,
      }),

    prefetchOrganizations: () =>
      queryClient.prefetchQuery({
        queryKey: queryKeys.organizations(),
        queryFn: () => apiService.get<Organization[]>(API_ENDPOINTS.ORGANIZATIONS.LIST),
        staleTime: 10 * 60 * 1000,
      }),

    prefetchApiKeys: (organizationId?: string) => {
      const queryParams = new URLSearchParams();
      // Only include organizationId if it exists and is not empty
      if (organizationId && organizationId.trim() !== '') {
        queryParams.append('organizationId', organizationId);
      }

      return queryClient.prefetchQuery({
        queryKey: queryKeys.apiKeys(),
        queryFn: () =>
          apiService.get<PaginatedResponse<ApiKey>>(
            `${API_ENDPOINTS.API_KEYS.LIST}?${queryParams.toString()}`
          ),
        staleTime: 2 * 60 * 1000,
      });
    },
  };
};
