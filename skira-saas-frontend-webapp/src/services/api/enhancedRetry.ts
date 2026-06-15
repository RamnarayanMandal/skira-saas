/**
 * Enhanced Retry Utility
 * Provides intelligent retry logic with network health awareness
 */

import { networkHealthMonitor } from './networkHealth';
import { toast } from '@/components/ui/use-toast';

export interface RetryOptions {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  shouldRetry?: (error: Error) => boolean;
  onRetry?: (attempt: number, error: Error) => void;
  onMaxAttemptsReached?: (error: Error) => void;
}

export interface RetryResult<T> {
  success: boolean;
  data?: T;
  error?: Error;
  attempts: number;
  totalTime: number;
}

const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 30000,
  backoffMultiplier: 2,
};

/**
 * Enhanced retry function with network health awareness
 */
export async function enhancedRetry<T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<RetryResult<T>> {
  const config = { ...DEFAULT_RETRY_OPTIONS, ...options };
  const startTime = Date.now();
  let lastError: Error;

  // Check network health before starting
  const networkStatus = networkHealthMonitor.getStatus();
  if (!networkStatus.isOnline) {
    const error = new Error('Network is offline. Please check your internet connection.');
    return {
      success: false,
      error,
      attempts: 0,
      totalTime: Date.now() - startTime,
    };
  }

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      const result = await operation();
      return {
        success: true,
        data: result,
        attempts: attempt,
        totalTime: Date.now() - startTime,
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');

      // Check if we should retry this error
      if (config.shouldRetry && !config.shouldRetry(lastError)) {
        return {
          success: false,
          error: lastError,
          attempts: attempt,
          totalTime: Date.now() - startTime,
        };
      }

      // Call onRetry callback
      if (config.onRetry) {
        config.onRetry(attempt, lastError);
      }

      // If this is the last attempt, don't wait
      if (attempt === config.maxAttempts) {
        break;
      }

      // Calculate delay with network health consideration
      const networkDelay = networkHealthMonitor.getRecommendedRetryDelay();
      const exponentialDelay = config.baseDelay * Math.pow(config.backoffMultiplier, attempt - 1);
      const delay = Math.min(Math.max(networkDelay, exponentialDelay), config.maxDelay);

      console.log(
        `⚠️ Attempt ${attempt} failed. Retrying in ${delay}ms... Error: ${lastError.message}`
      );

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  // Call onMaxAttemptsReached callback
  if (config.onMaxAttemptsReached) {
    config.onMaxAttemptsReached(lastError!);
  }

  return {
    success: false,
    error: lastError!,
    attempts: config.maxAttempts,
    totalTime: Date.now() - startTime,
  };
}

/**
 * Retry with exponential backoff for API calls
 */
export async function retryApiCall<T>(
  apiCall: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  const result = await enhancedRetry(apiCall, {
    shouldRetry: error => {
      // Retry on network errors, timeouts, and 5xx server errors
      const isNetworkError =
        error.message.includes('Network error') ||
        error.message.includes('fetch') ||
        error.message.includes('timeout');
      const isServerError =
        error.message.includes('500') ||
        error.message.includes('502') ||
        error.message.includes('503') ||
        error.message.includes('504');

      return isNetworkError || isServerError;
    },
    onRetry: attempt => {
      console.log(`🔄 API retry attempt ${attempt}`);
    },
    onMaxAttemptsReached: error => {
      console.error(`❌ API call failed after all retries: ${error.message}`);
      toast({
        title: 'Request Failed',
        description: 'Unable to complete the request. Please try again later.',
        variant: 'destructive',
      });
    },
    ...options,
  });

  if (!result.success) {
    throw result.error;
  }

  return result.data!;
}

/**
 * Retry with circuit breaker pattern
 */
export class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private readonly failureThreshold: number;
  private readonly recoveryTimeout: number;

  constructor(failureThreshold = 5, recoveryTimeout = 60000) {
    this.failureThreshold = failureThreshold;
    this.recoveryTimeout = recoveryTimeout;
  }

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.recoveryTimeout) {
        this.state = 'HALF_OPEN';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failures = 0;
    this.state = 'CLOSED';
  }

  private onFailure(): void {
    this.failures++;
    this.lastFailureTime = Date.now();

    if (this.failures >= this.failureThreshold) {
      this.state = 'OPEN';
    }
  }

  getState(): string {
    return this.state;
  }
}

/**
 * Retry with fallback mechanism
 */
export async function retryWithFallback<T>(
  primaryOperation: () => Promise<T>,
  fallbackOperation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  try {
    return await retryApiCall(primaryOperation, options);
  } catch {
    console.log('🔄 Primary operation failed, trying fallback...');
    try {
      return await retryApiCall(fallbackOperation, options);
    } catch (fallbackError) {
      console.error('❌ Both primary and fallback operations failed');
      throw fallbackError;
    }
  }
}
