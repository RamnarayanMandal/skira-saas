/**
 * Webhook Service
 * Handles webhook management API operations
 */

import { apiService } from './api/apiService';

export interface Webhook {
  id: string;
  name: string;
  url: string;
  events: string[];
  status: 'ACTIVE' | 'INACTIVE' | 'FAILED';
  secret: string;
  deliveryAttempts: {
    total: number;
    successful: number;
    failed: number;
  };
  lastDelivery?: string;
  createdAt: string;
  updatedAt?: string;
  headers?: Record<string, string>;
  retryPolicy?: {
    maxRetries: number;
    retryDelay: number;
  };
  organization?: {
    id: string;
    name: string;
  };
}

export interface WebhookEvent {
  id: string;
  webhookId: string;
  event: string;
  status: 'success' | 'failed' | 'pending';
  response?: {
    statusCode: number;
    body: string;
    headers: Record<string, string>;
  };
  attempt: number;
  timestamp: string;
  error?: string;
}

export interface WebhookStats {
  totalWebhooks: number;
  activeWebhooks: number;
  inactiveWebhooks: number;
  failedWebhooks: number;
  totalEvents: number;
  successfulEvents: number;
  failedEvents: number;
  averageSuccessRate: number;
}

export interface CreateWebhookData {
  name: string;
  url: string;
  events: string[];
  headers?: Record<string, string>;
  secret?: string;
  retryPolicy?: {
    maxRetries: number;
    retryDelay: number;
  };
}

export interface UpdateWebhookData extends Partial<CreateWebhookData> {
  status?: 'active' | 'inactive';
}

export interface WebhookFilters {
  status?: 'active' | 'inactive' | 'failed';
  event?: string;
  search?: string;
  organizationId?: string;
}

export interface PaginatedWebhooks {
  webhooks: Webhook[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedWebhookEvents {
  events: WebhookEvent[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

class WebhookService {
  private readonly baseUrl = '/webhooks';

  /**
   * Get all webhooks with pagination and filtering
   */
  async getWebhooks(
    params: {
      page?: number;
      limit?: number;
      filters?: WebhookFilters;
    } = {}
  ): Promise<PaginatedWebhooks> {
    const { page = 1, limit = 10, filters = {} } = params;

    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== undefined)),
    });

    const response = await apiService.get(`${this.baseUrl}?${queryParams}`);

    // Handle both paginated response and direct array response
    if (response.data && Array.isArray(response.data)) {
      // API returns array directly
      return {
        webhooks: response.data as Webhook[],
        total: response.data.length,
        page: page,
        limit: limit,
        totalPages: Math.ceil(response.data.length / limit),
      };
    } else if (
      response.data &&
      typeof response.data === 'object' &&
      response.data !== null &&
      'webhooks' in response.data
    ) {
      // API returns paginated response
      return response.data as PaginatedWebhooks;
    } else {
      // Fallback
      return {
        webhooks: [],
        total: 0,
        page: page,
        limit: limit,
        totalPages: 0,
      };
    }
  }

  /**
   * Get webhook by ID
   */
  async getWebhook(id: string): Promise<Webhook> {
    const response = await apiService.get(`${this.baseUrl}/${id}`);
    return response.data as Webhook;
  }

  /**
   * Create new webhook
   */
  async createWebhook(data: CreateWebhookData): Promise<Webhook> {
    const response = await apiService.post(this.baseUrl, data);
    return response.data as Webhook;
  }

  /**
   * Update webhook
   */
  async updateWebhook(id: string, data: UpdateWebhookData): Promise<Webhook> {
    const response = await apiService.put(`${this.baseUrl}/${id}`, data);
    return response.data as Webhook;
  }

  /**
   * Delete webhook
   */
  async deleteWebhook(id: string): Promise<void> {
    await apiService.delete(`${this.baseUrl}/${id}`);
  }

