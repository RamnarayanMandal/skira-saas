/**
 * Payment Success Modal
 * Displayed as a modal after successful payment completion
 */

import React from 'react';
import { CheckCircle, ArrowRight, Download, Mail, CreditCard, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from '@/hooks/useToast';
import { useTheme } from 'next-themes';

interface PaymentSuccessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paymentDetails?: {
    paymentId?: string;
    orderId?: string;
    amount?: string;
    planName?: string;
  };
  onContinue?: () => void;
}

export const PaymentSuccessModal: React.FC<PaymentSuccessModalProps> = ({
  open,
  onOpenChange,
  paymentDetails,
  onContinue,
}) => {
  const { theme } = useTheme();

  const handleContinue = () => {
    onOpenChange(false);
    if (onContinue) {
      onContinue();
    }
  };

  const handleDownloadInvoice = () => {
    toast.info('Invoice download feature coming soon!');
  };

  const handleEmailInvoice = () => {
    toast.info('Email invoice feature coming soon!');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto z-[9999]">
        <DialogTitle className="sr-only">Payment Successful</DialogTitle>
        <DialogDescription className="sr-only">
          Your payment has been processed successfully and your subscription is now active
        </DialogDescription>
        <div className="relative">
          {/* Close Button */}
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-2 right-2 z-10"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-4 w-4" />
          </Button>

          {/* Success Header */}
          <div className="text-center mb-6">
            <div className="flex items-center justify-center mb-4">
              <div
                className={`w-16 h-16 ${theme === 'dark' ? 'bg-green-900' : 'bg-green-100'} rounded-full flex items-center justify-center`}
              >
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            </div>
            <h1
              className={`text-3xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'} mb-3`}
            >
              Payment Successful!
            </h1>
            <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-4`}>
              Thank you for your purchase. Your subscription has been activated.
            </p>
            <Badge
              className={`${theme === 'dark' ? 'bg-green-900' : 'bg-green-100'} text-green-800 px-3 py-1 text-sm font-semibold`}
            >
              Subscription Active
            </Badge>
          </div>

          {/* Success Details */}
          <Card className={`shadow-lg border-0 ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'}`}>
            <CardHeader className="text-center pb-4">
              <CardTitle
                className={`text-xl font-bold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}
              >
                Welcome to Skira!
              </CardTitle>
              <CardDescription
                className={`text-base ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}
              >
                Your subscription is now active and ready to use
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Payment Details */}
              {paymentDetails && (
                <div
                  className={`${theme === 'dark' ? 'bg-green-900/50' : 'bg-green-50'} rounded-lg p-4 border border-green-200`}
                >
                  <h3
                    className={`font-semibold ${theme === 'dark' ? 'text-green-100' : 'text-green-900'} mb-3 flex items-center text-sm`}
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Payment Details
                  </h3>
                  <div className="space-y-2 text-xs">
                    {paymentDetails.paymentId && (
                      <div className="flex justify-between">
                        <span
                          className={`${theme === 'dark' ? 'text-green-100' : 'text-green-700'} font-medium`}
                        >
                          Payment ID:
                        </span>
                        <span
                          className={`${theme === 'dark' ? 'text-green-100' : 'text-green-800'} font-mono`}
                        >
                          {paymentDetails.paymentId}
                        </span>
                      </div>
                    )}
                    {paymentDetails.orderId && (
                      <div className="flex justify-between">
                        <span
                          className={`${theme === 'dark' ? 'text-green-100' : 'text-green-700'} font-medium`}
                        >
                          Order ID:
                        </span>
                        <span
                          className={`${theme === 'dark' ? 'text-green-100' : 'text-green-800'} font-mono`}
                        >
                          {paymentDetails.orderId}
                        </span>
                      </div>
                    )}
                    {paymentDetails.amount && (
                      <div className="flex justify-between">
                        <span
                          className={`${theme === 'dark' ? 'text-green-100' : 'text-green-700'} font-medium`}
                        >
                          Amount:
                        </span>
                        <span
                          className={`${theme === 'dark' ? 'text-green-100' : 'text-green-800'} font-semibold`}
                        >
                          ₹{paymentDetails.amount}
                        </span>
                      </div>
                    )}
                    {paymentDetails.planName && (
                      <div className="flex justify-between">
                        <span
                          className={`${theme === 'dark' ? 'text-green-100' : 'text-green-700'} font-medium`}
                        >
                          Plan:
                        </span>
                        <span
                          className={`${theme === 'dark' ? 'text-green-100' : 'text-green-800'} font-semibold`}
                        >
                          {paymentDetails.planName}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* What's Next */}
              <div
                className={`${theme === 'dark' ? 'bg-blue-900/50' : 'bg-blue-50'} rounded-lg p-4`}
              >
                <h3
                  className={`font-semibold ${theme === 'dark' ? 'text-blue-100' : 'text-blue-900'} mb-3 text-sm`}
                >
                  What's Next?
                </h3>
                <div
                  className={`space-y-2 text-xs ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      1
                    </div>
                    <span className={`${theme === 'dark' ? 'text-blue-100' : 'text-blue-800'}`}>
                      Access your dashboard to manage your API keys
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      2
                    </div>
                    <span className={`${theme === 'dark' ? 'text-blue-100' : 'text-blue-800'}`}>
                      Start integrating our APIs into your applications
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      3
                    </div>
                    <span className={`${theme === 'dark' ? 'text-blue-100' : 'text-blue-800'}`}>
                      Monitor your usage and billing in the billing section
                    </span>
                  </div>
                </div>
              </div>

              {/* Invoice Actions */}
              <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'} rounded-lg p-4`}>
                <h3
                  className={`font-semibold ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'} mb-3 text-sm`}
                >
                  Invoice & Receipt
                </h3>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    onClick={handleDownloadInvoice}
                    variant="outline"
                    size="sm"
                    className="flex items-center justify-center text-xs"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Download Invoice
                  </Button>
                  <Button
                    onClick={handleEmailInvoice}
                    variant="outline"
                    size="sm"
                    className="flex items-center justify-center text-xs"
                  >
                    <Mail className="h-3 w-3 mr-1" />
                    Email Receipt
                  </Button>
                </div>
              </div>

              {/* Support */}
              <div
                className={`${theme === 'dark' ? 'bg-green-900/50' : 'bg-green-50'} rounded-lg p-4`}
              >
                <h3
                  className={`font-semibold ${theme === 'dark' ? 'text-green-100' : 'text-green-900'} mb-2 text-sm`}
                >
                  Need Help?
                </h3>
                <p
                  className={`${theme === 'dark' ? 'text-green-100' : 'text-green-800'} mb-3 text-xs`}
                >
                  Our support team is here to help you get started. Contact us anytime.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-xs ${theme === 'dark' ? 'text-green-100' : 'text-green-700'} border-green-300`}
                  >
                    Contact Support
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-xs ${theme === 'dark' ? 'text-green-100' : 'text-green-700'} border-green-300`}
                  >
                    View Documentation
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <Button
              onClick={handleContinue}
              className="flex-1 h-10 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-sm"
            >
              <ArrowRight className="h-4 w-4 mr-2" />
              Continue to Dashboard
            </Button>
          </div>

          {/* Additional Info */}
          <div className="text-center mt-4">
            <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} text-xs`}>
              You'll receive a confirmation email shortly with your subscription details.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentSuccessModal;
