/**
 * WebSocket Service
 * Provides real-time communication for dashboard updates
 */

import { toast } from 'sonner';
import { config } from '@/config/environment';

export interface WebSocketMessage {
  type: string;
  payload: unknown;
  timestamp: string;
}

export interface WebSocketEvent {
  type: 'connect' | 'disconnect' | 'message' | 'error';
  data?: unknown;
}

type EventCallback = (event: WebSocketEvent) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts: number;
  private readonly reconnectInterval: number;
  private readonly eventCallbacks: Map<string, Set<EventCallback>> = new Map();
  private isConnecting = false;
  private readonly url: string;

  constructor() {
    this.url = config.getTyped<string>('websocket.url');
    this.maxReconnectAttempts = config.getTyped<number>('websocket.reconnectAttempts');
    this.reconnectInterval = config.getTyped<number>('websocket.reconnectDelay');
  }

  /**
   * Connect to WebSocket server
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      if (this.isConnecting) {
        reject(new Error('Connection already in progress'));
        return;
      }

      this.isConnecting = true;

      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          console.log('WebSocket connected');
          this.emitEvent({ type: 'connect' });
          toast.success('Connected to real-time updates');
          resolve();
        };

        this.ws.onmessage = event => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        this.ws.onclose = event => {
          this.isConnecting = false;
          console.log('WebSocket disconnected:', event.code, event.reason);
          this.emitEvent({ type: 'disconnect', data: { code: event.code, reason: event.reason } });

          if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.scheduleReconnect();
          } else {
            toast.error('Connection lost');
          }
        };

        this.ws.onerror = error => {
          this.isConnecting = false;
          console.error('WebSocket error:', error);
          this.emitEvent({ type: 'error', data: error });
          reject(new Error('WebSocket connection failed'));
        };
      } catch (error) {
        this.isConnecting = false;
        reject(error instanceof Error ? error : new Error('Failed to create WebSocket'));
      }
    });
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close(1000, 'Client disconnecting');
      this.ws = null;
    }
  }

  /**
   * Send message to server
   */
  send(message: Omit<WebSocketMessage, 'timestamp'>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const fullMessage: WebSocketMessage = {
        ...message,
        timestamp: new Date().toISOString(),
      };
      this.ws.send(JSON.stringify(fullMessage));
    } else {
      console.warn('WebSocket not connected, cannot send message:', message);
    }
  }

  /**
   * Subscribe to specific message types
   */
  subscribe(messageType: string, callback: (payload: unknown) => void): () => void {
    const callbacks = this.eventCallbacks.get(messageType) || new Set();
    const wrappedCallback: EventCallback = event => {
      if (event.type === 'message' && event.data) {
        callback(event.data);
      }
    };

    callbacks.add(wrappedCallback);
    this.eventCallbacks.set(messageType, callbacks);

    // Return unsubscribe function
    return () => {
      callbacks.delete(wrappedCallback);
      if (callbacks.size === 0) {
        this.eventCallbacks.delete(messageType);
      }
    };
  }

  /**
   * Subscribe to connection events
   */
  onConnectionChange(callback: EventCallback): () => void {
    const callbacks = this.eventCallbacks.get('connection') || new Set();
    callbacks.add(callback);
    this.eventCallbacks.set('connection', callbacks);

    return () => {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.eventCallbacks.delete('connection');
      }
    };
  }

  /**
   * Get connection status
   */
  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * Get connection state
   */
  get connectionState(): string {
    if (!this.ws) return 'disconnected';

    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'connected';
      case WebSocket.CLOSING:
        return 'closing';
      case WebSocket.CLOSED:
        return 'disconnected';
      default:
        return 'unknown';
    }
  }

  private handleMessage(message: WebSocketMessage): void {
    console.log('Received WebSocket message:', message);

    // Emit to type-specific subscribers
    const callbacks = this.eventCallbacks.get(message.type);
    if (callbacks) {
      callbacks.forEach(callback => {
        callback({ type: 'message', data: message.payload });
      });
    }

    // Handle specific message types
    switch (message.type) {
      case 'analytics_update':
        this.handleAnalyticsUpdate(message.payload);
        break;
      case 'webhook_delivery':
        this.handleWebhookDelivery(message.payload);
        break;
      case 'api_key_activity':
        this.handleApiKeyActivity(message.payload);
        break;
      case 'action_execution':
        this.handleActionExecution(message.payload);
        break;
      case 'system_notification':
        this.handleSystemNotification(message.payload);
        break;
      default:
        console.log('Unhandled message type:', message.type);
    }
  }

  private handleAnalyticsUpdate(payload: unknown): void {
    // Trigger analytics refresh in components
    window.dispatchEvent(new CustomEvent('analytics-update', { detail: payload }));
  }

  private handleWebhookDelivery(payload: unknown): void {
    // Trigger webhook status update
    window.dispatchEvent(new CustomEvent('webhook-delivery', { detail: payload }));

    // Show notification for failed deliveries
    const delivery = payload as { status: string; url: string };
    if (delivery.status === 'failed') {
      toast.error(`Webhook delivery failed: ${delivery.url}`);
    }
  }

  private handleApiKeyActivity(payload: unknown): void {
    // Trigger API key table refresh
    window.dispatchEvent(new CustomEvent('api-key-activity', { detail: payload }));
  }

  private handleActionExecution(payload: unknown): void {
    // Trigger actions manager refresh
    window.dispatchEvent(new CustomEvent('action-execution', { detail: payload }));

    const execution = payload as { status: string; name: string };
    if (execution.status === 'completed') {
      toast.success(`Action "${execution.name}" completed successfully`);
    } else if (execution.status === 'failed') {
      toast.error(`Action "${execution.name}" failed`);
    }
  }

  private handleSystemNotification(payload: unknown): void {
    const notification = payload as { type: 'info' | 'warning' | 'error'; message: string };

    switch (notification.type) {
      case 'info':
        toast.info(notification.message);
        break;
      case 'warning':
        toast.warning(notification.message);
        break;
      case 'error':
        toast.error(notification.message);
        break;
    }
  }

  private emitEvent(event: WebSocketEvent): void {
    const callbacks = this.eventCallbacks.get('connection');
    if (callbacks) {
      callbacks.forEach(callback => callback(event));
    }
  }

  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);

    console.log(`Scheduling reconnect attempt ${this.reconnectAttempts} in ${delay}ms`);
    toast.info(`Reconnecting in ${delay / 1000} seconds...`);

    setTimeout(() => {
      if (this.ws?.readyState !== WebSocket.OPEN) {
        this.connect().catch(error => {
          console.error('Reconnect failed:', error);
        });
      }
    }, delay);
  }
}

// Create singleton instance
const wsService = new WebSocketService();

export default wsService;