  /**
   * Test webhook endpoint
   */
  async testWebhook(id: string): Promise<{
    success: boolean;
    message: string;
    data?: {
      testEvent: {
        id: string;
        type: string;
        timestamp: string;
        data: Record<string, unknown>;
      };
      delivery: {
        status: string;
        responseCode: number;
        responseTime: number;
      };
      details: {
        status: string;
        responseCode: number;
        responseTime: number;
        eventId: string;
        eventType: string;
        timestamp: string;
      };
    };
    error?: {
      status?: string;
      responseCode?: number;
      responseTime?: number;
      details: string;
      originalError?: Error;
    };
  }> {
    try {
      const response = await apiService.post(`${this.baseUrl}/${id}/test`);

      // Handle successful test response
      if (response.success && response.data) {
        const { testEvent, delivery } = response.data as {
          testEvent: {
            id: string;
            type: string;
            timestamp: string;
            data: Record<string, unknown>;
          };
          delivery: {
            status: string;
            responseCode: number;
            responseTime: number;
          };
        };

        // Check if delivery was successful
        if (delivery.status === 'SUCCESS') {
          return {
            success: true,
            message: `Webhook test successful! Response time: ${delivery.responseTime}ms`,
            data: {
              testEvent,
              delivery,
              details: {
                status: delivery.status,
                responseCode: delivery.responseCode,
                responseTime: delivery.responseTime,
                eventId: testEvent.id,
                eventType: testEvent.type,
                timestamp: testEvent.timestamp,
              },
            },
          };
        } else {
          // Handle delivery failure
          return {
            success: false,
            message: `Webhook test failed: ${delivery.status}`,
            error: {
              status: delivery.status,
              responseCode: delivery.responseCode,
              responseTime: delivery.responseTime,
              details: 'The webhook endpoint did not respond successfully',
            },
          };
        }
      }

      // Handle API error response
      return {
        success: false,
        message: response.message || 'Webhook test failed',
        error: {
          details: (response as { error?: string }).error || 'Unknown error occurred',
        },
      };
    } catch (error: unknown) {
      // Handle network or other errors
      console.error('Webhook test error:', error);

      let errorMessage = 'Webhook test failed';
      let errorDetails = 'Unknown error occurred';

      // Type guard for axios-like error
      const isAxiosError = (
        err: unknown
      ): err is {
        response?: { status: number; data?: { message?: string } };
        request?: unknown;
        message?: string;
      } => {
        return typeof err === 'object' && err !== null;
      };

      if (isAxiosError(error) && error.response) {
        // Server responded with error status
        const status = error.response.status;
        const data = error.response.data;

        switch (status) {
          case 400:
            errorMessage = 'Invalid webhook configuration';
            errorDetails = data?.message || 'Bad request';
            break;
          case 401:
            errorMessage = 'Authentication failed';
            errorDetails = 'Invalid credentials or missing authorization';
            break;
          case 403:
            errorMessage = 'Access denied';
            errorDetails = 'You do not have permission to test this webhook';
            break;
          case 404:
            errorMessage = 'Webhook not found';
            errorDetails = 'The specified webhook does not exist';
            break;
          case 422:
            errorMessage = 'Webhook validation failed';
            errorDetails = data?.message || 'Invalid webhook URL or configuration';
            break;
          case 500:
            errorMessage = 'Server error';
            errorDetails = 'Internal server error occurred';
            break;
          case 502:
            errorMessage = 'Bad gateway';
            errorDetails = 'The webhook endpoint is not responding';
            break;
          case 503:
            errorMessage = 'Service unavailable';
            errorDetails = 'The webhook service is temporarily unavailable';
            break;
          case 504:
            errorMessage = 'Gateway timeout';
            errorDetails = 'The webhook endpoint took too long to respond';
            break;
          default:
            errorMessage = `HTTP Error ${status}`;
            errorDetails = data?.message || 'Request failed';
        }
      } else if (isAxiosError(error) && error.request) {
        // Network error - no response received
        errorMessage = 'Network error';
        errorDetails =
          'Unable to reach the webhook endpoint. Please check your internet connection and try again.';
      } else {
        // Other errors
        errorMessage = 'Test failed';
        errorDetails = (error as Error)?.message || 'An unexpected error occurred';
      }

      return {
        success: false,
        message: errorMessage,
        error: {
          details: errorDetails,
          originalError: error instanceof Error ? error : new Error(String(error)),
        },
      };
    }
  }

