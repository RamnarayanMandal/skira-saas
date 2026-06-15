import { Request } from 'express';
import * as crypto from 'crypto';
import { prisma } from '../../../lib/prisma';
import { authLogger } from '../../../lib/logger';

export type DeviceType = 'MOBILE' | 'DESKTOP' | 'TABLET';

export interface DeviceInfo {
  id: string;
  userId: string;
  deviceFingerprint: string;
  deviceName: string;
  deviceType: DeviceType;
  browser: string;
  os: string;
  ipAddress: string;
  userAgent: string;
  lastSeen: Date;
  isActive: boolean;
  isTrusted: boolean;
  location?: {
    country?: string;
    city?: string;
    latitude?: number;
    longitude?: number;
  };
}

export interface SessionData {
  id: string;
  userId: string;
  deviceId: string;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
  lastActivity: Date;
  expiresAt: Date;
  isActive: boolean;
}

// In-memory stores for demo purposes (in production, these would be in database)
const deviceStore = new Map<string, DeviceInfo>();
const sessionStore = new Map<string, SessionData>();

class EnhancedAuthService {
  /**
   * Generate device fingerprint from request
   */
  generateDeviceFingerprint(req: Request): string {
    const userAgent = req.headers['user-agent'] || '';
    const acceptLanguage = req.headers['accept-language'] || '';
    const acceptEncoding = req.headers['accept-encoding'] || '';
    const connection = req.headers.connection || '';

    const fingerprint = crypto
      .createHash('sha256')
      .update(`${userAgent}${acceptLanguage}${acceptEncoding}${connection}`)
      .digest('hex');

    return fingerprint.substring(0, 32);
  }

  /**
   * Parse device information from user agent
   */
  parseDeviceInfo(userAgent: string): {
    deviceType: DeviceType;
    browser: string;
    os: string;
  } {
    const ua = userAgent.toLowerCase();

    // Device type detection
    let deviceType: DeviceType = 'DESKTOP';
    if (/mobile|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua)) {
      deviceType = 'MOBILE';
    } else if (/ipad|tablet|kindle|playbook|silk/i.test(ua)) {
      deviceType = 'TABLET';
    }

    // Browser detection
    let browser = 'Unknown';
    if (ua.includes('chrome')) {
      browser = 'Chrome';
    } else if (ua.includes('firefox')) {
      browser = 'Firefox';
    } else if (ua.includes('safari')) {
      browser = 'Safari';
    } else if (ua.includes('edge')) {
      browser = 'Edge';
    } else if (ua.includes('opera')) {
      browser = 'Opera';
    }

    // OS detection
    let os = 'Unknown';
    if (ua.includes('windows')) {
      os = 'Windows';
    } else if (ua.includes('mac')) {
      os = 'macOS';
    } else if (ua.includes('linux')) {
      os = 'Linux';
    } else if (ua.includes('android')) {
      os = 'Android';
    } else if (ua.includes('ios') || ua.includes('iphone') || ua.includes('ipad')) {
      os = 'iOS';
    }

