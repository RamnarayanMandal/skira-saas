/**
 * Enhanced Authentication Service
 * Handles session management, device management, and advanced security features
 */

import { apiService } from './api';

// Types
export interface Session {
  id: string;
  deviceInfo: {
    userAgent: string;
    browser: string;
    os: string;
    device: string;
  };
  location: {
    ip: string;
    country: string;
    city: string;
  };
  createdAt: string;
  lastActiveAt: string;
  isCurrent: boolean;
}

export interface Device {
  id: string;
  name: string;
  type: 'desktop' | 'mobile' | 'tablet';
  browser: string;
  os: string;
  trusted: boolean;
  lastUsed: string;
  location: string;
}

export interface SecurityStats {
  activeSessions: number;
  trustedDevices: number;
  recentLoginAttempts: number;
  suspiciousActivity: number;
  lastPasswordChange?: string;
}

// Session Management
export const getUserSessions = async () => {
  return await apiService.get('/auth-enhanced/sessions');
};

export const deleteSession = async (sessionId: string) => {
  return await apiService.delete(`/auth-enhanced/sessions/${sessionId}`);
};

export const revokeAllSessions = async () => {
  return await apiService.post('/auth-enhanced/sessions/revoke-all');
};

// Device Management
export const getTrustedDevices = async () => {
  return await apiService.get('/auth-enhanced/devices');
};

export const trustDevice = async (deviceId: string) => {
  return await apiService.post(`/auth-enhanced/devices/${deviceId}/trust`);
};

export const removeDevice = async (deviceId: string) => {
  return await apiService.delete(`/auth-enhanced/devices/${deviceId}`);
};

// Security Features
export const performSecurityCheck = async () => {
  return await apiService.post('/auth-enhanced/security/check');
};

export const getSecurityStats = async (): Promise<SecurityStats> => {
  const response = await apiService.get('/auth-enhanced/security/stats');
  return response.data as SecurityStats;
};

// Utility functions
export const formatDeviceInfo = (device: Device) => {
  return `${device.browser} on ${device.os}`;
};

export const getDeviceIcon = (type: string) => {
  switch (type) {
    case 'mobile':
      return '📱';
    case 'tablet':
      return '📟';
    case 'desktop':
    default:
      return '💻';
  }
};

export const formatLastUsed = (date: string) => {
  const now = new Date();
  const lastUsed = new Date(date);
  const diffInMinutes = Math.floor((now.getTime() - lastUsed.getTime()) / (1000 * 60));

  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
  return `${Math.floor(diffInMinutes / 1440)}d ago`;
};

export default {
  getUserSessions,
  deleteSession,
  revokeAllSessions,
  getTrustedDevices,
  trustDevice,
  removeDevice,
  performSecurityCheck,
  getSecurityStats,
  formatDeviceInfo,
  getDeviceIcon,
  formatLastUsed,
};
