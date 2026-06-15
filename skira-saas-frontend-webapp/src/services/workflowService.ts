/**
 * Workflow Service
 * Handles workflow automation, actions, and trigger management
 */

import { apiService } from './api';

export interface WorkflowAction {
  id: string;
  name: string;
  description: string;
  trigger: WorkflowTrigger;
  actions: ActionStep[];
  status: 'ACTIVE' | 'INACTIVE' | 'PAUSED';
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  lastExecuted?: string;
  executionCount: number;
  successRate: number;
  isActive: boolean;
}

export interface WorkflowTrigger {
  type: TriggerType;
  event: string;
  conditions?: TriggerCondition[];
  schedule?: ScheduleConfig;
}

export interface ActionStep {
  id: string;
  type: ActionType;
  name: string;
  config: Record<string, unknown>;
  order: number;
  isEnabled: boolean;
}

export interface TriggerCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'starts_with';
  value: unknown;
}

export interface ScheduleConfig {
  frequency: 'ONCE' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
  interval?: number;
  cronExpression?: string;
  timezone?: string;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  triggeredBy: string;
  triggeredAt: string;
  completedAt?: string;
  duration?: number;
  errorMessage?: string;
  executionLogs: ExecutionLog[];
}

export interface ExecutionLog {
  id: string;
  stepId: string;
  stepName: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'SKIPPED';
  startedAt: string;
  completedAt?: string;
  output?: unknown;
  errorMessage?: string;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  trigger: WorkflowTrigger;
  actions: ActionStep[];
  isPopular: boolean;
}

export type TriggerType =
  | 'EVENT' // API events (payment.completed, user.created, etc.)
  | 'WEBHOOK' // External webhook triggers
  | 'SCHEDULE' // Time-based triggers
  | 'MANUAL'; // Manual execution

export type ActionType =
  | 'EMAIL' // Send email notification
  | 'SMS' // Send SMS notification
  | 'WEBHOOK' // Call external webhook
  | 'API_CALL' // Make HTTP request
  | 'DATABASE'; // Database operations

// Get all workflows for organization
export const getWorkflows = async (params?: {
  page?: number;
  limit?: number;
  status?: WorkflowAction['status'];
  search?: string;
}) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.status) queryParams.append('status', params.status);
  if (params?.search) queryParams.append('search', params.search);

  return await apiService.get(`/workflows?${queryParams.toString()}`);
};

// Get specific workflow
export const getWorkflow = async (id: string) => {
  return await apiService.get(`/workflows/${id}`);
};

// Create new workflow
export const createWorkflow = async (data: {
  name: string;
  description: string;
  trigger: WorkflowTrigger;
  actions: Omit<ActionStep, 'id'>[];
}) => {
  return await apiService.post('/workflows', data);
};

// Update workflow
export const updateWorkflow = async (id: string, data: Partial<WorkflowAction>) => {
  return await apiService.put(`/workflows/${id}`, data);
};

// Delete workflow
export const deleteWorkflow = async (id: string) => {
  return await apiService.delete(`/workflows/${id}`);
};

// Duplicate workflow
export const duplicateWorkflow = async (id: string, name?: string) => {
  return await apiService.post(`/workflows/${id}/duplicate`, { name });
};

// Execute workflow manually
export const executeWorkflow = async (id: string, payload?: Record<string, unknown>) => {
  return await apiService.post(`/workflows/${id}/execute`, { payload });
};

// Update workflow status
export const updateWorkflowStatus = async (id: string, status: WorkflowAction['status']) => {
  return await apiService.patch(`/workflows/${id}/status`, { status });
};

// Get workflow executions
export const getWorkflowExecutions = async (
  id: string,
  params?: {
    page?: number;
    limit?: number;
    status?: WorkflowExecution['status'];
  }
) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.status) queryParams.append('status', params.status);

  return await apiService.get(`/workflows/${id}/executions?${queryParams.toString()}`);
};