  /**
   * Get webhook events/logs
   */
  async getWebhookEvents(
    params: {
      webhookId?: string;
      page?: number;
      limit?: number;
      status?: 'success' | 'failed' | 'pending';
      eventType?: string;
      from?: string;
      to?: string;
    } = {}
  ): Promise<PaginatedWebhookEvents> {
    const { page = 1, limit = 10, ...filters } = params;

    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== undefined)),
    });

    const response = await apiService.get(`${this.baseUrl}/events?${queryParams}`);
    return response.data as PaginatedWebhookEvents;
  }

  /**
   * Retry failed webhook event
   */
  async retryWebhookEvent(eventId: string): Promise<WebhookEvent> {
    const response = await apiService.post(`${this.baseUrl}/events/${eventId}/retry`);
    return response.data as WebhookEvent;
  }

  /**
   * Get webhook statistics
   */
  async getWebhookStats(organizationId?: string): Promise<WebhookStats> {
    const params = organizationId ? `?organizationId=${organizationId}` : '';
    const response = await apiService.get(`${this.baseUrl}/stats${params}`);
    return response.data as WebhookStats;
  }

  /**
   * Get available webhook events
   */
  async getAvailableEvents(): Promise<string[]> {
    const response = await apiService.get(`${this.baseUrl}/available-events`);
    return response.data as string[];
  }

  /**
   * Toggle webhook status
   */
  async toggleWebhookStatus(id: string): Promise<Webhook> {
    const response = await apiService.patch(`${this.baseUrl}/${id}/toggle`);
    return response.data as Webhook;
  }

  /**
   * Regenerate webhook secret
   */
  async regenerateSecret(id: string): Promise<{ secret: string }> {
    const response = await apiService.post(`${this.baseUrl}/${id}/regenerate-secret`);
    return response.data as { secret: string };
  }

  /**
   * Get webhook delivery attempts
   */
  async getDeliveryAttempts(eventId: string): Promise<{
    attempts: Array<{
      id: string;
      attempt: number;
      status: 'success' | 'failed';
      response?: {
        statusCode: number;
        body: string;
        headers: Record<string, string>;
      };
      timestamp: string;
      error?: string;
    }>;
  }> {
    const response = await apiService.get(`${this.baseUrl}/events/${eventId}/attempts`);
    return response.data as {
      attempts: Array<{
        id: string;
        attempt: number;
        status: 'success' | 'failed';
        response?: {
          statusCode: number;
          body: string;
          headers: Record<string, string>;
        };
        timestamp: string;
        error?: string;
      }>;
    };
  }

  /**
   * Bulk operations on webhooks
   */
  async bulkUpdateWebhooks(ids: string[], data: { status?: 'active' | 'inactive' }): Promise<void> {
    await apiService.patch(`${this.baseUrl}/bulk`, { ids, ...data });
  }

  /**
   * Export webhook configuration
   */
  async exportWebhooks(organizationId?: string): Promise<Blob> {
    const params = organizationId ? `?organizationId=${organizationId}` : '';
    const response = await apiService.get(`${this.baseUrl}/export${params}`);
    return response.data as Blob;
  }

  /**
   * Import webhook configuration
   */
  async importWebhooks(file: File): Promise<{ imported: number; failed: number }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiService.post(`${this.baseUrl}/import`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data as { imported: number; failed: number };
  }
}

export const webhookService = new WebhookService();
