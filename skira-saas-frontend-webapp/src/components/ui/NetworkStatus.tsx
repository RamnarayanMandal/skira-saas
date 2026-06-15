/**
 * Network Status Component
 * Shows current network connectivity status and provides troubleshooting options
 */

import React, { useEffect, useState } from 'react';
import { AlertCircle, Wifi, WifiOff, RefreshCw, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { networkHealthMonitor, NetworkStatus } from '@/services/api/networkHealth';

interface NetworkStatusProps {
  showDetails?: boolean;
  className?: string;
}

export const NetworkStatusIndicator: React.FC<NetworkStatusProps> = ({
  showDetails = false,
  className = '',
}) => {
  const [status, setStatus] = useState<NetworkStatus>(networkHealthMonitor.getStatus());
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    // Start monitoring when component mounts
    networkHealthMonitor.startMonitoring(30000); // Check every 30 seconds

    // Update status when it changes
    const updateStatus = () => {
      setStatus(networkHealthMonitor.getStatus());
    };

    // Listen for online/offline events
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);

    // Initial status check
    updateStatus();

    return () => {
      window.removeEventListener('online', updateStatus);
      window.removeEventListener('offline', updateStatus);
    };
  }, []);

  const handleManualCheck = async () => {
    setIsChecking(true);
    try {
      await networkHealthMonitor.checkConnectivity();
      setStatus(networkHealthMonitor.getStatus());
    } catch (error) {
      console.error('Manual network check failed:', error);
    } finally {
      setIsChecking(false);
    }
  };

  const getStatusIcon = () => {
    if (!status.isOnline) {
      return <WifiOff className="h-4 w-4 text-red-500" />;
    }
    if (!status.isStable) {
      return <AlertCircle className="h-4 w-4 text-yellow-500" />;
    }
    return <Wifi className="h-4 w-4 text-green-500" />;
  };

  const getStatusText = () => {
    if (!status.isOnline) {
      return 'Offline';
    }
    if (!status.isStable) {
      return 'Unstable';
    }
    return 'Connected';
  };

  const getStatusColor = () => {
    if (!status.isOnline) {
      return 'bg-red-100 text-red-800 border-red-200';
    }
    if (!status.isStable) {
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
    return 'bg-green-100 text-green-800 border-green-200';
  };

  if (!showDetails) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {getStatusIcon()}
        <span className="text-sm font-medium">{getStatusText()}</span>
        {status.latency > 0 && (
          <Badge variant="secondary" className="text-xs">
            {status.latency}ms
          </Badge>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Status Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <h3 className="font-medium">Network Status</h3>
            <p className="text-sm text-muted-foreground">
              {status.isOnline ? 'Connected to the internet' : 'No internet connection'}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleManualCheck}
          disabled={isChecking}
        >
          {isChecking ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Check
        </Button>
      </div>

      {/* Status Details */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">Status:</span>
          <Badge className={`ml-2 ${getStatusColor()}`}>
            {getStatusText()}
          </Badge>
        </div>
        <div>
          <span className="text-muted-foreground">Latency:</span>
          <span className="ml-2 font-medium">
            {status.latency > 0 ? `${status.latency}ms` : 'Unknown'}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Last Check:</span>
          <span className="ml-2 font-medium">
            {status.lastCheck.toLocaleTimeString()}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Failures:</span>
          <span className="ml-2 font-medium">
            {status.consecutiveFailures}
          </span>
        </div>
      </div>

      {/* Warnings */}
      {!status.isOnline && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Network Offline</AlertTitle>
          <AlertDescription>
            You're currently offline. Please check your internet connection and try again.
          </AlertDescription>
        </Alert>
      )}

      {status.isOnline && !status.isStable && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Unstable Connection</AlertTitle>
          <AlertDescription>
            Your connection is unstable. Some features may not work properly.
          </AlertDescription>
        </Alert>
      )}

      {status.consecutiveFailures >= 3 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Connection Issues</AlertTitle>
          <AlertDescription>
            We've detected {status.consecutiveFailures} consecutive connection failures. 
            This may indicate a network problem.
          </AlertDescription>
        </Alert>
      )}

      {/* Troubleshooting Tips */}
      {(!status.isOnline || !status.isStable) && (
        <div className="rounded-lg border bg-muted p-4">
          <h4 className="font-medium mb-2">Troubleshooting Tips:</h4>
          <ul className="text-sm space-y-1 text-muted-foreground">
            <li>• Check your internet connection</li>
            <li>• Try refreshing the page</li>
            <li>• Disable VPN if you're using one</li>
            <li>• Check if the service is down</li>
            <li>• Contact support if the problem persists</li>
          </ul>
        </div>
      )}

      {/* Success Message */}
      {status.isOnline && status.isStable && status.consecutiveFailures === 0 && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertTitle>Connection Healthy</AlertTitle>
          <AlertDescription>
            Your network connection is stable and working properly.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default NetworkStatusIndicator;
