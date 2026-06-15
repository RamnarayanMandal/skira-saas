/**
 * Notification Service
 * Handles multi-channel notifications, templates, and preferences
 */

import { apiService } from './api';

export interface Notification {
  id: string;
  type: 'SMS' | 'EMAIL' | 'PUSH' | 'IN_APP';
  recipients: string[];
  templateId?: string;
  subject?: string; // For EMAIL
  body: string;
  data?: Record<string, unknown>; // Template variables
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'CANCELLED';
  scheduledAt?: string;
  sentAt?: string;
  deliveredAt?: string;
  failureReason?: string;
  organizationId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  deliveryStats: {
    sent: number;
    delivered: number;
    failed: number;
    pending: number;
  };
}

export interface NotificationTemplate {
  id: string;
  name: string;
  type: Notification['type'];
  category: 'AUTHENTICATION' | 'MARKETING' | 'TRANSACTIONAL' | 'SYSTEM';
  subject?: string; // For EMAIL
  body: string;
  variables: string[]; // Available variables like {{NAME}}, {{OTP}}
  isActive: boolean;
  organizationId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
}

export interface NotificationPreferences {
  userId: string;
  sms: boolean;
  email: boolean;
  push: boolean;
  inApp: boolean;
  categories: {
    authentication: boolean;
    marketing: boolean;
    transactional: boolean;
    system: boolean;
  };
  frequency: {
    immediate: boolean;
    daily: boolean;
    weekly: boolean;
  };
  quietHours: {
    enabled: boolean;
    startTime: string; // HH:mm format
    endTime: string; // HH:mm format
    timezone: string;
  };
}

export interface NotificationAnalytics {
  totalSent: number;
  totalDelivered: number;
  totalFailed: number;
  deliveryRate: number;
  deliveryByType: Array<{
    type: Notification['type'];
    sent: number;
    delivered: number;
    failed: number;
    rate: number;
  }>;
  deliveryByDay: Array<{
    date: string;
    sent: number;
    delivered: number;
    failed: number;
  }>;
  topTemplates: Array<{
    templateId: string;
    name: string;
    usageCount: number;
    deliveryRate: number;
  }>;
  failureReasons: Array<{
    reason: string;
    count: number;
    percentage: number;
  }>;
}

export interface SendNotificationData {
  type: Notification['type'];
  recipients: string[];
  templateId?: string;
  subject?: string;
  body?: string;
  data?: Record<string, unknown>;
  priority?: Notification['priority'];
  scheduledAt?: string;
}

// Send notification
export const sendNotification = async (data: SendNotificationData) => {
  return await apiService.post('/notifications/send', data);
};

// Get user notifications (for navbar)
export const getUserNotifications = async (params?: {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.unreadOnly) queryParams.append('unreadOnly', params.unreadOnly.toString());

  return await apiService.get(`/notifications/history?${queryParams.toString()}`);
};

// Mark notification as read
export const markNotificationAsRead = async (notificationId: string) => {
  return await apiService.put(`/notifications/${notificationId}/read`);
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async () => {
  return await apiService.put('/notifications/read-all');
};

// Get notification history
export const getNotificationHistory = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
}) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.status) queryParams.append('status', params.status);
  if (params?.type) queryParams.append('type', params.type);
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);

  return await apiService.get(`/notifications/history?${queryParams.toString()}`);
};

// Get specific notification
export const getNotification = async (id: string) => {
  return await apiService.get(`/notifications/${id}`);
};

// Cancel notification
export const cancelNotification = async (id: string) => {
  return await apiService.post(`/notifications/${id}/cancel`);
};

// Get notification analytics
export const getNotificationAnalytics = async (timeRange: string = '30d') => {
  return await apiService.get(`/notifications/analytics?timeRange=${timeRange}`);
};

// Template Management
export const getNotificationTemplates = async (params?: {
  page?: number;
  limit?: number;
  type?: string;
  category?: string;
  isActive?: boolean;
}) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.type) queryParams.append('type', params.type);
  if (params?.category) queryParams.append('category', params.category);
  if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());

  return await apiService.get(`/notifications/templates?${queryParams.toString()}`);
};

