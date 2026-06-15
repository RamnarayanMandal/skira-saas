import { Request, Response } from 'express';
import { systemLogger } from '../../../lib/logger';
import { auditService } from '../services/audit.service';
import { successResponse, errorResponse } from '../../../shared/utils/response';

/**
 * Handle frontend error reports
 * This endpoint is called by the frontend to report client-side errors
 */
export const handleErrorReport = async (req: Request, res: Response) => {
  try {
    const { error, stack, componentStack, timestamp, url, userAgent } = req.body;

    // Log the error for debugging
    systemLogger.error('Frontend Error Report', {
      error,
      stack,
      componentStack,
      timestamp,
      url,
      userAgent,
      ipAddress: req.ip || null,
      userId: (req as any).user?.userId,
    });

    // Store in audit log for tracking
    await auditService.log({
      action: 'frontend_error',
      resource: 'frontend',
      resourceId: 'frontend_error',
      userId: (req as any).user?.userId,
      ipAddress: req.ip || null,
      userAgent: req.get('User-Agent') || null,
      payload: {
        error,
        stack: stack?.substring(0, 1000), // Limit stack trace length
        componentStack: componentStack?.substring(0, 1000),
        url,
        timestamp,
      },
    });

    return res.status(200).json(successResponse('Error report received'));
  } catch (error) {
    systemLogger.error('Failed to handle error report', error);
    return res.status(500).json(errorResponse('Failed to process error report'));
  }
};
