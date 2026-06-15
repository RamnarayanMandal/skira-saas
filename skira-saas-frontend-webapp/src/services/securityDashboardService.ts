/**
 * Security Dashboard Service
 * Handles security monitoring, alerts, and IP management
 */

import { apiService } from './api/apiService';
import { API_ENDPOINTS } from './api/apiConfig';

export interface SecurityDashboard {
  totalAlerts: number;
  criticalAlerts: number;
  warningAlerts: number;
  infoAlerts: number;
  recentEvents: SecurityEvent[];
  threatLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  lastUpdated: string;
}

export interface SecurityAlert {
  id: string;
  type: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  description: string;
  source: string;
  timestamp: string;
  acknowledged: boolean;
  resolved: boolean;
}

export interface SecurityEvent {
  id: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  source: string;
  timestamp: string;
  metadata: Record<string, unknown>;
}

export interface IPAddress {
  ip: string;
  status: 'ALLOWED' | 'BLOCKED' | 'MONITORED';
  reason?: string;
  blockedAt?: string;
  blockedBy?: string;
  country?: string;
  city?: string;
  isp?: string;
  threatScore?: number;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
  success: boolean;
  metadata: Record<string, unknown>;
}

// Security Dashboard functions
export const getSecurityDashboard = async (): Promise<SecurityDashboard> => {
  const response = await apiService.get(API_ENDPOINTS.SECURITY_DASHBOARD.DASHBOARD);
  return response.data as SecurityDashboard;
};

export const getSecurityAlerts = async (params?: {
  type?: 'CRITICAL' | 'WARNING' | 'INFO';
  acknowledged?: boolean;
  resolved?: boolean;
  limit?: number;
  page?: number;
}): Promise<SecurityAlert[]> => {
  const queryParams = new URLSearchParams();
  if (params?.type) queryParams.append('type', params.type);
  if (params?.acknowledged !== undefined)
    queryParams.append('acknowledged', params.acknowledged.toString());
  if (params?.resolved !== undefined) queryParams.append('resolved', params.resolved.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.page) queryParams.append('page', params.page.toString());

  const url = `${API_ENDPOINTS.SECURITY_DASHBOARD.ALERTS}?${queryParams.toString()}`;
  const response = await apiService.get(url);
  return response.data as SecurityAlert[];
};

export const acknowledgeAlert = async (alertId: string): Promise<void> => {
  await apiService.post(`${API_ENDPOINTS.SECURITY_DASHBOARD.ALERTS}/${alertId}/acknowledge`);
};

export const resolveAlert = async (alertId: string): Promise<void> => {
  await apiService.post(`${API_ENDPOINTS.SECURITY_DASHBOARD.ALERTS}/${alertId}/resolve`);
};

// IP Management functions
export const getIPManagement = async (): Promise<IPAddress[]> => {
  const response = await apiService.get(API_ENDPOINTS.IP_MANAGEMENT.LIST);
  return response.data as IPAddress[];
};

export const blockIPAddress = async (request: {
  ipAddress: string;
  reason: string;
  duration?: string;
}): Promise<void> => {
  await apiService.post(API_ENDPOINTS.IP_MANAGEMENT.BLOCK, request);
};

export const unblockIPAddress = async (ipAddress: string): Promise<void> => {
  await apiService.post(API_ENDPOINTS.IP_MANAGEMENT.UNBLOCK, { ipAddress });
};

// Audit Logs functions
export const getAuditLogs = async (params?: {
  userId?: string;
  action?: string;
  resource?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  page?: number;
}): Promise<AuditLog[]> => {
  const queryParams = new URLSearchParams();
  if (params?.userId) queryParams.append('userId', params.userId);
  if (params?.action) queryParams.append('action', params.action);
  if (params?.resource) queryParams.append('resource', params.resource);
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.page) queryParams.append('page', params.page.toString());

  const url = `${API_ENDPOINTS.AUDIT_LOGS.LIST}?${queryParams.toString()}`;
  const response = await apiService.get(url);
  return response.data as AuditLog[];
};

// Security Events functions
export const getSecurityEvents = async (params?: {
  type?: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  startDate?: string;
  endDate?: string;
  limit?: number;
  page?: number;
}): Promise<SecurityEvent[]> => {
  const queryParams = new URLSearchParams();
  if (params?.type) queryParams.append('type', params.type);
  if (params?.severity) queryParams.append('severity', params.severity);
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.page) queryParams.append('page', params.page.toString());

  const url = `${API_ENDPOINTS.SECURITY.EVENTS}?${queryParams.toString()}`;
  const response = await apiService.get(url);
  return response.data as SecurityEvent[];
};
