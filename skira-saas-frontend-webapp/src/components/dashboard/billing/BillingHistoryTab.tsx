import { Download, Mail, FileText, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Invoice } from '@/services/subscriptionService';
import React from 'react';

interface BillingHistoryTabProps {
  billingHistory: Invoice[];
  isLoading: boolean;
  error: Error | null;
  onRefetch: () => void;
  processingAction: string | null;
  onDownloadInvoice: (invoiceId: string) => void;
  onEmailInvoice: (invoiceId: string) => void;
}

export const BillingHistoryTab = React.memo<BillingHistoryTabProps>(
  ({
    billingHistory,
    isLoading,
    error,
    onRefetch,
    processingAction,
    onDownloadInvoice,
    onEmailInvoice,
  }) => {
    // Format currency
    const formatCurrency = (amount: string | number, currency: string = 'INR') => {
      const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
      }).format(numAmount);
    };

    // Format date
    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    };

    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading billing history...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
            <p className="text-lg font-medium text-red-600 mb-2">Failed to load billing history</p>
            <p className="text-sm text-muted-foreground mb-4">
              {error instanceof Error ? error.message : 'An unexpected error occurred'}
            </p>
            <Button onClick={onRefetch} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Billing History</CardTitle>
            <CardDescription>View and download your invoices</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {billingHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No billing history available
                </div>
              ) : (
                billingHistory.map(invoice => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {invoice.plan} - {invoice.period}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Due: {formatDate(invoice.dueDate)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Usage: {invoice.usage.apiCalls.toLocaleString()} API calls,{' '}
                          {invoice.usage.storage}MB storage
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-medium">
                          {formatCurrency(invoice.amount, invoice.currency)}
                        </p>
                        <Badge
                          variant={
                            invoice.status === 'PAID'
                              ? 'default'
                              : invoice.status === 'PENDING'
                                ? 'secondary'
                                : 'destructive'
                          }
                          className="text-xs"
                        >
                          {invoice.status}
                        </Badge>
                      </div>

                      <div className="flex space-x-2">
                        {invoice.invoiceUrl && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onDownloadInvoice(invoice.id)}
                            disabled={processingAction === `download-${invoice.id}`}
                          >
                            {processingAction === `download-${invoice.id}` ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Download className="h-4 w-4" />
                            )}
                          </Button>
                        )}

                        {invoice.invoiceUrl && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onEmailInvoice(invoice.id)}
                            disabled={processingAction === `email-${invoice.id}`}
                          >
                            {processingAction === `email-${invoice.id}` ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Mail className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
);

BillingHistoryTab.displayName = 'BillingHistoryTab';
