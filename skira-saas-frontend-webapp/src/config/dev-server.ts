/**
 * Vite Development Server Configuration
 * Enhanced development experience with hot reload, proxying, and debugging
 */

import { config, isDevelopment } from './environment';

// Define proper types for proxy configuration
interface ProxyRequest {
  method: string;
  url: string;
}

interface ProxyError extends Error {
  code?: string;
}

interface HttpRequest {
  method: string;
  url: string;
}

interface HttpResponse {
  statusCode: number;
  on(event: string, callback: () => void): void;
  status(code: number): HttpResponse;
  json(data: unknown): void;
}

export const createDevServerConfig = () => {
  if (!isDevelopment()) {
    return {};
  }

  return {
    server: {
      port: config.getTyped<number>('development.port'),
      host: config.getTyped<string>('development.host'),
      open: config.getTyped<boolean>('development.openBrowser'),
      cors: true,

      // Proxy configuration for API calls
      proxy: {
        '/api': {
          target: config.getTyped<string>('api.baseUrl'),
          changeOrigin: true,
          secure: false,
          configure: (proxy: {
            on: (event: string, callback: (...args: unknown[]) => void) => void;
          }) => {
            proxy.on('error', (...args: unknown[]) => {
              const err = args[0] as ProxyError;
              console.log('🚨 Proxy error:', err);
            });
            proxy.on('proxyReq', (...args: unknown[]) => {
              const req = args[1] as ProxyRequest;
              console.log('🔄 Proxying request:', req.method, req.url);
            });
          },
        },
        '/ws': {
          target: config
            .getTyped<string>('websocket.url')
            .replace('ws://', 'http://')
            .replace('wss://', 'https://'),
          ws: true,
          changeOrigin: true,
        },
      },

      // Hot module replacement
      hmr: {
        port: config.getTyped<number>('development.hmrPort'),
        overlay: config.getTyped<boolean>('development.errorOverlay'),
      },

      // File watching
      watch: {
        usePolling: process.env.VITE_USE_POLLING === 'true',
        interval: 100,
      },
    },

    // Development optimizations
    optimizeDeps: {
      include: ['react', 'react-dom', '@tanstack/react-query', 'react-router-dom', 'zustand'],
      force: config.getTyped<boolean>('development.forceDepsOptimization'),
    },

    // Source maps for debugging
    build: {
      sourcemap: config.getTyped<boolean>('development.sourceMap'),
    },

    // Environment variables
    define: {
      __DEV__: isDevelopment(),
      __PROD__: !isDevelopment(),
    },

    // CSS configuration
    css: {
      devSourcemap: true,
      modules: {
        localsConvention: 'camelCaseOnly',
      },
    },

    // Preview server configuration
    preview: {
      port: config.getTyped<number>('development.previewPort'),
      host: config.getTyped<string>('development.host'),
      cors: true,
    },
  };
};

export const devMiddleware = {
  /**
   * Development logging middleware
   */
  logging: (req: HttpRequest, res: HttpResponse, next: () => void) => {
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;
      console.log(`📝 ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
    });

    next();
  },

  /**
   * Error handling middleware
   */
  errorHandler: (err: Error, _req: HttpRequest, res: HttpResponse) => {
    console.error('🚨 Development error:', err);

    if (config.getTyped<boolean>('development.debugMode')) {
      res.status(500).json({
        error: err.message,
        stack: err.stack,
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  },
};
