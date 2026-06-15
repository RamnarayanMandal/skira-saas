/**
 * Subscription Plans Tab Component
 * Enhanced with payment flow UI and checkout process
 */

import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Star, Zap, Crown, ArrowRight, Loader2, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
// import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/useToast';
import { useAuthStore } from '@/store/authStore';
import { type SubscriptionPlan } from '@/services/subscriptionService';
import { PaymentFlowDialog } from './PaymentFlowDialog';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { useQueryClient } from '@tanstack/react-query';

interface SubscriptionPlansTabProps {
  organizationId?: string;
  currentPlan?: string;
  onPlanChange?: (planId: string) => void;
}

export const SubscriptionPlansTab = React.memo<SubscriptionPlansTabProps>(
  ({ currentPlan, onPlanChange }) => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const queryClient = useQueryClient();

    const [billingCycle, setBillingCycle] = useState<'month' | 'year'>('month');
    const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
    const [showPaymentDialog, setShowPaymentDialog] = useState(false);

    // Use React Query for data fetching
    const { data: plansData, isLoading, error, refetch } = useSubscriptionPlans();

    const plans = useMemo(() => plansData || [], [plansData]);

   



    const handleSubscribe = useCallback(
      async (plan: SubscriptionPlan) => {
        if (!user) {
          toast.error('Please log in to subscribe to a plan');
          navigate('/login');
          return;
        }


        setSelectedPlan(plan);
        setShowPaymentDialog(true);
      },
      [user, navigate]
    );

    const handlePaymentSuccess = useCallback(() => {
      onPlanChange?.(selectedPlan?.id || '');

      // Invalidate and refetch plans immediately after payment success
      queryClient.invalidateQueries({ queryKey: ['subscription-plans'] });
      refetch();

      // Show success message locally
      if (selectedPlan) {
        toast.success(`Welcome to ${selectedPlan.displayName}!`, {
          description: 'Your subscription is now active. You can access all premium features.',
          duration: 6000,
        });
      }
    }, [onPlanChange, selectedPlan, refetch, queryClient]);

    const handleBillingCycleChange = useCallback((cycle: 'month' | 'year') => {
      setBillingCycle(cycle);
    }, []);

    const getPlanIcon = useCallback((planName: string) => {
      const name = planName?.toLowerCase() || 'default';
      switch (name) {
        case 'free':
          return <Star className="h-6 w-6" />;
        case 'pro':
          return <Zap className="h-6 w-6" />;
        case 'enterprise':
          return <Crown className="h-6 w-6" />;
        default:
          return <Star className="h-6 w-6" />;
      }
    }, []);

    const formatPrice = useCallback((price: string) => {
      const numPrice = parseInt(price);
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
      }).format(numPrice);
    }, []);

    const getAnnualSavings = useCallback((monthlyPrice: string) => {
      const monthly = parseInt(monthlyPrice);
      const annual = monthly * 12;
      const discountedAnnual = annual * 0.8; // 20% discount
      return annual - discountedAnnual;
    }, []);

    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading subscription plans...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">Failed to load subscription plans</p>
          <Button onClick={() => refetch()} variant="outline">
            Try Again
          </Button>
        </div>
      );
    }

    if (!plans || plans.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">No subscription plans available</p>
          <Button onClick={() => refetch()} variant="outline">
            Refresh
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-6">


        {/* Billing Cycle Toggle */}
        <div className="flex justify-center">
          <div className="bg-muted rounded-lg p-1">
            <Button
              variant={billingCycle === 'month' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleBillingCycleChange('month')}
            >
              Monthly
            </Button>
            <Button
              variant={billingCycle === 'year' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleBillingCycleChange('year')}
            >
              Yearly
              <Badge variant="secondary" className="ml-1 text-xs">
                Save 20%
              </Badge>
            </Button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isCurrentPlan = currentPlan === plan.id;
            const isPopular = plan.name.toLowerCase() === 'pro';

            return (
              <Card
                key={plan.id}
                className={`relative transition-all duration-200 hover:shadow-lg ${
                  isCurrentPlan ? 'ring-2 ring-blue-500 bg-blue-50/50' : ''
                } ${isPopular ? 'border-blue-500' : ''}`}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-blue-500 text-white px-3 py-1">Most Popular</Badge>
                  </div>
                )}

                {isCurrentPlan && (
                  <div className="absolute -top-3 right-4">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Current Plan
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className="flex items-center justify-center mb-2">
                    {getPlanIcon(plan.name || 'default')}
                  </div>
                  <CardTitle className="text-xl">{plan.displayName || plan.name || 'Plan'}</CardTitle>
                  <CardDescription>{plan.description || 'No description available'}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Pricing */}
                  <div className="text-center">
                    <div className="text-3xl font-bold">
                      {billingCycle === 'year'
                        ? formatPrice((parseInt(plan.price || '0') * 12 * 0.8).toString()) // 20% discount
                        : formatPrice(plan.price || '0')}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      per {billingCycle === 'year' ? 'year' : 'month'}
                    </div>
                    {billingCycle === 'year' && (
                      <div className="text-xs text-green-600 mt-1">
                        Save {formatPrice(getAnnualSavings(plan.price || '0').toString())} annually
                      </div>
                    )}
                  </div>

                  {/* Features */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium mb-2">Features:</div>
                    {(plan.features) && plan.features.length > 0 ? (
                      <>
                        {plan.features.slice(0, 5).map((feature: string, index: number) => (
                          <div key={index} className="flex items-center space-x-2">
                            <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                            <span className="text-sm">{feature}</span>
                          </div>
                        ))}
                        {plan.features.length > 5 && (
                          <div className="text-xs text-muted-foreground">
                            +{plan.features.length - 5} more features
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-sm text-muted-foreground">
                        No features listed for this plan
                      </div>
                    )}
                  </div>

                  {/* API Limits */}
                  <div className="bg-muted p-3 rounded-lg">
                    <div className="text-center">
                      <div className="text-lg font-semibold">
                        {typeof plan.apiLimit === 'number' 
                          ? plan.apiLimit.toLocaleString() 
                          : 'Unlimited'
                        }
                      </div>
                      <div className="text-xs text-muted-foreground">API calls per month</div>
                    </div>
                  </div>
                </CardContent>

                <CardFooter>
                  {isCurrentPlan ? (
                    <div className="w-full space-y-2">
                      <Button
                        variant="outline"
                        disabled
                        className="w-full bg-green-50 border-green-200 text-green-800 hover:bg-green-100"
                      >
                        <Check className="mr-2 h-4 w-4" />
                        Current Plan
                      </Button>
                      <div className="text-xs text-center text-muted-foreground">
                        You're currently on this plan
                      </div>
                    </div>
                  ) : (
                    <Button
                      onClick={() => handleSubscribe(plan)}
                      className="bg-gradient-to-r w-full from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      <CreditCard className="mr-2 h-4 w-4" />
                      Subscribe Now
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* Payment Dialog */}
        {selectedPlan && (
          <PaymentFlowDialog
            plan={selectedPlan}
            billingCycle={billingCycle === 'month' ? 'monthly' : 'yearly'}
            open={showPaymentDialog}
            onOpenChange={setShowPaymentDialog}
            onSuccess={handlePaymentSuccess}
          />
        )}
      </div>
    );
  }
);

SubscriptionPlansTab.displayName = 'SubscriptionPlansTab';
