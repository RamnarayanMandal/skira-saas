/**
 * Network Health Monitoring Service
 * Detects connectivity issues and provides fallback mechanisms
 */

import { toast } from '@/components/ui/use-toast';

export interface NetworkStatus {
  isOnline: boolean;
  latency: number;
  lastCheck: Date;
  consecutiveFailures: number;
  isStable: boolean;
}

export interface ConnectivityTest {
  endpoint: string;
  timeout: number;
  success: boolean;
  latency: number;
  error?: string;
}

class NetworkHealthMonitor {
  private static instance: NetworkHealthMonitor;
  private status: NetworkStatus = {
    isOnline: navigator.onLine,
    latency: 0,
    lastCheck: new Date(),
    consecutiveFailures: 0,
    isStable: true,
  };

  private testEndpoints = [
    '/api/v1/health',
    '/api/v1/subscriptions/billing/history',
    '/api/v1/subscriptions/usage',
  ];

  private maxConsecutiveFailures = 3;
  private healthCheckInterval: NodeJS.Timeout | null = null;

  public static getInstance(): NetworkHealthMonitor {
    if (!NetworkHealthMonitor.instance) {
      NetworkHealthMonitor.instance = new NetworkHealthMonitor();
    }
    return NetworkHealthMonitor.instance;
  }

  public getStatus(): NetworkStatus {
    return { ...this.status };
  }

  public async checkConnectivity(): Promise<ConnectivityTest[]> {
    const tests: ConnectivityTest[] = [];

    for (const endpoint of this.testEndpoints) {
      const test = await this.testEndpoint(endpoint);
      tests.push(test);
    }

    this.updateStatus(tests);
    return tests;
  }

  private async testEndpoint(endpoint: string): Promise<ConnectivityTest> {
    const startTime = Date.now();
    const timeout = 5000; // 5 second timeout

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(endpoint, {
        method: 'HEAD', // Use HEAD for faster health checks
        signal: controller.signal,
        headers: {
          'Cache-Control': 'no-cache',
        },
      });

      clearTimeout(timeoutId);
      const latency = Date.now() - startTime;

      return {
        endpoint,
        timeout,
        success: response.ok,
        latency,
      };
    } catch (error) {
      const latency = Date.now() - startTime;
      return {
        endpoint,
        timeout,
        success: false,
        latency,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private updateStatus(tests: ConnectivityTest[]): void {
    const successfulTests = tests.filter(test => test.success);
    const failedTests = tests.filter(test => !test.success);

    if (failedTests.length > 0) {
      this.status.consecutiveFailures++;
      this.status.isStable = false;
    } else {
      this.status.consecutiveFailures = 0;
      this.status.isStable = true;
    }

    this.status.isOnline = successfulTests.length > 0;
    this.status.latency =
      successfulTests.length > 0
        ? successfulTests.reduce((sum, test) => sum + test.latency, 0) / successfulTests.length
        : 0;
    this.status.lastCheck = new Date();

    // Show user notification for connectivity issues
    if (this.status.consecutiveFailures >= this.maxConsecutiveFailures) {
      this.showConnectivityWarning();
    }
  }

  private showConnectivityWarning(): void {
    toast({
      title: 'Network Connectivity Issue',
      description: "We're experiencing connection problems. Some features may be unavailable.",
      variant: 'destructive',
      // duration: 10000, // Removed as it's not a valid toast option
    });
  }

  public startMonitoring(intervalMs: number = 30000): void {
    if (this.healthCheckInterval) {
      this.stopMonitoring();
    }

    this.healthCheckInterval = setInterval(async () => {
      await this.checkConnectivity();
    }, intervalMs);

    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.status.isOnline = true;
      this.status.consecutiveFailures = 0;
      this.status.isStable = true;
    });

    window.addEventListener('offline', () => {
      this.status.isOnline = false;
      this.status.isStable = false;
    });
  }

  public stopMonitoring(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
  }

  public isNetworkHealthy(): boolean {
    return this.status.isOnline && this.status.isStable;
  }

  public getRecommendedRetryDelay(): number {
    // Exponential backoff based on consecutive failures
    return Math.min(1000 * Math.pow(2, this.status.consecutiveFailures), 30000);
  }
}

export const networkHealthMonitor = NetworkHealthMonitor.getInstance();
