import { Router, Response } from 'express';
import { enhancedAuthService } from '../services/enhanced-auth.service';
import { authMiddleware, AuthenticatedRequest } from '../middlewares/auth';

const router = Router();

/**
 * @swagger
 * /api/v1/auth/sessions:
 *   get:
 *     summary: Get all active sessions for the authenticated user
 *     tags: [Enhanced Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User sessions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       deviceId:
 *                         type: string
 *                       ipAddress:
 *                         type: string
 *                       userAgent:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       lastActivity:
 *                         type: string
 *                         format: date-time
 *                       isActive:
 *                         type: boolean
 */
router.get('/sessions', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const sessions = await enhancedAuthService.getUserSessions(req.user?.userId || '');

    res.json({
      success: true,
      message: 'Sessions retrieved successfully',
      data: sessions,
    });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/**
 * @swagger
 * /api/v1/auth/sessions/{sessionId}:
 *   delete:
 *     summary: Revoke a specific session
 *     tags: [Enhanced Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: The session ID to revoke
 *     responses:
 *       200:
 *         description: Session revoked successfully
 *       400:
 *         description: Failed to revoke session
 */
router.delete(
  '/sessions/:sessionId',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      if (!sessionId) {
        res.status(400).json({
          success: false,
          message: 'Session ID is required',
        });
        return;
      }

      const success = await enhancedAuthService.revokeSession(userId, sessionId);

      if (success) {
        res.json({
          success: true,
          message: 'Session revoked successfully',
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Failed to revoke session',
        });
      }
    } catch (error) {
      console.error('Revoke session error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  },
);

/**
 * @swagger
 * /api/v1/auth/sessions/revoke-all:
 *   post:
 *     summary: Revoke all other sessions except current
 *     tags: [Enhanced Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All other sessions revoked successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     revokedCount:
 *                       type: number
 */
router.post(
  '/sessions/revoke-all',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // For this demo, we'll assume current session ID is passed in header
      const currentSessionId = (req.headers['x-session-id'] as string) || 'current';
      const revokedCount = await enhancedAuthService.revokeAllOtherSessions(
        req.user?.userId || '',
        currentSessionId,
      );

      res.json({
        success: true,
        message: 'All other sessions revoked successfully',
        data: { revokedCount },
      });
    } catch (error) {
      console.error('Revoke all sessions error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  },
);

/**
 * @swagger
 * /api/v1/auth/devices:
 *   get:
 *     summary: Get all devices for the authenticated user
 *     tags: [Enhanced Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User devices retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       deviceName:
 *                         type: string
 *                       deviceType:
 *                         type: string
 *                         enum: [MOBILE, DESKTOP, TABLET]
 *                       browser:
 *                         type: string
 *                       os:
 *                         type: string
 *                       ipAddress:
 *                         type: string
 *                       lastSeen:
 *                         type: string
 *                         format: date-time
 *                       isTrusted:
 *                         type: boolean
 *                       isActive:
 *                         type: boolean
 */
router.get('/devices', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const devices = await enhancedAuthService.getUserDevices(req.user?.userId || '');

    res.json({
      success: true,
      message: 'Devices retrieved successfully',
      data: devices,
    });
  } catch (error) {
    console.error('Get devices error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/**
 * @swagger
 * /api/v1/auth/devices/{deviceId}/trust:
 *   post:
 *     summary: Trust a device
 *     tags: [Enhanced Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: deviceId
 *         required: true
 *         schema:
 *           type: string
 *         description: The device ID to trust
 *     responses:
 *       200:
 *         description: Device trusted successfully
 *       400:
 *         description: Failed to trust device
 */
router.post(
  '/devices/:deviceId/trust',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { deviceId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      if (!deviceId) {
        res.status(400).json({
          success: false,
          message: 'Device ID is required',
        });
        return;
      }

      const success = await enhancedAuthService.trustDevice(userId, deviceId);

      if (success) {
        res.json({
          success: true,
          message: 'Device trusted successfully',
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Failed to trust device',
        });
      }
    } catch (error) {
      console.error('Trust device error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  },
);

/**
 * @swagger
 * /api/v1/auth/devices/{deviceId}:
 *   delete:
 *     summary: Remove a device and revoke all its sessions
 *     tags: [Enhanced Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: deviceId
 *         required: true
 *         schema:
 *           type: string
 *         description: The device ID to remove
 *     responses:
 *       200:
 *         description: Device removed successfully
 *       400:
 *         description: Failed to remove device
 */
router.delete(
  '/devices/:deviceId',
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { deviceId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      if (!deviceId) {
        res.status(400).json({
          success: false,
          message: 'Device ID is required',
        });
        return;
      }

      const success = await enhancedAuthService.removeDevice(userId, deviceId);

      if (success) {
        res.json({
          success: true,
          message: 'Device removed successfully',
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Failed to remove device',
        });
      }
    } catch (error) {
      console.error('Remove device error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  },
);

/**
 * @swagger
 * /api/v1/auth/security/check:
 *   post:
 *     summary: Check for suspicious activity in current login attempt
 *     tags: [Enhanced Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Security check completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     isSuspicious:
 *                       type: boolean
 *                     reasons:
 *                       type: array
 *                       items:
 *                         type: string
 *                     deviceFingerprint:
 *                       type: string
 */
router.post('/security/check', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const suspiciousActivity = await enhancedAuthService.detectSuspiciousActivity(
      req.user?.userId || '',
      req,
    );
    const deviceFingerprint = enhancedAuthService.generateDeviceFingerprint(req);

    res.json({
      success: true,
      message: 'Security check completed',
      data: {
        ...suspiciousActivity,
        deviceFingerprint,
      },
    });
  } catch (error) {
    console.error('Security check error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/**
 * @swagger
 * /api/v1/auth/security/stats:
 *   get:
 *     summary: Get security statistics for the authenticated user
 *     tags: [Enhanced Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Security statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalDevices:
 *                       type: number
 *                     trustedDevices:
 *                       type: number
 *                     activeSessions:
 *                       type: number
 *                     suspiciousLogins:
 *                       type: number
 */
router.get('/security/stats', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const stats = await enhancedAuthService.getUserSecurityStats(req.user?.userId || '');

    res.json({
      success: true,
      message: 'Security statistics retrieved successfully',
      data: stats,
    });
  } catch (error) {
    console.error('Get security stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

export default router;
