import { Request, Response, NextFunction } from 'express';
import { TeamRole } from '@prisma/client';
import { prisma } from '../../../../lib/prisma';

export const rbac = (allowedRoles: TeamRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.userId;
    const teamId = req.params['teamId'];

    if (!userId || !teamId) {
      return res.status(403).json({ message: 'Forbidden: Missing user or team context.' });
    }

    try {
      const membership = await prisma.teamMembership.findUnique({
        where: { userId_teamId: { userId, teamId } },
      });

      if (!membership || !allowedRoles.includes(membership.role)) {
        return res.status(403).json({ message: 'Forbidden: Insufficient permissions.' });
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};

/**
 * RBAC middleware for organization-level permissions
 * Checks if user has the required role in the organization
 */
export const rbacMiddleware = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(403).json({ message: 'Forbidden: Missing user context.' });
    }

    try {
      // Check if user has any of the allowed roles
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });

      if (!user || !allowedRoles.includes(user.role)) {
        return res.status(403).json({ message: 'Forbidden: Insufficient permissions.' });
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};
