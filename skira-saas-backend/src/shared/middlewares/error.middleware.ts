import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Config } from '../../config';

export const errorMiddleware = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err); // Always log the error for debugging.

  // Check if the error is from Zod validation.
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: 'Invalid input provided.',
      errors: err.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  // Handle other types of errors here...

  // Generic fallback for unexpected errors.
  return res.status(500).json({
    message: 'An internal server error occurred.',
    // Only show detailed error message in development environment.
    error: Config.NODE_ENV === 'development' ? err.message : undefined,
  });
};
