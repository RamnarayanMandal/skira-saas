import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError, AnyZodObject } from 'zod';

export interface ValidationError {
  success: false;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

/**
 * Comprehensive middleware to validate request data using Zod schemas
 * Supports validation of body, query, and params
 */
export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const result = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      // Update request with parsed data (transforms applied)
      req.body = result.body || req.body;
      req.query = result.query || req.query;
      req.params = result.params || req.params;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        const response: ValidationError = {
          success: false,
          message: 'Validation failed',
          errors: validationErrors,
        };

        res.status(400).json(response);
        return;
      }

      // Handle other types of errors
      res.status(400).json({
        success: false,
        message: 'Invalid request data',
      });
    }
  };
};

/**
 * Body-only validation middleware (for backwards compatibility)
 * @param schema The Zod schema to validate against request body only
 */
export const validateBody = (schema: AnyZodObject) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const result = schema.parse(req.body);
      req.body = result; // Apply transforms

      // Body validated successfully
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        const response: ValidationError = {
          success: false,
          message: 'Validation failed',
          errors: validationErrors,
        };

        res.status(400).json(response);
        return;
      }

      res.status(400).json({
        success: false,
        message: 'Invalid request data',
      });
    }
  };
};

/**
 * Query-only validation middleware
 * @param schema The Zod schema to validate against query parameters
 */
export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const result = schema.parse(req.query);
      req.query = result; // Apply transforms
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        const response: ValidationError = {
          success: false,
          message: 'Query validation failed',
          errors: validationErrors,
        };

        res.status(400).json(response);
        return;
      }

      res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
      });
    }
  };
};

/**
 * Params-only validation middleware
 * @param schema The Zod schema to validate against URL parameters
 */
export const validateParams = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const result = schema.parse(req.params);
      req.params = result; // Apply transforms
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        const response: ValidationError = {
          success: false,
          message: 'Parameter validation failed',
          errors: validationErrors,
        };

        res.status(400).json(response);
        return;
      }

      res.status(400).json({
        success: false,
        message: 'Invalid URL parameters',
      });
    }
  };
};

/**
 * Simple validation middleware for required fields
 */
export const validateRequired = (fields: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const missingFields: string[] = [];

    fields.forEach(field => {
      if (!req.body[field] || req.body[field].toString().trim() === '') {
        missingFields.push(field);
      }
    });

    if (missingFields.length > 0) {
      res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
        errors: missingFields.map(field => ({
          field,
          message: `${field} is required`,
        })),
      });
      return;
    }

    next();
  };
};

/**
 * General validation middleware for API routes
 * Alias for the validate function for consistency
 */
export const validationMiddleware = validate;
