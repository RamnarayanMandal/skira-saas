/**
 * WebSocket Hook
 * React hook for easy WebSocket integration
 */

import { useEffect, useState, useCallback } from 'react';
import wsService, { WebSocketEvent } from '@/services/websocket';

interface UseWebSocketOptions {
  autoConnect?: boolean;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: unknown) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { autoConnect = true, onConnect, onDisconnect, onError } = options;
  const [isConnected, setIsConnected] = useState(wsService.isConnected);
  const [connectionState, setConnectionState] = useState(wsService.connectionState);

  // Connection event handler
  const handleConnectionEvent = useCallback(
    (event: WebSocketEvent) => {
      setIsConnected(wsService.isConnected);
      setConnectionState(wsService.connectionState);

      switch (event.type) {
        case 'connect':
          onConnect?.();
          break;
        case 'disconnect':
          onDisconnect?.();
          break;
        case 'error':
          onError?.(event.data);
          break;
      }
    },
    [onConnect, onDisconnect, onError]
  );

  // Connect function
  const connect = useCallback(async () => {
    try {
      await wsService.connect();
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
    }
  }, []);

  // Disconnect function
  const disconnect = useCallback(() => {
    wsService.disconnect();
  }, []);

  // Send message function
  const sendMessage = useCallback((type: string, payload: unknown) => {
    wsService.send({ type, payload });
  }, []);

  // Subscribe to message type
  const subscribe = useCallback((messageType: string, callback: (payload: unknown) => void) => {
    return wsService.subscribe(messageType, callback);
  }, []);

  useEffect(() => {
    // Subscribe to connection events
    const unsubscribe = wsService.onConnectionChange(handleConnectionEvent);

    // Auto-connect if enabled
    if (autoConnect && !wsService.isConnected) {
      connect();
    }

    return () => {
      unsubscribe();
    };
  }, [autoConnect, connect, handleConnectionEvent]);

  return {
    isConnected,
    connectionState,
    connect,
    disconnect,
    sendMessage,
    subscribe,
  };
}

/**
 * Hook for subscribing to specific WebSocket message types
 */
export function useWebSocketSubscription<T = unknown>(
  messageType: string,
  callback: (payload: T) => void
) {
  useEffect(() => {
    const unsubscribe = wsService.subscribe(messageType, callback as (payload: unknown) => void);
    return unsubscribe;
  }, [messageType, callback]);
}

/**
 * Hook for real-time analytics updates
 */
export function useRealtimeAnalytics() {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useWebSocketSubscription('analytics_update', () => {
    setLastUpdate(new Date());
  });

  return { lastUpdate };
}

/**
 * Hook for real-time webhook status updates
 */
export function useRealtimeWebhooks() {
  const [lastDelivery, setLastDelivery] = useState<unknown>(null);

  useWebSocketSubscription('webhook_delivery', payload => {
    setLastDelivery(payload);
  });

  return { lastDelivery };
}

/**
 * Hook for real-time action execution updates
 */
export function useRealtimeActions() {
  const [lastExecution, setLastExecution] = useState<unknown>(null);

  useWebSocketSubscription('action_execution', payload => {
    setLastExecution(payload);
  });

  return { lastExecution };
}
