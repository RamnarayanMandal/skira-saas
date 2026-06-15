import { ThemeProvider } from '@/providers/ThemeProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Import security initialization
import { SecureApp } from '@/components/SecureApp';

// Enhanced Query Client with security features
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: unknown) => {
        // Don't retry on authentication errors
        if (error && typeof error === 'object' && 'message' in error) {
          const errorObj = error as { message: string; status?: number };
          if (errorObj.message === 'Authentication required') return false;
          if (errorObj.message === 'Access denied') return false;

          // Don't retry on client errors (4xx)
          if (errorObj.status && errorObj.status >= 400 && errorObj.status < 500) return false;
        }

        // Retry up to 3 times for server errors
        return failureCount < 3;
      },
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
    mutations: {
      retry: false, // Don't retry mutations by default
      onError: (error: unknown) => {
        console.error('Mutation error:', error);
      },
    },
  },
});

// Enhanced Error Boundary for security monitoring
class SecurityErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log security-relevant errors
    console.error('🔒 Security Error Boundary caught error:', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    });

    // Report to security monitoring service
    try {
      fetch('/api/security/error-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: error.message,
          stack: error.stack,
          componentStack: errorInfo.componentStack,
          timestamp: new Date().toISOString(),
          url: window.location.href,
          userAgent: navigator.userAgent,
        }),
      }).catch(() => {
        // Silently fail if security service is unavailable
      });
    } catch {
      // Ignore security reporting errors
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-4 p-8">
            <div className="text-6xl">🔒</div>
            <h1 className="text-2xl font-bold text-foreground">Security Error Detected</h1>
            <p className="text-muted-foreground max-w-md">
              We've detected a security-related error. For your safety, please refresh the page or
              contact support if the issue persists.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Enhanced root rendering with security features
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SecureApp>
      <SecurityErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </QueryClientProvider>
      </SecurityErrorBoundary>
    </SecureApp>
  </React.StrictMode>
);
