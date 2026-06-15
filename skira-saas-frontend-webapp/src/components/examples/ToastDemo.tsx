/**
 * Toast Demo Component
 * Demonstrates the comprehensive toast notification system
 * Shows users what to expect from different operations
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/useToast';
import { ApiToastService } from '@/services/api/apiToastInterceptor';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Loader2,
  Zap,
  Shield,
  Key,
  Webhook,
  CreditCard,
} from 'lucide-react';

export function ToastDemo() {
  const [isLoading, setIsLoading] = useState(false);

  // Basic toast examples
  const showSuccessToast = () => {
    toast.success('Operation successful!', {
      description: 'Your action was completed successfully.',
    });
  };

  const showErrorToast = () => {
    toast.error('Something went wrong', {
      description: 'Please try again or contact support.',
      action: {
        label: 'Retry',
        onClick: () => toast.info('Retrying operation...'),
      },
    });
  };

  const showWarningToast = () => {
    toast.warning('This action cannot be undone', {
      description: 'Make sure you want to proceed.',
    });
  };

  const showInfoToast = () => {
    toast.info('New feature available', {
      description: 'Check out our latest updates in the dashboard.',
    });
  };

  const showLoadingToast = () => {
    const loadingId = toast.loading('Processing your request...');

    setTimeout(() => {
      toast.dismiss(loadingId);
      toast.success('Request completed!');
    }, 3000);
  };

  // Promise-based toast example
  const showPromiseToast = () => {
    const simulateApiCall = () =>
      new Promise<string>((resolve, reject) => {
        setTimeout(() => {
          if (Math.random() > 0.5) {
            resolve('Operation completed successfully');
          } else {
            reject(new Error('Network error occurred'));
          }
        }, 2000);
      });

    toast.promise(simulateApiCall(), {
      loading: 'Processing request...',
      success: data => `Success: ${data}`,
      error: error => `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
  };

  // API pattern examples
  const simulateApiKeyCreation = async () => {
    setIsLoading(true);
    try {
      await ApiToastService.patterns.createApiKey(async () => {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        if (Math.random() > 0.3) {
          return { id: '1', name: 'New API Key' };
        } else {
          throw new Error('Failed to create API key');
        }
      });
    } catch {
      // Error is already handled by the toast service
    } finally {
      setIsLoading(false);
    }
  };

  const simulateWebhookUpdate = async () => {
    setIsLoading(true);
    try {
      await ApiToastService.patterns.updateWebhook(async () => {
        await new Promise(resolve => setTimeout(resolve, 1500));
        return { id: '1', url: 'https://example.com/webhook' };
      });
    } catch {
      // Error is already handled by the toast service
    } finally {
      setIsLoading(false);
    }
  };

  const simulatePaymentProcessing = async () => {
    setIsLoading(true);
    try {
      await ApiToastService.patterns.processPayment(async () => {
        await new Promise(resolve => setTimeout(resolve, 3000));
        return { transactionId: 'tx_12345', amount: 2500 };
      });
    } catch {
      // Error is already handled by the toast service
    } finally {
      setIsLoading(false);
    }
  };

  // Custom pattern examples
  const showAuthenticationToasts = () => {
    // Show sequence of auth-related toasts
    toast.patterns.authSuccess('Login');

    setTimeout(() => {
      toast.patterns.permissionDenied('access admin panel');
    }, 1000);
  };

  const showDataOperationToasts = () => {
    toast.patterns.dataSaved('User profile');

    setTimeout(() => {
      toast.patterns.dataDeleted('Old backup');
    }, 1500);
  };

  const showNetworkErrorToast = () => {
    toast.patterns.networkError();
  };

  const showBulkOperationToast = () => {
    toast.patterns.bulkOperation('Exported', 15, 'record');
  };

  return (
    <div className="space-y-6 p-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold">Toast Notification System</h2>
        <p className="text-muted-foreground mt-2">
          Enhanced UX with comprehensive user feedback for all operations
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Basic Toasts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Basic Toasts
            </CardTitle>
            <CardDescription>Standard notification types for common UI feedback</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={showSuccessToast} className="w-full" variant="outline">
              <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
              Success Toast
            </Button>
            <Button onClick={showErrorToast} className="w-full" variant="outline">
              <XCircle className="mr-2 h-4 w-4 text-red-500" />
              Error Toast
            </Button>
            <Button onClick={showWarningToast} className="w-full" variant="outline">
              <AlertTriangle className="mr-2 h-4 w-4 text-orange-500" />
              Warning Toast
            </Button>
            <Button onClick={showInfoToast} className="w-full" variant="outline">
              <Info className="mr-2 h-4 w-4 text-blue-500" />
              Info Toast
            </Button>
          </CardContent>
        </Card>

        {/* Advanced Toasts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Advanced Features
            </CardTitle>
            <CardDescription>Loading states and promise-based notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={showLoadingToast} className="w-full" variant="outline">
              <Loader2 className="mr-2 h-4 w-4" />
              Loading Toast
            </Button>
            <Button onClick={showPromiseToast} className="w-full" variant="outline">
              <Zap className="mr-2 h-4 w-4" />
              Promise Toast
            </Button>
            <div className="pt-2">
              <Badge variant="secondary" className="text-xs">
                Auto-resolves success/error
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* API Patterns */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              API Operations
            </CardTitle>
            <CardDescription>Real-world API operation feedback patterns</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              onClick={simulateApiKeyCreation}
              className="w-full"
              variant="outline"
              disabled={isLoading}
            >
              <Key className="mr-2 h-4 w-4" />
              Create API Key
            </Button>
            <Button
              onClick={simulateWebhookUpdate}
              className="w-full"
              variant="outline"
              disabled={isLoading}
            >
              <Webhook className="mr-2 h-4 w-4" />
              Update Webhook
            </Button>
            <Button
              onClick={simulatePaymentProcessing}
              className="w-full"
              variant="outline"
              disabled={isLoading}
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Process Payment
            </Button>
          </CardContent>
        </Card>

        {/* Common Patterns */}
        <Card className="md:col-span-2 lg:col-span-3">
          <CardHeader>
            <CardTitle>Common UX Patterns</CardTitle>
            <CardDescription>Pre-built patterns for typical application scenarios</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Button
                onClick={showAuthenticationToasts}
                variant="outline"
                className="h-auto p-4 flex-col gap-2"
              >
                <Shield className="h-5 w-5" />
                <span className="text-sm">Auth Flow</span>
              </Button>
              <Button
                onClick={showDataOperationToasts}
                variant="outline"
                className="h-auto p-4 flex-col gap-2"
              >
                <CheckCircle className="h-5 w-5" />
                <span className="text-sm">Data Ops</span>
              </Button>
              <Button
                onClick={showNetworkErrorToast}
                variant="outline"
                className="h-auto p-4 flex-col gap-2"
              >
                <XCircle className="h-5 w-5" />
                <span className="text-sm">Network Error</span>
              </Button>
              <Button
                onClick={showBulkOperationToast}
                variant="outline"
                className="h-auto p-4 flex-col gap-2"
              >
                <Zap className="h-5 w-5" />
                <span className="text-sm">Bulk Operation</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Information */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Examples</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium">Basic Usage:</h4>
            <code className="block bg-muted p-2 rounded text-sm">
              {`import { toast } from '@/hooks/useToast';
toast.success('Operation completed!');`}
            </code>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium">API Pattern Usage:</h4>
            <code className="block bg-muted p-2 rounded text-sm">
              {`import { ApiToastService } from '@/services/api/apiToastInterceptor';
await ApiToastService.patterns.createApiKey(() => apiCall());`}
            </code>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium">Promise-based Usage:</h4>
            <code className="block bg-muted p-2 rounded text-sm">
              {`toast.promise(apiCall(), {
  loading: 'Saving...',
  success: 'Saved successfully!',
  error: 'Failed to save',
});`}
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
