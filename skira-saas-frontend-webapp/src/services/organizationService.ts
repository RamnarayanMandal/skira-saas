/**
 * Organization Service
 * Handles organization management, members, projects, and analytics
 */

import { apiService } from './api';

// Organization Management
export interface Organization {
  id: string;
  name: string;
  slug: string;
  industry: string;
  teamSize: string;
  website?: string;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
  projectCount: number;
  ownerId: string;
}

export interface OrganizationMember {
  id: string;
  userId: string;
  organizationId: string;
  role: 'OWNER' | 'ADMIN' | 'DEVELOPER' | 'MEMBER' | 'BILLING' | 'VIEWER';
  permissions: string[];
  joinedAt: string;
  invitedBy?: string;
  status: 'ACTIVE' | 'INVITED' | 'SUSPENDED';
  user: {
    id: string;
    fullName: string;
    email: string;
    mobileNumber?: string;
  };
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  environment: 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION' | 'TESTING';
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  apiKeyCount: number;
}

export interface OrganizationAnalytics {
  totalApiCalls: number;
  totalMembers: number;
  totalProjects: number;
  totalApiKeys: number;
  usageByDay: Array<{
    date: string;
    requests: number;
    errors: number;
  }>;
  topEndpoints: Array<{
    endpoint: string;
    count: number;
  }>;
  memberActivity: Array<{
    userId: string;
    fullName: string;
    lastActive: string;
    requestCount: number;
  }>;
}

export interface InviteData {
  email: string;
  role: OrganizationMember['role'];
  permissions?: string[];
}

export interface OrganizationInvitation {
  id: string;
  email: string;
  role: OrganizationMember['role'];
  organizationId: string;
  inviter?: {
    id: string;
    fullName: string;
    email: string;
  };
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';
  createdAt: string;
  expiresAt: string;
}

// Get all organizations for current user
export const getOrganizations = async () => {
  return await apiService.get('/organizations');
};

// Get specific organization
export const getOrganization = async (id: string) => {
  return await apiService.get(`/organizations/${id}`);
};

// Create new organization
export const createOrganization = async (data: {
  name: string;
  slug: string;
  industry: string;
  teamSize: string;
  website?: string;
}) => {
  return await apiService.post('/organizations', data);
};

// Update organization
export const updateOrganization = async (id: string, data: Partial<Organization>) => {
  return await apiService.put(`/organizations/${id}`, data);
};

// Delete organization
export const deleteOrganization = async (id: string) => {
  return await apiService.delete(`/organizations/${id}`);
};

// Member Management
export const getOrganizationMembers = async (
  id: string,
  params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
  }
) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.search) queryParams.append('search', params.search);
  if (params?.role) queryParams.append('role', params.role);

  return await apiService.get(`/organizations/${id}/members?${queryParams.toString()}`);
};

// Invite member to organization
export const inviteOrganizationMember = async (id: string, data: InviteData) => {
  return await apiService.post(`/organizations/${id}/members/invite`, data);
};

// Update member role/permissions
export const updateOrganizationMember = async (
  orgId: string,
  memberId: string,
  data: {
    role?: OrganizationMember['role'];
    permissions?: string[];
  }
) => {
  return await apiService.put(`/organizations/${orgId}/members/${memberId}`, data);
};

// Remove member from organization
export const removeOrganizationMember = async (orgId: string, memberId: string) => {
  return await apiService.delete(`/organizations/${orgId}/members/${memberId}`);
};

// Resend invitation
export const resendInvitation = async (orgId: string, memberId: string) => {
  return await apiService.post(`/organizations/${orgId}/members/${memberId}/resend-invitation`);
};

// Get organization invitations
export const getOrganizationInvitations = async (
  id: string,
  params?: {
    page?: number;
    limit?: number;
    status?: string;
  }
) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.status) queryParams.append('status', params.status);

  return await apiService.get(`/organizations/${id}/invitations?${queryParams.toString()}`);
};

// Project Management
export const getOrganizationProjects = async (
  id: string,
  params?: {
    page?: number;
    limit?: number;
    environment?: string;
  }
) => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.environment) queryParams.append('environment', params.environment);

  return await apiService.get(`/organizations/${id}/projects?${queryParams.toString()}`);
};

// Create project
export const createProject = async (
  orgId: string,
  data: {
    name: string;
    description?: string;
    environment: Project['environment'];
  }
) => {
  return await apiService.post(`/organizations/${orgId}/projects`, data);
};

// Update project
export const updateProject = async (projectId: string, data: Partial<Project>) => {
  return await apiService.put(`/projects/${projectId}`, data);
};

// Delete project
export const deleteProject = async (projectId: string) => {
  return await apiService.delete(`/projects/${projectId}`);
};

// Analytics
export const getOrganizationAnalytics = async (id: string, timeRange: string = '30d') => {
  return await apiService.get(`/organizations/${id}/analytics?timeRange=${timeRange}`);
};

// User Roles and Permissions
export const USER_ROLES = {
  OWNER: {
    label: 'Owner',
    description: 'Full organization control',
    permissions: ['*'],
  },
  ADMIN: {
    label: 'Admin',
    description: 'Administrative functions and member management',
    permissions: ['read', 'write', 'manage_members', 'manage_projects', 'manage_api_keys'],
  },
  DEVELOPER: {
    label: 'Developer',
    description: 'API key creation and project management',
    permissions: ['read', 'write', 'create_api_keys', 'manage_projects'],
  },
  MEMBER: {
    label: 'Member',
    description: 'Basic organization access',
    permissions: ['read'],
  },
  BILLING: {
    label: 'Billing',
    description: 'Billing and analytics access',
    permissions: ['read', 'view_billing', 'view_analytics'],
  },
  VIEWER: {
    label: 'Viewer',
    description: 'Read-only access',
    permissions: ['read'],
  },
} as const;
