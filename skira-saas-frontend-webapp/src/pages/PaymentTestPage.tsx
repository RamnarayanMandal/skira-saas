import React, { useState } from 'react';
import { PaymentButton } from '../components/PaymentButton';
import { SimplePaymentExample } from '../components/SimplePaymentExample';
import { TestToken } from '../components/TestToken';
import { frontendPaymentService } from '../services/frontend-payment.service';
import { useAuthStore } from '@/store/authStore';
import { getSubscriptionPlans, type SubscriptionPlan } from '@/services/subscriptionService';

/**
 * Payment Test Page
 * Demonstrates the new Razorpay integration
 */
export const PaymentTestPage: React.FC = () => {
  const { user } = useAuthStore();
  const [healthStatus, setHealthStatus] = useState<string>('');
  const [availablePlans, setAvailablePlans] = useState<SubscriptionPlan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('plan_pro');

  const checkHealth = async () => {
    try {
      setHealthStatus('Checking...');
      const health = await frontendPaymentService.getPaymentHealth();
      if (health.success && health.data) {
        setHealthStatus(`✅ Health check passed: ${JSON.stringify(health.data)}`);
      } else {
        setHealthStatus(`❌ Health check failed: ${health.error}`);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setHealthStatus(`❌ Health check failed: ${errorMessage}`);
    }
  };

  const fetchAvailablePlans = async () => {
    try {
      setLoadingPlans(true);
      const plansResponse = await getSubscriptionPlans();
      if (plansResponse.success && plansResponse.data?.plans) {
        setAvailablePlans(plansResponse.data.plans);
        // Set the first paid plan as default
        const paidPlans = plansResponse.data.plans.filter(
          (plan: SubscriptionPlan) => Number(plan.price) > 0
        );
        if (paidPlans.length > 0) {
          setSelectedPlanId(paidPlans[0].id);
        }
      } else {
        setAvailablePlans([]);
      }
    } catch (error: unknown) {
      console.error('Failed to fetch plans:', error);
      setAvailablePlans([]);
    } finally {
      setLoadingPlans(false);
    }
  };

  const getSelectedPlan = () => {
    return availablePlans.find(plan => plan.id === selectedPlanId);
  };

  // Check if user is authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Authentication Required</h1>
            <p className="text-gray-600">Please log in to test the payment integration.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Razorpay Payment Integration Test
          </h1>
          <p className="text-gray-600">
            Test the new payment flow with proper Razorpay integration
          </p>
          <div className="mt-4 text-sm text-gray-500">
            <p>
              <strong>Logged in as:</strong> {user.name} ({user.email})
            </p>
            <p>
              <strong>Organization:</strong> {user.organizationId}
            </p>
          </div>
        </div>

        {/* Token Test Section */}
        <div className="mb-8">
          <TestToken />
        </div>

        {/* Available Plans Section */}
        <div className="mb-8 bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">
            📋 Available Subscription Plans
          </h3>

          <div className="space-y-4">
            <button
              onClick={fetchAvailablePlans}
              disabled={loadingPlans}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loadingPlans ? 'Loading...' : 'Fetch Available Plans'}
            </button>

            {availablePlans.length > 0 && (
              <div className="bg-white rounded border p-4">
                <h4 className="font-medium text-blue-800 mb-2">Available Plans:</h4>
                <div className="space-y-2">
                  {availablePlans.map((plan, index) => (
                    <div key={index} className="text-sm">
                      <p>
                        <strong>ID:</strong> {plan.id}
                      </p>
                      <p>
                        <strong>Name:</strong> {plan.name}
                      </p>
                      <p>
                        <strong>Price:</strong> {plan.price} {plan.currency}
                      </p>
                      <hr className="my-2" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Plan Selector */}
        {availablePlans.length > 0 && (
          <div className="mb-8 bg-green-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-green-900 mb-4">
              🎯 Select Plan for Payment Test
            </h3>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="plan-select"
                  className="block text-sm font-medium text-green-800 mb-2"
                >
                  Choose a plan to test:
                </label>
                <select
                  id="plan-select"
                  value={selectedPlanId}
                  onChange={e => setSelectedPlanId(e.target.value)}
                  className="w-full px-3 py-2 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {availablePlans
                    .filter(plan => Number(plan.price) > 0) // Only show paid plans
                    .map(plan => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name} - ₹{plan.price} {plan.currency}
                      </option>
                    ))}
                </select>
              </div>

              {getSelectedPlan() && (
                <div className="bg-white rounded border p-3">
                  <p className="text-sm">
                    <strong>Selected Plan:</strong> {getSelectedPlan()?.name} (₹
                    {getSelectedPlan()?.price})
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Method 1: Using PaymentButton Component */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Method 1: PaymentButton Component</h2>
            <p className="text-gray-600 mb-4">
              Ready-to-use React component with built-in styling and error handling.
            </p>

            <PaymentButton
              planId={selectedPlanId}
              onSuccess={data => {
                console.log('Payment successful!', data);
                alert('Payment completed successfully!');
              }}
              onError={error => {
                console.error('Payment failed:', error);
                alert(`Payment failed: ${error}`);
              }}
              onCancel={() => {
                console.log('Payment cancelled');
                alert('Payment was cancelled');
              }}
              className="w-full"
            >
              Subscribe to {getSelectedPlan()?.name || 'Selected'} Plan
            </PaymentButton>

            <div className="mt-4 text-sm text-gray-500">
              <p>
                <strong>Features:</strong>
              </p>
              <ul className="list-disc list-inside mt-2">
                <li>Beautiful gradient button</li>
                <li>Loading states</li>
                <li>Error handling</li>
                <li>Success/cancel callbacks</li>
              </ul>
            </div>
          </div>

          {/* Method 2: Simple Payment Example */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Method 2: Simple Payment Example</h2>
            <p className="text-gray-600 mb-4">
              Basic implementation with manual service calls and custom UI.
            </p>

            <SimplePaymentExample />

            <div className="mt-4 text-sm text-gray-500">
              <p>
                <strong>Features:</strong>
              </p>
              <ul className="list-disc list-inside mt-2">
                <li>Manual service integration</li>
                <li>Custom UI components</li>
                <li>Detailed logging</li>
                <li>Test card information</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Test Information */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">🧪 Test Information</h3>

          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-medium text-blue-800 mb-2">Test Card Details</h4>
              <div className="text-sm text-blue-700">
                <p>
                  <strong>Card Number:</strong> 4111 1111 1111 1111
                </p>
                <p>
                  <strong>Expiry:</strong> Any future date
                </p>
                <p>
                  <strong>CVV:</strong> Any 3 digits
                </p>
                <p>
                  <strong>Name:</strong> Any name
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-blue-800 mb-2">Test UPI</h4>
              <div className="text-sm text-blue-700">
                <p>
                  <strong>UPI ID:</strong> success@razorpay
                </p>
                <p>
                  <strong>Note:</strong> Use any amount
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-blue-800 mb-2">Expected Flow</h4>
              <div className="text-sm text-blue-700">
                <p>1. Select a plan</p>
                <p>2. Click payment button</p>
                <p>3. Razorpay modal opens</p>
                <p>4. Complete payment</p>
              </div>
            </div>
          </div>
        </div>

        {/* API Health Check */}
        <div className="mt-8 bg-green-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-green-900 mb-4">🔍 API Health Check</h3>

          <div className="space-y-4">
            <button
              onClick={checkHealth}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Check API Health
            </button>

            {healthStatus && (
              <div className="p-3 bg-white rounded border">
                <p className="text-sm font-mono">{healthStatus}</p>
              </div>
            )}
          </div>
        </div>

        {/* Troubleshooting */}
        <div className="mt-8 bg-yellow-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-yellow-900 mb-4">🔧 Troubleshooting</h3>

          <div className="text-sm text-yellow-800">
            <p className="mb-2">
              <strong>If payment modal doesn't open:</strong>
            </p>
            <ul className="list-disc list-inside mb-4">
              <li>Check browser console for errors</li>
              <li>Ensure access token is valid</li>
              <li>Verify backend is running</li>
              <li>Check network connectivity</li>
            </ul>

            <p className="mb-2">
              <strong>If payment fails:</strong>
            </p>
            <ul className="list-disc list-inside">
              <li>Use the provided test card details</li>
              <li>Check Razorpay dashboard for errors</li>
              <li>Verify environment variables</li>
              <li>Check backend logs</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentTestPage;
