import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { frontendPaymentService } from '@/services/frontend-payment.service';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/hooks/useToast';

export const PaymentTest: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState<Record<string, unknown> | null>(null);
  const [razorpayResponse, setRazorpayResponse] = useState<Record<string, unknown> | null>(null);
  const { user } = useAuthStore();

  // Listen for payment success to capture Razorpay response
  React.useEffect(() => {
    const handlePaymentSuccess = (event: Event) => {
      const customEvent = event as CustomEvent;
      console.log('🧪 PaymentTest: Payment success event captured:', customEvent.detail);
      setRazorpayResponse(customEvent.detail);
    };

    window.addEventListener('payment-success', handlePaymentSuccess);
    return () => window.removeEventListener('payment-success', handlePaymentSuccess);
  }, []);

  const testPayment = async () => {
    setLoading(true);
    setDebugInfo(null);

    try {
      console.log('🧪 Starting payment test...');

      // Test 1: Check if user has organization
      if (!user?.organizationId) {
        toast.error('No organization ID found');
        setDebugInfo({ error: 'No organization ID' });
        return;
      }

      console.log('✅ User organization ID:', user.organizationId);

      // Test 2: Create checkout session
      const sessionRequest = {
        planId: 'plan_pro_monthly', // Use a test plan ID
        billingCycle: 'monthly' as const,
        organizationId: user.organizationId,
        userId: user.id,
        customerData: {
          name: user.name || 'Test User',
          email: user.email || 'test@example.com',
          phone: user.mobileNumber || '9999999999',
        },
        successUrl: `${window.location.origin}/payment-success`,
        cancelUrl: `${window.location.origin}/dashboard/billing?canceled=true`,
      };

      console.log('📤 Session request:', sessionRequest);

      const sessionResponse = await frontendPaymentService.createCheckoutSession(sessionRequest);
      console.log('📥 Session response:', sessionResponse);

      if (!sessionResponse.success || !sessionResponse.data) {
        throw new Error(sessionResponse.error || 'Failed to create session');
      }

      const sessionData = sessionResponse.data;
      console.log('✅ Session data received:', sessionData);

      // Test 3: Validate session data
      const validation = {
        hasKey: !!sessionData.key,
        keyFormat: sessionData.key?.startsWith('rzp_'),
        hasAmount: !!sessionData.amount,
        amountValid: sessionData.amount > 0,
        hasCurrency: sessionData.currency === 'INR',
        hasOrderId: !!sessionData.order_id,
        orderIdFormat: sessionData.order_id?.startsWith('order_'),
        hasPrefill: !!(sessionData.prefill?.name && sessionData.prefill?.email),
      };

      console.log('🔍 Validation results:', validation);

      if (!validation.keyFormat) {
        throw new Error('Invalid API key format');
      }

      if (!validation.amountValid) {
        throw new Error('Invalid amount');
      }

      if (!validation.hasCurrency) {
        throw new Error('Invalid currency');
      }

      if (!validation.hasOrderId) {
        console.warn(
          '⚠️ No order_id in API response - this indicates backend needs to create Razorpay orders'
        );
        // Don't throw error, let the payment service handle it with fallback
      }

      if (validation.hasOrderId && !validation.orderIdFormat) {
        throw new Error(
          'Invalid order ID format. Expected Razorpay order ID starting with "order_"'
        );
      }

      // Test 4: Initialize Razorpay
      console.log('🚀 Initializing Razorpay...');
      await frontendPaymentService.initializeRazorpayPayment(sessionData);

      console.log('✅ Payment test completed successfully');
      toast.success('Payment test completed!');

      setDebugInfo({
        success: true,
        sessionData,
        validation,
        message: 'Payment modal should be open',
      });
    } catch (error) {
      console.error('❌ Payment test failed:', error);

      setDebugInfo({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });

      toast.error(
        'Payment test failed: ' + (error instanceof Error ? error.message : 'Unknown error')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Payment Test & Debug</CardTitle>
        <CardDescription>Test the payment flow and debug Razorpay integration</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={testPayment} disabled={loading} className="w-full">
          {loading ? 'Testing...' : 'Run Payment Test'}
        </Button>

        {debugInfo && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">Test Results:</h3>
            <pre className="text-xs overflow-auto max-h-40">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </div>
        )}

        {razorpayResponse && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold mb-2 text-blue-800">Razorpay Response:</h3>
            <pre className="text-xs overflow-auto max-h-40 text-blue-700">
              {JSON.stringify(razorpayResponse, null, 2)}
            </pre>
            <div className="mt-2 text-xs text-blue-600">
              <p>
                <strong>Payment ID:</strong>{' '}
                {(razorpayResponse.razorpay_payment_id as string) ||
                  (razorpayResponse.payment_id as string) ||
                  'Not found'}
              </p>
              <p>
                <strong>Order ID:</strong>{' '}
                {(razorpayResponse.razorpay_order_id as string) ||
                  (razorpayResponse.order_id as string) ||
                  'Not found'}
              </p>
              <p>
                <strong>Signature:</strong>{' '}
                {(razorpayResponse.razorpay_signature as string) ||
                (razorpayResponse.signature as string)
                  ? 'Present'
                  : 'Not found'}
              </p>
              <p>
                <strong>Session ID:</strong> {(razorpayResponse.sessionId as string) || 'Not found'}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
