import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/store/authStore';
import { apiService } from '@/services/api/apiService';

export function TestToken() {
  const [testResult, setTestResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const { accessToken, isAuthenticated, user } = useAuthStore();

  const testToken = async () => {
    setIsLoading(true);
    setTestResult('Testing...');

    try {
      // Test the token with a simple API call
      const response = await apiService.get('/subscriptions/current');

      if (response.success) {
        setTestResult(`✅ Token is working! Response: ${JSON.stringify(response.data, null, 2)}`);
      } else {
        setTestResult(`❌ Token failed! Response: ${JSON.stringify(response, null, 2)}`);
      }
    } catch (error) {
      setTestResult(
        `❌ Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const setTestToken = () => {
    // Set the test token you provided
    const testToken =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWV0bW45N2cwMDAzejFqc3drN3phYm8xIiwibW9iaWxlTnVtYmVyIjoiKzkxNjM1MjM5NjMwMSIsInR5cGUiOiJhY2Nlc3MiLCJpYXQiOjE3NTYyODE4NTcsImp0aSI6Ijg0ZDMwZDcxNWNiN2YyODYzY2JjMTNhYTdlODgyMDdhIiwiZXhwIjoxNzU4ODczODU3LCJhdWQiOiJza2lyYS1jbGllbnQiLCJpc3MiOiJza2lyYS1iYWNrZW5kIn0.Wc5CUO8BbQZvmCA2cpS7j3hE8S-AxMj_4Quxrr1JD20';

    apiService.setAccessToken(testToken);
    setTestResult('✅ Test token set! Click "Test Token" to verify.');
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Token Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p>
            <strong>Authentication Status:</strong>{' '}
            {isAuthenticated ? '✅ Authenticated' : '❌ Not Authenticated'}
          </p>
          <p>
            <strong>User ID:</strong> {user?.id || 'Not set'}
          </p>
          <p>
            <strong>Organization ID:</strong> {user?.organizationId || 'Not set'}
          </p>
          <p>
            <strong>Token:</strong> {accessToken ? `${accessToken.substring(0, 20)}...` : 'Not set'}
          </p>
        </div>

        <div className="flex gap-2">
          <Button onClick={setTestToken} variant="outline">
            Set Test Token
          </Button>
          <Button onClick={testToken} disabled={isLoading}>
            {isLoading ? 'Testing...' : 'Test Token'}
          </Button>
        </div>

        {testResult && (
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <pre className="text-sm whitespace-pre-wrap">{testResult}</pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
