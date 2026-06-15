/**
 * Standardized API response utilities
 */

export interface SuccessResponse<T = any> {
  success: true;
  message: string;
  data?: T;
  timestamp: string;
}

export interface ErrorResponse {
  success: false;
  message: string;
  error?: any;
  timestamp: string;
}

export type ApiResponse<T = any> = SuccessResponse<T> | ErrorResponse;

export function successResponse<T>(message: string, data?: T): SuccessResponse<T | undefined> {
  return {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  };
}

export function errorResponse(message: string, error?: any): ErrorResponse {
  return {
    success: false,
    message,
    error: process.env['NODE_ENV'] === 'development' ? error : undefined,
    timestamp: new Date().toISOString(),
  };
}
