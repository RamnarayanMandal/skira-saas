import { useState } from 'react';
import { CreditCard, Plus, Trash2, Star, Shield, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { type PaymentMethod } from '@/services/subscriptionService';
import { useTheme } from 'next-themes';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentMethodsService } from '@/services/paymentMethodsService';

interface PaymentMethodsTabProps {
  organizationId: string;
}

export function PaymentMethodsTab({ organizationId }: PaymentMethodsTabProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [processingAction, setProcessingAction] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvc: '',
    cardholderName: '',
  });
  const { theme } = useTheme();
  const queryClient = useQueryClient();

  // Use React Query for payment methods
  const {
    data: paymentMethodsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['payment-methods', organizationId],
    queryFn: async (): Promise<PaymentMethod[]> => {
      if (!organizationId) {
        return [];
      }
      return await paymentMethodsService.getPaymentMethods(organizationId);
    },
    enabled: !!organizationId,
    staleTime: 3 * 60 * 1000, // 3 minutes
    retry: 2,
  });

  // Ensure paymentMethods is always an array
  const paymentMethods = Array.isArray(paymentMethodsData) ? paymentMethodsData : [];

  // Add payment method mutation
  const addPaymentMethodMutation = useMutation({
    mutationFn: async (newMethod: PaymentMethod) => {
      return await paymentMethodsService.addPaymentMethod(organizationId, newMethod);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-methods', organizationId] });
      setShowAddDialog(false);
      setFormData({
        cardNumber: '',
        expiryMonth: '',
        expiryYear: '',
        cvc: '',
        cardholderName: '',
      });
      toast.success('Payment method added successfully');
    },
    onError: error => {
      console.error('Failed to add payment method:', error);
      toast.error('Failed to add payment method');
    },
  });

  // Set default payment method mutation
  const setDefaultMutation = useMutation({
    mutationFn: async (methodId: string) => {
      return await paymentMethodsService.setDefaultPaymentMethod(organizationId, methodId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-methods', organizationId] });
      toast.success('Default payment method updated');
    },
    onError: error => {
      console.error('Failed to set default payment method:', error);
      toast.error('Failed to set default payment method');
    },
  });

  // Delete payment method mutation
  const deletePaymentMethodMutation = useMutation({
    mutationFn: async (methodId: string) => {
      return await paymentMethodsService.deletePaymentMethod(organizationId, methodId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-methods', organizationId] });
      toast.success('Payment method deleted successfully');
    },
    onError: error => {
      console.error('Failed to delete payment method:', error);
      toast.error('Failed to delete payment method');
    },
  });

  const handleAddPaymentMethod = async () => {
    try {
      setProcessingAction('adding');
      // In a real implementation, you would integrate with Stripe Elements
      // For now, we'll simulate adding a payment method
      const newMethod: PaymentMethod = {
        id: `pm_${Date.now()}`,
        type: 'card',
        last4: formData.cardNumber.slice(-4),
        brand: 'visa',
        expMonth: parseInt(formData.expiryMonth),
        expYear: parseInt(formData.expiryYear),
        isDefault: paymentMethods.length === 0,
      };

      addPaymentMethodMutation.mutate(newMethod);
    } finally {
      setProcessingAction(null);
    }
  };

  const handleSetDefault = async (methodId: string) => {
    setProcessingAction(`default-${methodId}`);
    setDefaultMutation.mutate(methodId);
    setProcessingAction(null);
  };

  const handleDeletePaymentMethod = async (methodId: string) => {
    setProcessingAction(`delete-${methodId}`);
    deletePaymentMethodMutation.mutate(methodId);
    setProcessingAction(null);
  };

  const getCardIcon = (brand?: string) => {
    switch (brand?.toLowerCase()) {
      case 'visa':
        return '💳';
      case 'mastercard':
        return '💳';
      case 'amex':
        return '💳';
      default:
        return <CreditCard className="h-6 w-6" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
        <AlertCircle className="h-12 w-12 mb-4 text-red-500" />
        <p>Failed to load payment methods. Please try again later.</p>
        <Button onClick={() => refetch()} className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Payment Methods</CardTitle>
          <CardDescription>Manage your payment methods and billing information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {paymentMethods.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CreditCard className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p>No payment methods available</p>
                <p className="text-sm">Add a payment method to get started</p>
              </div>
            ) : (
              paymentMethods.map(method => (
                <div
                  key={method.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">{getCardIcon(method.brand)}</div>
                    <div>
                      <div className="font-medium">
                        {method.brand?.toUpperCase()} •••• {method.last4}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Expires {method.expMonth}/{method.expYear}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {method.isDefault && (
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        Default
                      </Badge>
                    )}

                    {!method.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSetDefault(method.id)}
                        disabled={processingAction === `default-${method.id}`}
                      >
                        {processingAction === `default-${method.id}` ? 'Setting...' : 'Set Default'}
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeletePaymentMethod(method.id)}
                      disabled={processingAction === `delete-${method.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}

            <Button variant="outline" className="w-full" onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Payment Method
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Add Payment Method Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent
          className={`max-w-2xl max-h-[90vh] overflow-y-auto ${theme === 'dark' ? 'bg-gray-900 border-blue-700' : 'bg-white border-blue-200'} shadow-2xl rounded-xl`}
        >
          <DialogHeader className="text-center pb-6 border-b border-border dark:border-border">
            <DialogTitle className="text-2xl font-bold text-foreground dark:text-foreground flex items-center justify-center gap-2">
              <CreditCard className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              Add Payment Method
            </DialogTitle>
            <DialogDescription className="text-muted-foreground dark:text-muted-foreground text-base">
              Add a new credit or debit card to your account
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Card Number Section */}
            <div className="bg-background dark:bg-card rounded-lg p-4 border border-border dark:border-border shadow-sm">
              <Label
                htmlFor="cardNumber"
                className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
              >
                Card Number
              </Label>
              <div className="relative">
                <Input
                  id="cardNumber"
                  value={formData.cardNumber}
                  onChange={e => setFormData({ ...formData, cardNumber: e.target.value })}
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  className="h-12 text-base border-2 border-border dark:border-border focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 transition-all duration-200 bg-background text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <CreditCard className="h-5 w-5 text-gray-400" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                Enter your 16-digit card number
              </p>
            </div>

            {/* Expiry Date Section */}
            <div className="bg-background dark:bg-card rounded-lg p-4 border border-border dark:border-border shadow-sm">
              <Label className="text-sm font-semibold text-foreground dark:text-foreground mb-3 block">
                Expiry Date
              </Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label
                    htmlFor="expiryMonth"
                    className="text-xs text-muted-foreground dark:text-muted-foreground"
                  >
                    Month
                  </Label>
                  <Select
                    value={formData.expiryMonth}
                    onValueChange={value => setFormData({ ...formData, expiryMonth: value })}
                  >
                    <SelectTrigger className="h-12 text-base border-2 border-border dark:border-border focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 transition-all duration-200 bg-background text-foreground dark:text-foreground">
                      <SelectValue placeholder="MM" />
                    </SelectTrigger>
                    <SelectContent
                      className={`z-[9999] ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                        <SelectItem
                          key={month}
                          value={month.toString().padStart(2, '0')}
                          className="hover:bg-muted dark:hover:bg-accent"
                        >
                          {month.toString().padStart(2, '0')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label
                    htmlFor="expiryYear"
                    className="text-xs text-muted-foreground dark:text-muted-foreground"
                  >
                    Year
                  </Label>
                  <Select
                    value={formData.expiryYear}
                    onValueChange={value => setFormData({ ...formData, expiryYear: value })}
                  >
                    <SelectTrigger className="h-12 text-base border-2 border-border dark:border-border focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 transition-all duration-200 bg-background text-foreground dark:text-foreground">
                      <SelectValue placeholder="YYYY" />
                    </SelectTrigger>
                    <SelectContent
                      className={`z-[9999] ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}
                    >
                      {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map(
                        year => (
                          <SelectItem
                            key={year}
                            value={year.toString()}
                            className="hover:bg-muted dark:hover:bg-accent"
                          >
                            {year}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* CVC and Cardholder Name Section */}
            <div className="bg-background dark:bg-card rounded-lg p-4 border border-border dark:border-border shadow-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label
                    htmlFor="cvc"
                    className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
                  >
                    CVC
                  </Label>
                  <Input
                    id="cvc"
                    value={formData.cvc}
                    onChange={e => setFormData({ ...formData, cvc: e.target.value })}
                    placeholder="123"
                    maxLength={4}
                    className="h-12 text-base border-2 border-border dark:border-border focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 transition-all duration-200 bg-background text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400"
                  />
                  <p className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                    3-4 digit security code
                  </p>
                </div>

                <div>
                  <Label
                    htmlFor="cardholderName"
                    className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
                  >
                    Cardholder Name
                  </Label>
                  <Input
                    id="cardholderName"
                    value={formData.cardholderName}
                    onChange={e => setFormData({ ...formData, cardholderName: e.target.value })}
                    placeholder="John Doe"
                    className="h-12 text-base border-2 border-border dark:border-border focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 transition-all duration-200 bg-background text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400"
                  />
                  <p className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                    Name as it appears on card
                  </p>
                </div>
              </div>
            </div>

            {/* Security Notice */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                    Secure Payment Processing
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                    Your payment information is encrypted and secure. We never store your full card
                    details.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-6 border-t border-border dark:border-border">
            <Button
              variant="outline"
              onClick={() => setShowAddDialog(false)}
              className="h-12 px-6 border-2 border-border dark:border-border hover:bg-muted dark:hover:bg-accent transition-all duration-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddPaymentMethod}
              disabled={
                processingAction === 'adding' ||
                !formData.cardNumber ||
                !formData.expiryMonth ||
                !formData.expiryYear ||
                !formData.cvc
              }
              className="h-12 px-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              {processingAction === 'adding' ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Add Payment Method
                </div>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
