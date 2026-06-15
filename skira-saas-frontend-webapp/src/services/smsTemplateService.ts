/**
 * SMS Templates Service
 * Handles SMS template management, sending, and analytics
 */
import { apiService } from './api/apiService';
// Types
export interface SMSTemplate {
  id: string;
  name: string;
  content: string;
  variables: string[];
  category:
    | 'AUTH'
    | 'SUPPORT'
    | 'SYSTEM'
    | 'TRANSACTIONAL'
    | 'verification'
    | 'notification'
    | 'marketing'
    | 'alert'
    | 'reminder';
  status?: 'active' | 'inactive' | 'draft';
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  usage?: {
    totalSent: number;
    sentThisMonth: number;
    deliveryRate: number;
    lastUsed?: string;
  };
  organizationId?: string;
  msg91TemplateId: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}

export interface SMSSendRequest {
  templateId: string;
  mobileNumber: string;
  variables: Record<string, string>;
  priority?: 'low' | 'normal' | 'high';
  scheduledAt?: string;
}

export interface OTPSendRequest {
  mobileNumber: string;
  purpose: 'login' | 'verification' | 'password-reset' | 'two-factor';
  template?: string;
}

export interface SMSTemplateStats {
  templateId: string;
  totalSent: number;
  delivered: number;
  failed: number;
  pending: number;
  deliveryRate: number;
  averageDeliveryTime: number;
  sentByDay: Array<{
    date: string;
    sent: number;
    delivered: number;
    failed: number;
  }>;
  topCountries: Array<{
    country: string;
    sent: number;
    deliveryRate: number;
  }>;
}

export interface CreateSMSTemplate {
  name: string;
  content: string;
  variables: string[];
  category: SMSTemplate['category'];
  msg91TemplateId: string; // Add this required field
}

export interface UpdateSMSTemplate {
  name?: string;
  content?: string;
  variables?: string[];
  category?: SMSTemplate['category'];
  status?: SMSTemplate['status'];
  msg91TemplateId?: string; // Add this optional field
}

// SMS Template Management - Using apiService
export const getSMSTemplates = async (
  page: number = 1,
  limit: number = 10
): Promise<PaginatedResponse<SMSTemplate>> => {
  console.log('Fetching SMS templates with:', { page, limit });

  const response = await apiService.get<SMSTemplate[]>(
    `/sms-templates?page=${page}&limit=${limit}`
  );

  console.log('SMS Templates API Response:', response);

  if (response.success && response.data && Array.isArray(response.data)) {
    // Transform the API response to match PaginatedResponse structure
    const result = {
      data: response.data,
      pagination: {
        page: page,
        limit: limit,
        total: response.data.length,
        totalPages: Math.ceil(response.data.length / limit),
        hasNext: response.data.length === limit,
        hasPrev: page > 1,
      },
    };

    console.log('Transformed SMS Templates Result:', result);
    return result;
  }

  console.error('SMS Templates API Error:', response);
  throw new Error(response.message || 'Failed to fetch SMS templates');
};

export const createSMSTemplate = async (template: CreateSMSTemplate): Promise<SMSTemplate> => {
  try {
    const response = await apiService.post<SMSTemplate>('/sms-templates', template);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to create SMS template');
  } catch (error) {
    console.error('Error creating SMS template:', error);
    throw error;
  }
};

export const updateSMSTemplate = async (
  templateId: string,
  updates: UpdateSMSTemplate
): Promise<SMSTemplate> => {
  try {
    const response = await apiService.put<SMSTemplate>(`/sms-templates/${templateId}`, updates);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to update SMS template');
  } catch (error) {
    console.error('Error updating SMS template:', error);
    throw error;
  }
};

export const deleteSMSTemplate = async (templateId: string) => {
  try {
    const response = await apiService.delete<SMSTemplate>(`/sms-templates/${templateId}`);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to delete SMS template');
  } catch (error) {
    console.error('Error deleting SMS template:', error);
    throw error;
  }
};

export const getSMSTemplateStats = async (templateId: string): Promise<SMSTemplateStats> => {
  try {
    const response = await apiService.get<SMSTemplateStats>(`/sms-templates/${templateId}/stats`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to fetch SMS template stats');
  } catch (error) {
    console.error('Error fetching SMS template stats:', error);
    throw error;
  }
};

// Utility functions
export const extractVariables = (content: string): string[] => {
  const variableRegex = /\{\{(\w+)\}\}/g;
  const variables: string[] = [];
  let match;

  while ((match = variableRegex.exec(content)) !== null) {
    if (!variables.includes(match[1])) {
      variables.push(match[1]);
    }
  }

  return variables;
};

export const getCategoryIcon = (category: SMSTemplate['category']): string => {
  const icons: Record<string, string> = {
    AUTH: '🔐',
    SUPPORT: '🛠️',
    SYSTEM: '⚙️',
    TRANSACTIONAL: '💰',
    notification: '🔔',
    verification: '🔐',
    marketing: '📢',
    alert: '⚠️',
    reminder: '⏰',
  };
  return icons[category] || '📱';
};

export const getStatusColor = (status?: SMSTemplate['status']): string => {
  if (!status) return 'bg-muted text-foreground';

  const colors: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-muted text-foreground',
    draft: 'bg-yellow-100 text-yellow-800',
  };
  return colors[status] || 'bg-muted text-foreground';
};

export const formatDeliveryRate = (rate: number): string => {
  return `${(rate * 100).toFixed(1)}%`;
};

export const previewMessage = (content: string, variables: Record<string, string>): string => {
  let preview = content;

  // Replace variables with their values
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    preview = preview.replace(regex, value);
  });

  // Replace any remaining variables with placeholder text
  const remainingVariables = extractVariables(preview);
  remainingVariables.forEach(variable => {
    const regex = new RegExp(`\\{\\{${variable}\\}\\}`, 'g');
    preview = preview.replace(regex, `{${variable}}`);
  });

  return preview;
};

// SMS Sending functions
export const sendTemplateMessage = async (
  request: SMSSendRequest
): Promise<{ success: boolean; messageId?: string; error?: string }> => {
  try {
    const response = await apiService.post<{ messageId: string }>('/sms/send', request);
    if (response.success && response.data) {
      return { success: true, messageId: response.data.messageId };
    }
    return { success: false, error: response.message || 'Failed to send SMS' };
  } catch (error) {
    console.error('Error sending SMS:', error);
    return { success: false, error: 'Network error occurred' };
  }
};

export const sendOTP = async (
  request: OTPSendRequest
): Promise<{ success: boolean; otpId?: string; error?: string }> => {
  try {
    const response = await apiService.post<{ otpId: string }>('/sms/otp/send', request);
    if (response.success && response.data) {
      return { success: true, otpId: response.data.otpId };
    }
    return { success: false, error: response.message || 'Failed to send OTP' };
  } catch (error) {
    console.error('Error sending OTP:', error);
    return { success: false, error: 'Network error occurred' };
  }
};