// Get specific template
export const getNotificationTemplate = async (id: string) => {
  return await apiService.get(`/notifications/templates/${id}`);
};

// Create template
export const createNotificationTemplate = async (data: {
  name: string;
  type: NotificationTemplate['type'];
  category: NotificationTemplate['category'];
  subject?: string;
  body: string;
  variables?: string[];
}) => {
  return await apiService.post('/notifications/templates', data);
};

// Update template
export const updateNotificationTemplate = async (
  id: string,
  data: Partial<NotificationTemplate>
) => {
  return await apiService.put(`/notifications/templates/${id}`, data);
};

// Delete template
export const deleteNotificationTemplate = async (id: string) => {
  return await apiService.delete(`/notifications/templates/${id}`);
};

// Preferences Management
export const getNotificationPreferences = async () => {
  return await apiService.get('/notifications/preferences');
};

// Update preferences
export const updateNotificationPreferences = async (data: Partial<NotificationPreferences>) => {
  return await apiService.put('/notifications/preferences', data);
};

// Constants
export const NOTIFICATION_TYPES = {
  SMS: {
    label: 'SMS',
    icon: 'phone',
    maxLength: 160,
    description: 'Text message to mobile number',
  },
  EMAIL: { label: 'Email', icon: 'mail', maxLength: null, description: 'Email to email address' },
  PUSH: { label: 'Push', icon: 'bell', maxLength: 120, description: 'Push notification to device' },
  IN_APP: {
    label: 'In-App',
    icon: 'app',
    maxLength: 500,
    description: 'Notification within application',
  },
} as const;

export const TEMPLATE_CATEGORIES = {
  AUTHENTICATION: {
    label: 'Authentication',
    color: 'blue',
    description: 'Login, OTP, password reset',
  },
  MARKETING: {
    label: 'Marketing',
    color: 'green',
    description: 'Promotional campaigns and offers',
  },
  TRANSACTIONAL: {
    label: 'Transactional',
    color: 'orange',
    description: 'Order confirmations, receipts',
  },
  SYSTEM: { label: 'System', color: 'gray', description: 'System alerts and maintenance' },
} as const;

export const PRIORITY_LEVELS = {
  LOW: { label: 'Low', color: 'gray', description: 'Non-urgent notifications' },
  NORMAL: { label: 'Normal', color: 'blue', description: 'Standard priority' },
  HIGH: { label: 'High', color: 'orange', description: 'Important notifications' },
  URGENT: { label: 'Urgent', color: 'red', description: 'Critical notifications' },
} as const;

export const NOTIFICATION_STATUS = {
  PENDING: { label: 'Pending', color: 'yellow', description: 'Queued for sending' },
  SENT: { label: 'Sent', color: 'blue', description: 'Sent to provider' },
  DELIVERED: { label: 'Delivered', color: 'green', description: 'Successfully delivered' },
  FAILED: { label: 'Failed', color: 'red', description: 'Delivery failed' },
  CANCELLED: { label: 'Cancelled', color: 'gray', description: 'Cancelled before sending' },
} as const;

// Utility functions
export const extractVariablesFromTemplate = (template: string): string[] => {
  const regex = /\{\{([^}]+)\}\}/g;
  const variables: string[] = [];
  let match;

  while ((match = regex.exec(template)) !== null) {
    if (!variables.includes(match[1])) {
      variables.push(match[1]);
    }
  }

  return variables;
};

export const renderTemplate = (template: string, data: Record<string, unknown>): string => {
  return template.replace(/\{\{([^}]+)\}\}/g, (match, variable) => {
    const value = data[variable];
    if (value === null || value === undefined) {
      return match;
    }
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      return String(value);
    }
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return match;
  });
};

export const getStatusColor = (status: Notification['status']): string => {
  return NOTIFICATION_STATUS[status]?.color || 'gray';
};

export const getPriorityColor = (priority: Notification['priority']): string => {
  return PRIORITY_LEVELS[priority]?.color || 'gray';
};
