/**
 * Subscription Debug Component
 * Shows current subscription data and loading states for debugging
 */

// import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useBillingData } from '@/hooks/useBillingData';
import { useAuthStore } from '@/store/authStore';

export function SubscriptionDebug() {
  const { user } = useAuthStore();
  const { subscription, subscriptionsLoading, subscriptionsError, refetchSubscriptions } =
    useBillingData();

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle>Subscription Debug Info</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold mb-2">User Info</h3>
            <pre className="text-sm bg-muted p-2 rounded">
              {JSON.stringify(
                {
                  id: user?.id,
                  organizationId: user?.organizationId,
                  name: user?.name,
                  email: user?.email,
                },
                null,
                2
              )}
            </pre>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Loading States</h3>
            <pre className="text-sm bg-muted p-2 rounded">
              {JSON.stringify(
                {
                  subscriptionsLoading,
                  hasError: !!subscriptionsError,
                  error: subscriptionsError?.message,
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Subscription Data</h3>
          <pre className="text-sm bg-muted p-4 rounded max-h-96 overflow-auto">
            {JSON.stringify(subscription, null, 2)}
          </pre>
        </div>

        <div className="flex gap-2">
          <Button onClick={() => refetchSubscriptions()} variant="outline">
            Refresh Subscription
          </Button>
          <Button
            onClick={() => {
              console.log('🔍 Manual subscription check');
              console.log('Current subscription:', subscription);
              console.log('Loading state:', subscriptionsLoading);
              console.log('Error:', subscriptionsError);
            }}
            variant="outline"
          >
            Log to Console
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
