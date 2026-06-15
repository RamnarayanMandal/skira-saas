/**
 * Payment Provider Setup Example
 * Demonstrates the payment provider setup functionality
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PaymentProviderSetup } from '@/components/dashboard/billing/PaymentProviderSetup';
import { useAuthStore } from '@/store/authStore';

export function PaymentProviderSetupExample() {
  const { user } = useAuthStore();

  if (!user?.organizationId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Payment Provider Setup Example</CardTitle>
          <CardDescription>Please log in to access this feature</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            You need to be logged in with an organization to configure payment providers.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Payment Provider Setup</h1>
        <p className="text-muted-foreground">
          Configure Razorpay payment gateway for your organization
        </p>
      </div>

      <PaymentProviderSetup organizationId={user.organizationId} />

      <Card>
        <CardHeader>
          <CardTitle>Backend Integration</CardTitle>
          <CardDescription>Example API calls for payment provider setup</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Setup Payment Provider</h4>
            <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
              {`// Setup Razorpay for your organization
const setupPaymentProvider = async () => {
  const response = await fetch('/api/enterprise/payments/setup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': \`Bearer \${accessToken}\`
    },
    body: JSON.stringify({
      provider: 'razorpay',
      organizationId: 'your_org_id',
      config: {
        keyId: 'rzp_test_xxxxxxxx',
        keySecret: 'xxxxxxxxxxxxxxxx',
        webhookSecret: 'webhook_secret_key'
      }
    })
  });

  const result = await response.json();
  console.log('Provider setup:', result);
};`}
            </pre>
          </div>

          <div>
            <h4 className="font-medium mb-2">Get Provider Status</h4>
            <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
              {`// Get payment provider status
const getProviderStatus = async (organizationId) => {
  const response = await fetch(\`/api/enterprise/payments/status/\${organizationId}\`, {
    headers: {
      'Authorization': \`Bearer \${accessToken}\`
    }
  });

  const result = await response.json();
  console.log('Provider status:', result);
};`}
            </pre>
          </div>

          <div>
            <h4 className="font-medium mb-2">Update Provider Configuration</h4>
            <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
              {`// Update payment provider configuration
const updatePaymentProvider = async () => {
  const response = await fetch(\`/api/enterprise/payments/setup/\${organizationId}\`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': \`Bearer \${accessToken}\`
    },
    body: JSON.stringify({
      provider: 'razorpay',
      organizationId: 'your_org_id',
      config: {
        keyId: 'rzp_live_xxxxxxxx',
        keySecret: 'xxxxxxxxxxxxxxxx',
        webhookSecret: 'new_webhook_secret'
      }
    })
  });

  const result = await response.json();
  console.log('Provider update:', result);
};`}
            </pre>
          </div>

          <div>
            <h4 className="font-medium mb-2">Remove Provider</h4>
            <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
              {`// Remove payment provider
const removePaymentProvider = async (organizationId) => {
  const response = await fetch(\`/api/enterprise/payments/setup/\${organizationId}\`, {
    method: 'DELETE',
    headers: {
      'Authorization': \`Bearer \${accessToken}\`
    }
  });

  const result = await response.json();
  console.log('Provider removal:', result);
};`}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
