/**
 * Debug component for testing subscription cancellation
 * This component helps debug the 500 error issue
 */

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useCancelSubscription } from '@/hooks/useSubscriptionManagement';
import { cancelSubscription } from '@/services/subscriptionService';
import { API_ENDPOINTS } from '@/services/api/apiConfig';
import { apiService } from '@/services/api/apiService';

export const SubscriptionCancelTest: React.FC = () => {
  const [testReason, setTestReason] = useState('Test cancellation');
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const cancelMutation = useCancelSubscription();

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  const testDirectApiCall = async () => {
    setIsLoading(true);
    addResult('🔄 Testing direct API call...');
    
    try {
      const request = {
        cancelAtPeriodEnd: true,
        reason: testReason,
      };
      
      addResult(`📤 Request: ${JSON.stringify(request)}`);
      addResult(`🎯 Endpoint: ${API_ENDPOINTS.SUBSCRIPTIONS.CANCEL}`);
      
      const response = await cancelSubscription(request);
      
      addResult(`📡 Response: ${JSON.stringify(response)}`);
      
      if (response.success) {
        addResult('✅ Direct API call successful');
      } else {
        addResult(`❌ Direct API call failed: ${response.error}`);
      }
    } catch (error) {
      addResult(`💥 Direct API call error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testMutationHook = async () => {
    setIsLoading(true);
    addResult('🔄 Testing mutation hook...');
    
    try {
      const request = {
        cancelAtPeriodEnd: true,
        reason: testReason,
      };
      
      addResult(`📤 Request: ${JSON.stringify(request)}`);
      
      await cancelMutation.mutateAsync(request);
      
      addResult('✅ Mutation hook successful');
    } catch (error) {
      addResult(`❌ Mutation hook failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testRawApiService = async () => {
    setIsLoading(true);
    addResult('🔄 Testing raw API service...');
    
    try {
      const request = {
        cancelAtPeriodEnd: true,
        reason: testReason,
      };
      
      addResult(`📤 Request: ${JSON.stringify(request)}`);
      
      const response = await apiService.post(
        API_ENDPOINTS.SUBSCRIPTIONS.CANCEL,
        request,
        {
          timeout: 30000,
          skipAuth: false,
        }
      );
      
      addResult(`📡 Raw response: ${JSON.stringify(response)}`);
      
      if (response.success) {
        addResult('✅ Raw API service successful');
      } else {
        addResult(`❌ Raw API service failed: ${response.message || 'Unknown error'}`);
      }
    } catch (error) {
      addResult(`💥 Raw API service error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🔧 Subscription Cancellation Debug Tool
          <Badge variant="outline">Debug</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="test-reason">Test Reason</Label>
            <Textarea
              id="test-reason"
              value={testReason}
              onChange={(e) => setTestReason(e.target.value)}
              placeholder="Enter test cancellation reason..."
              className="mt-1"
            />
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={testDirectApiCall}
              disabled={isLoading}
              variant="outline"
            >
              Test Direct API Call
            </Button>
            <Button
              onClick={testMutationHook}
              disabled={isLoading}
              variant="outline"
            >
              Test Mutation Hook
            </Button>
            <Button
              onClick={testRawApiService}
              disabled={isLoading}
              variant="outline"
            >
              Test Raw API Service
            </Button>
            <Button
              onClick={clearResults}
              disabled={isLoading}
              variant="ghost"
            >
              Clear Results
            </Button>
          </div>
        </div>
        
        {testResults.length > 0 && (
          <div className="space-y-2">
            <Label>Test Results</Label>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg max-h-96 overflow-y-auto">
              {testResults.map((result, index) => (
                <div key={index} className="text-sm font-mono">
                  {result}
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="text-sm text-muted-foreground">
          <p><strong>Endpoint:</strong> {API_ENDPOINTS.SUBSCRIPTIONS.CANCEL}</p>
          <p><strong>Method:</strong> POST</p>
          <p><strong>Expected Request:</strong> {`{ cancelAtPeriodEnd: boolean, reason: string }`}</p>
        </div>
      </CardContent>
    </Card>
  );
};