// Get all workflow executions across all workflows
export const getAllWorkflowExecutions = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
}) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.status) queryParams.append('status', params.status);

  return await apiService.get(`/workflows/executions?${queryParams.toString()}`);
};

// Get workflow analytics
export const getWorkflowAnalytics = async (id: string, timeRange: string = '30d') => {
  return await apiService.get(`/workflows/${id}/analytics?timeRange=${timeRange}`);
};

// Get workflow templates
export const getWorkflowTemplates = async (params?: {
  category?: string;
  tags?: string[];
  popular?: boolean;
}) => {
  const queryParams = new URLSearchParams();
  if (params?.category) queryParams.append('category', params.category);
  if (params?.tags) params.tags.forEach(tag => queryParams.append('tags', tag));
  if (params?.popular) queryParams.append('popular', params.popular.toString());

  return await apiService.get(`/workflow-templates?${queryParams.toString()}`);
};

// Create workflow from template
export const createWorkflowFromTemplate = async (
  templateId: string,
  data: {
    name: string;
    description?: string;
    customizations?: Record<string, unknown>;
  }
) => {
  return await apiService.post(`/workflow-templates/${templateId}/create`, data);
};

// Available trigger events
export const TRIGGER_EVENTS = {
  // Authentication events
  'auth.login': 'User Login',
  'auth.logout': 'User Logout',
  'auth.register': 'User Registration',
  'auth.password_reset': 'Password Reset',
  'auth.email_verified': 'Email Verified',

  // Organization events
  'organization.created': 'Organization Created',
  'organization.updated': 'Organization Updated',
  'organization.member_added': 'Member Added',
  'organization.member_removed': 'Member Removed',

  // API Key events
  'api_key.created': 'API Key Created',
  'api_key.deleted': 'API Key Deleted',
  'api_key.rate_limit_exceeded': 'Rate Limit Exceeded',
  'api_key.usage_threshold': 'Usage Threshold Reached',

  // Webhook events
  'webhook.created': 'Webhook Created',
  'webhook.failed': 'Webhook Delivery Failed',
  'webhook.success': 'Webhook Delivered',

  // Notification events
  'notification.sent': 'Notification Sent',
  'notification.failed': 'Notification Failed',
  'notification.bounced': 'Email Bounced',

  // Security events
  'security.suspicious_activity': 'Suspicious Activity',
  'security.login_failed': 'Failed Login Attempt',
  'security.ip_blocked': 'IP Address Blocked',

  // System events
  'system.maintenance': 'System Maintenance',
  'system.downtime': 'System Downtime',
  'system.backup_completed': 'Backup Completed',
} as const;

// Available action types with configurations
export const ACTION_TYPES = {
  EMAIL: {
    name: 'Send Email',
    description: 'Send an email notification',
    icon: '📧',
    requiredFields: ['to', 'subject', 'body'],
    optionalFields: ['cc', 'bcc', 'attachments', 'template'],
  },
  SMS: {
    name: 'Send SMS',
    description: 'Send an SMS message',
    icon: '💬',
    requiredFields: ['to', 'message'],
    optionalFields: ['sender_id'],
  },
  WEBHOOK: {
    name: 'Call Webhook',
    description: 'Call an external webhook',
    icon: '🔗',
    requiredFields: ['url', 'payload'],
    optionalFields: ['headers', 'method', 'retry_count'],
  },
  API_CALL: {
    name: 'API Call',
    description: 'Make an HTTP request to external API',
    icon: '🌐',
    requiredFields: ['url', 'method'],
    optionalFields: ['headers', 'body', 'timeout', 'retry_count'],
  },
  DATABASE: {
    name: 'Database Operation',
    description: 'Perform database operations',
    icon: '🗄️',
    requiredFields: ['operation', 'table'],
    optionalFields: ['data', 'conditions', 'limit'],
  },
} as const;
