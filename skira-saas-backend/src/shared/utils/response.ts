/**
 * Standardized API Response Utilities
 *
 * Provides consistent response formatting across all controllers
 */

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string | undefined;
  timestamp: string;
  requestId?: string;
}

/**
 * Create a successful API response
 */
export const successResponse = <T>(message: string, data?: T): ApiResponse<T | undefined> => ({
  success: true,
  message,
  data,
  timestamp: new Date().toISOString(),
});

/**
 * Create an error API response
 */
export const errorResponse = (message: string, error?: string): ApiResponse<any> => ({
  success: false,
  message,
  error: error || undefined,
  timestamp: new Date().toISOString(),
});

/**
 * Create a paginated response
 */
export const paginatedResponse = <T>(
  message: string,
  data: T[],
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  },
): ApiResponse<{ items: T[]; pagination: typeof pagination }> => ({
    success: true,
    message,
    data: {
      items: data,
      pagination,
    },
    timestamp: new Date().toISOString(),
  });

/**
 * Create a validation error response
 */
export const validationErrorResponse = (
  message: string,
  errors: Array<{ field: string; message: string }>,
): ApiResponse => ({
  success: false,
  message,
  error: 'Validation Error',
  data: { errors },
  timestamp: new Date().toISOString(),
});
