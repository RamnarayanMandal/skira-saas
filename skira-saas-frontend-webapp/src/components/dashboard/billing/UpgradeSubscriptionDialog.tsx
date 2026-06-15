/**
 * Upgrade Subscription Dialog Component
 * A well-designed dialog for upgrading subscription plans
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

import { Crown, Zap, Star, CheckCircle, Loader2, TrendingUp, ArrowRight } from 'lucide-react';

import { useTheme } from 'next-themes';
import { useSubscriptionPlans, useUpgradeSubscription } from '@/hooks/useSubscriptionManagement';
import toast from '@/hooks/useToast';

interface UpgradeSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const UpgradeSubscriptionDialog: React.FC<UpgradeSubscriptionDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const { theme } = useTheme();
  const [selectedPlan, setSelectedPlan] = useState('');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [couponCode, setCouponCode] = useState('');

  // Hooks for subscription management
  const { data: plans } = useSubscriptionPlans();
  const upgradeMutation = useUpgradeSubscription();

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'free':
        return <Star className="h-5 w-5 text-yellow-500" />;
      case 'pro':
      case 'professional':
        return <Zap className="h-5 w-5 text-blue-500" />;
      case 'enterprise':
        return <Crown className="h-5 w-5 text-purple-500" />;
      default:
        return <Star className="h-5 w-5 text-gray-500" />;
    }
  };

  const getPlanFeatures = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'pro':
        return [
          'Unlimited API calls',
          'Priority support',
          'Advanced analytics',
          'Custom integrations',
          'Team collaboration',
        ];
      case 'enterprise':
        return [
          'Everything in Pro',
          'Dedicated support',
          'Custom SLA',
          'Advanced security',
          'White-label options',
          'On-premise deployment',
        ];
      default:
        return ['Basic features'];
    }
  };

  const handleUpgradeSubscription = async () => {
    if (!selectedPlan) {
      toast.error('Please select a plan');
      return;
    }

    try {
      await upgradeMutation.mutateAsync({
        newPlanId: selectedPlan,
        billingCycle,
        couponCode: couponCode || undefined,
      });

      onOpenChange(false);
      setSelectedPlan('');
      setBillingCycle('monthly');
      setCouponCode('');
    } catch (error) {
      console.error('Upgrade failed:', error);
    }
  };

  const selectedPlanData = plans?.find(plan => plan.id === selectedPlan);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`max-w-4xl ${theme === 'dark' ? 'bg-gray-900 border-blue-700' : 'bg-white border-blue-200'}`}
      >
        <DialogHeader className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold">Upgrade Your Subscription</DialogTitle>
              <DialogDescription className="text-base">
                Choose the perfect plan for your needs and unlock powerful features
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] pr-4">
          <div className="space-y-6 py-4">
            {/* Plan Selection */}
            <div className="space-y-4">
              <Label className="text-lg font-semibold">Select Your Plan</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plans?.map(plan => (
                  <Card
                    key={plan.id}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                      selectedPlan === plan.id
                        ? `ring-2 ring-blue-500  ${theme === 'dark' ? 'bg-gray-900/20' : 'bg-gray-50'}`
                        : 'hover:ring-1 hover:ring-gray-300'
                    }`}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          {getPlanIcon(plan.displayName)}
                          <div>
                            <h3 className="font-semibold text-lg">{plan.displayName}</h3>
                            <p className="text-sm text-muted-foreground">{plan.description}</p>
                          </div>
                        </div>
                        {selectedPlan === plan.id && (
                          <CheckCircle className="h-6 w-6 text-blue-500" />
                        )}
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl font-bold">₹{plan.price}</span>
                          <span className="text-muted-foreground">/{plan.interval}</span>
                        </div>

                        <div className="space-y-2">
                          {getPlanFeatures(plan.displayName).map((feature, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm">
                              <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {selectedPlan && (
              <>
                <div
                  className={`border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} my-6`}
                />

                {/* Billing Cycle Selection */}
                <div className="space-y-4">
                  <Label className="text-lg font-semibold">Billing Cycle</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card
                      className={`cursor-pointer transition-all duration-200 ${
                        billingCycle === 'monthly'
                          ? `ring-2 ring-blue-500 ${theme === 'dark' ? 'bg-gray-900/20' : 'bg-gray-50'}`
                          : 'hover:ring-1 hover:ring-gray-300'
                      }`}
                      onClick={() => setBillingCycle('monthly')}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold">Monthly</h4>
                            <p className="text-sm text-muted-foreground">
                              Pay monthly, cancel anytime
                            </p>
                          </div>
                          {billingCycle === 'monthly' && (
                            <CheckCircle className="h-5 w-5 text-blue-500" />
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    <Card
                      className={`cursor-pointer transition-all duration-200 ${
                        billingCycle === 'annual'
                          ? `ring-2 ring-blue-500 ${theme === 'dark' ? 'bg-gray-900/20' : 'bg-gray-50'}`
                          : 'hover:ring-1 hover:ring-gray-300'
                      }`}
                      onClick={() => setBillingCycle('annual')}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold">Annual</h4>
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                Save 20%
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Best value, billed annually
                            </p>
                          </div>
                          {billingCycle === 'annual' && (
                            <CheckCircle className="h-5 w-5 text-blue-500" />
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Coupon Code */}
                <div className="space-y-3">
                  <Label htmlFor="coupon-code" className="text-lg font-semibold">
                    Coupon Code (Optional)
                  </Label>
                  <div className="flex gap-3">
                    <Input
                      id="coupon-code"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value)}
                      className="flex-1"
                    />
                    <Button variant="outline" size="sm">
                      Apply
                    </Button>
                  </div>
                </div>

                {/* Summary */}
                {selectedPlanData && (
                  <Card
                    className={`bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 ${theme === 'dark' ? 'bg-gray-900/20' : 'bg-gray-50'}`}
                  >
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Plan:</span>
                          <span className="font-medium">{selectedPlanData.displayName}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Billing:</span>
                          <span className="font-medium capitalize">{billingCycle}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Price:</span>
                          <span className="font-bold text-lg">
                            ₹{selectedPlanData.price}/{selectedPlanData.interval}
                          </span>
                        </div>
                        {billingCycle === 'annual' && (
                          <div className="flex justify-between items-center text-green-600">
                            <span>Annual Savings:</span>
                            <span className="font-semibold">
                              ₹{(parseFloat(selectedPlanData.price) * 12 * 0.2).toFixed(0)}
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </ScrollArea>

        <DialogFooter className="space-y-3 sm:space-y-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleUpgradeSubscription}
            disabled={!selectedPlan || upgradeMutation.isPending}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          >
            {upgradeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <ArrowRight className="mr-2 h-4 w-4" />
            Upgrade Now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