    return { deviceType, browser, os };
  }

  /**
   * Track device and create session
   */
  async trackDeviceAndSession(
    userId: string,
    req: Request,
    tokenExpiry: Date,
  ): Promise<{ deviceId: string; sessionId: string }> {
    try {
      const deviceFingerprint = this.generateDeviceFingerprint(req);
      const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'] || '';
      const deviceInfo = this.parseDeviceInfo(userAgent);

      // Check if device exists in our store
      let device = Array.from(deviceStore.values()).find(
        d => d.userId === userId && d.deviceFingerprint === deviceFingerprint,
      );

      if (!device) {
      // Create new device
        const deviceId = crypto.randomUUID();
        device = {
          id: deviceId,
          userId,
          deviceFingerprint: deviceFingerprint,
          deviceName: `${deviceInfo.browser} on ${deviceInfo.os}`,
          deviceType: deviceInfo.deviceType,
          browser: deviceInfo.browser,
          os: deviceInfo.os,
          ipAddress,
          userAgent,
          isActive: true,
          isTrusted: false, // Require manual verification for new devices
          lastSeen: new Date(),
        };

        deviceStore.set(deviceId, device);

        // Notify user of new device login
        await this.notifyNewDeviceLogin(userId, device);
      } else {
      // Update existing device
        device.lastSeen = new Date();
        device.ipAddress = ipAddress;
        device.isActive = true;
        deviceStore.set(device.id, device);
      }

      // Create session
      const sessionId = crypto.randomUUID();
      const session: SessionData = {
        id: sessionId,
        userId,
        deviceId: device.id,
        ipAddress,
        userAgent,
        createdAt: new Date(),
        lastActivity: new Date(),
        expiresAt: tokenExpiry,
        isActive: true,
      };

      sessionStore.set(sessionId, session);

      return {
        deviceId: device.id,
        sessionId: session.id,
      };
    } catch (error) {
      authLogger.error('Failed to track device and session', {
        userId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  /**
   * Detect suspicious activity
   */
  async detectSuspiciousActivity(
    userId: string,
    req: Request,
  ): Promise<{ isSuspicious: boolean; reasons: string[] }> {
    const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || '';
    const reasons: string[] = [];

    // Get user's recent sessions
    const userSessions = Array.from(sessionStore.values()).filter(
      s => s.userId === userId && s.createdAt > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    );

    // Check for unusual IP address
    const knownIPs = Array.from(new Set(userSessions.map(s => s.ipAddress)));
    if (!knownIPs.includes(ipAddress)) {
      reasons.push('New IP address');
    }

    // Check for unusual user agent
    const userDevices = Array.from(deviceStore.values()).filter(d => d.userId === userId);
    const knownUserAgents = userDevices.map(d => d.userAgent);
    if (!knownUserAgents.includes(userAgent)) {
      reasons.push('New device/browser');
    }

    // Check for rapid login attempts
    const recentLogins = userSessions.filter(
      s => s.createdAt > new Date(Date.now() - 60 * 60 * 1000),
    ).length;

    if (recentLogins > 5) {
      reasons.push('Multiple login attempts');
    }

    // Check for concurrent sessions from different locations
    const activeSessions = userSessions.filter(s => s.isActive && s.expiresAt > new Date());
    const activeIPs = Array.from(new Set(activeSessions.map(s => s.ipAddress)));

    if (activeIPs.length > 3) {
      reasons.push('Multiple active sessions');
    }

    return {
      isSuspicious: reasons.length > 0,
      reasons,
    };
  }

  /**
   * Notify user of new device login
   */
  private async notifyNewDeviceLogin(userId: string, device: DeviceInfo): Promise<void> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (user) {
        // You can integrate with your notification service here
        authLogger.info('New device login detected', {
          userId: user.id,
          mobile: user.mobile || undefined,
          ipAddress: device.ipAddress,
        });

        // Example: Send SMS/Email notification
        // await notificationService.sendSecurity({
        //   to: user.mobile,
        //   type: 'new_device_login',
        //   data: {
        //     deviceName: device.deviceName,
        //     location: device.ipAddress,
        //     time: new Date().toLocaleString()
        //   }
        // });
      }
    } catch (error) {
      authLogger.error('Failed to notify new device login', { error });
    }
  }

  /**
   * Get user sessions
   */
  async getUserSessions(userId: string): Promise<SessionData[]> {
    try {
      const sessions = Array.from(sessionStore.values()).filter(
        s => s.userId === userId && s.isActive && s.expiresAt > new Date(),
      );

      return sessions.sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime());
    } catch (error) {
      authLogger.error('Failed to get user sessions', { userId, error });
      throw error;
    }
  }

  /**
   * Revoke session
   */
  async revokeSession(userId: string, sessionId: string): Promise<boolean> {
    try {
      const session = sessionStore.get(sessionId);
      if (session && session.userId === userId) {
        session.isActive = false;
        sessionStore.set(sessionId, session);
        return true;
      }
      return false;
    } catch (error) {
      authLogger.error('Failed to revoke session', { error });
      return false;
    }
  }

  /**
   * Revoke all sessions except current
   */
  async revokeAllOtherSessions(userId: string, currentSessionId: string): Promise<number> {
    try {
      let revokedCount = 0;
      for (const [sessionId, session] of Array.from(sessionStore.entries())) {
        if (session.userId === userId && sessionId !== currentSessionId && session.isActive) {
          session.isActive = false;
          sessionStore.set(sessionId, session);
          revokedCount++;
        }
      }
      return revokedCount;
    } catch (error) {
      authLogger.error('Failed to revoke sessions', { error });
      return 0;
    }
  }

  /**
   * Trust a device
   */
  async trustDevice(userId: string, deviceId: string): Promise<boolean> {
    try {
      const device = deviceStore.get(deviceId);
      if (device && device.userId === userId) {
        device.isTrusted = true;
        deviceStore.set(deviceId, device);
        return true;
      }
      return false;
    } catch (error) {
      authLogger.error('Failed to trust device', { error });
      return false;
    }
  }

  /**
   * Remove device
   */
  async removeDevice(userId: string, deviceId: string): Promise<boolean> {
    try {
      const device = deviceStore.get(deviceId);
      if (device && device.userId === userId) {
        // Revoke all sessions for this device
        for (const [sessionId, session] of Array.from(sessionStore.entries())) {
          if (session.userId === userId && session.deviceId === deviceId && session.isActive) {
            session.isActive = false;
            sessionStore.set(sessionId, session);
          }
        }

        // Mark device as inactive
        device.isActive = false;
        deviceStore.set(deviceId, device);
        return true;
      }
      return false;
    } catch (error) {
      authLogger.error('Failed to remove device', { error });
      return false;
    }
  }

  /**
   * Clean up expired sessions
   */
  async cleanupExpiredSessions(): Promise<void> {
    try {
      const now = new Date();
      for (const [sessionId, session] of Array.from(sessionStore.entries())) {
        if (session.expiresAt < now && session.isActive) {
          session.isActive = false;
          sessionStore.set(sessionId, session);
        }
      }
    } catch (error) {
      authLogger.error('Failed to cleanup expired sessions', { error });
    }
  }

  /**
   * Get user devices
   */
  async getUserDevices(userId: string): Promise<DeviceInfo[]> {
    try {
      const devices = Array.from(deviceStore.values()).filter(d => d.userId === userId && d.isActive);

      return devices.sort((a, b) => b.lastSeen.getTime() - a.lastSeen.getTime());
    } catch (error) {
      authLogger.error('Failed to get user devices', { userId, error });
      throw error;
    }
  }

  /**
   * Get security stats for user
   */
  async getUserSecurityStats(userId: string): Promise<{
    totalDevices: number;
    trustedDevices: number;
    activeSessions: number;
    suspiciousLogins: number;
  }> {
    try {
      const devices = await this.getUserDevices(userId);
      const sessions = await this.getUserSessions(userId);

      return {
        totalDevices: devices.length,
        trustedDevices: devices.filter(d => d.isTrusted).length,
        activeSessions: sessions.length,
        suspiciousLogins: 0, // This would track suspicious login attempts
      };
    } catch (error) {
      authLogger.error('Failed to get user security stats', { userId, error });
      throw error;
    }
  }
}

export const enhancedAuthService = new EnhancedAuthService();
