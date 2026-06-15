/**
 * Cancel Subscription Dialog Component
 * A well-designed dialog for canceling subscription plans
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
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
import { AlertTriangle, CheckCircle, Loader2, XCircle, Calendar, Info, Shield } from 'lucide-react';

import { useTheme } from 'next-themes';
import { useCancelSubscription } from '@/hooks/useSubscriptionManagement';
import toast from '@/hooks/useToast';

interface CancelSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan?: string;
  currentPeriodEnd?: string;
  onSuccess?: () => void;
}

export const CancelSubscriptionDialog: React.FC<CancelSubscriptionDialogProps> = ({
  open,
  onOpenChange,
  currentPlan,
  currentPeriodEnd,
  onSuccess,
}) => {
  const { theme } = useTheme();
  const [cancelReason, setCancelReason] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);

  // Hooks for subscription management
  const cancelMutation = useCancelSubscription();

  const handleCancelSubscription = async () => {
    if (!isConfirmed) {
      toast.error('Please confirm that you want to cancel your subscription');
      return;
    }

    try {
      console.log('🔄 Initiating subscription cancellation...');
      
      const request = {
        reason: cancelReason || 'User requested cancellation',
        cancelAtPeriodEnd: true,
      };
      
      console.log('📤 Sending cancellation request:', request);
      
      await cancelMutation.mutateAsync(request);

      console.log('✅ Subscription cancellation completed');
      onOpenChange(false);
      setCancelReason('');
      setIsConfirmed(false);
      onSuccess?.();
    } catch (error) {
      console.error('💥 Cancellation failed:', error);
      
      // The error is already handled by the mutation's onError callback
      // But we can add additional logging here if needed
      if (error instanceof Error) {
        console.error('Error details:', {
          message: error.message,
          stack: error.stack,
        });
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getCancellationReasons = () => [
    'Too expensive',
    'Not using the service enough',
    'Found a better alternative',
    'Temporary pause',
    'Technical issues',
    'Customer service issues',
    'Other',
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`max-w-2xl ${theme === 'dark' ? 'bg-gray-900 border-red-700' : 'bg-white border-red-200'}`}
      >
        <DialogHeader className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-gradient-to-r from-red-500 to-orange-600">
              <XCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold text-red-600">
                Cancel Subscription
              </DialogTitle>
              <DialogDescription className="text-base">
                We're sorry to see you go. Please let us know why you're canceling.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] pr-4">
          <div className="space-y-6 py-4">
            {/* Warning Card */}
            <Card
              className={`border-2 ${theme === 'dark' ? 'border-orange-800 bg-orange-900/20' : 'border-orange-200 bg-orange-50'}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                  <div className="space-y-2">
                    <h4 className="font-semibold text-orange-800 dark:text-orange-200">
                      Important Information
                    </h4>
                    <ul className="text-sm text-orange-700 dark:text-orange-300 space-y-1">
                      <li>
                        • Your subscription will remain active until{' '}
                        {currentPeriodEnd
                          ? formatDate(currentPeriodEnd)
                          : 'the end of your billing period'}
                      </li>
                      <li>• You can reactivate your subscription anytime</li>
                      <li>• All your data will be preserved</li>
                      <li>• You'll lose access to premium features after the current period</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Plan Info */}
            {currentPlan && (
              <Card
                className={`bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20 ${theme === 'dark' ? 'bg-gray-900/20' : 'bg-gray-50'}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">Current Plan</h4>
                      <p className="text-sm text-muted-foreground">{currentPlan}</p>
                    </div>
                    <Badge variant="outline" className="border-blue-300 text-blue-700">
                      Active
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Cancellation Reason */}
            <div className="space-y-4">
              <Label className="text-lg font-semibold">Why are you canceling?</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {getCancellationReasons().map(reason => (
                  <Button
                    key={reason}
                    variant={cancelReason === reason ? 'default' : 'outline'}
                    className={`justify-start h-auto p-3 ${
                      cancelReason === reason
                        ? `bg-red-100 text-red-800 ${theme === 'dark' ? 'border-red-300 dark:bg-red-900/30 dark:text-red-200' : 'border-red-300'}`
                        : `hover:bg-gray-50 ${theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}`
                    }`}
                    onClick={() => setCancelReason(reason)}
                  >
                    <span className="text-sm">{reason}</span>
                  </Button>
                ))}
              </div>

              <div className="space-y-3">
                <Label htmlFor="cancel-reason-details">Additional Details (Optional)</Label>
                <Textarea
                  id="cancel-reason-details"
                  placeholder="Please provide more details about your cancellation reason..."
                  value={cancelReason === 'Other' ? cancelReason : ''}
                  onChange={e => setCancelReason(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>
            </div>

            {/* Confirmation */}
            <Card
              className={`border-2 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="confirm-cancellation"
                    checked={isConfirmed}
                    onChange={e => setIsConfirmed(e.target.checked)}
                    className="mt-1 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                  />
                  <div>
                    <Label htmlFor="confirm-cancellation" className="font-semibold">
                      I understand and want to cancel my subscription
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      By checking this box, you confirm that you want to cancel your subscription.
                      You can reactivate it anytime from your billing dashboard.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* What happens next */}
            <Card
              className={`bg-gradient-to-r from-blue-50 = ${theme === 'dark' ? 'bg-gray-900/20' : 'bg-gray-50'}`}
            >
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Info className="h-4 w-4 text-blue-600" />
                  What happens next?
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-green-600" />
                    <span>
                      Access continues until{' '}
                      {currentPeriodEnd ? formatDate(currentPeriodEnd) : 'billing period ends'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-blue-600" />
                    <span>Your data is safe and will be preserved</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>You can reactivate anytime from your dashboard</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>

        <DialogFooter className="space-y-3 sm:space-y-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-gray-300 hover:bg-gray-50"
          >
            Keep Subscription
          </Button>
          <Button
            onClick={handleCancelSubscription}
            disabled={!isConfirmed || cancelMutation.isPending}
            className="bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700"
          >
            {cancelMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <XCircle className="mr-2 h-4 w-4" />
            Cancel Subscription
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
