/**
 * Webhook Management Component
 * Main component that orchestrates webhook management
 */

import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { Search, ChevronLeft, ChevronRight, PlusCircle } from 'lucide-react';
import { type Webhook, type CreateWebhookData } from '@/services/webhookService';
import { WebhookTable as WebhookTableComponent } from './webhooks/WebhookTable';
import { WebhookForm } from './webhooks/WebhookForm';
import { DeleteWebhookDialog } from './webhooks/DeleteWebhookDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { copyToClipboard } from '@/lib/utils';

// Import React Query hooks
import {
  useWebhooks,
  useCreateWebhook,
  useUpdateWebhook,
  useDeleteWebhook,
  useTestWebhook,
  useAvailableEvents,
} from '@/hooks/useWebhooks';
import { useTheme } from 'next-themes';

// Available webhook events fallback
const defaultAvailableEvents = [
  'payment.completed',
  'payment.failed',
  'user.created',
  'user.updated',
  'user.deleted',
  'order.created',
  'order.updated',
  'order.shipped',
  'order.delivered',
  'order.cancelled',
  'subscription.created',
  'subscription.updated',
  'subscription.cancelled',
];

export function WebhookTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredWebhooks, setFilteredWebhooks] = useState<Webhook[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingWebhook, setEditingWebhook] = useState<Webhook | null>(null);
  const [webhookToDelete, setWebhookToDelete] = useState<Webhook | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    events: [] as string[],
  });

  // React Query hooks
  const {
    data: webhooksData,
    isPending: loading,
    error: webhooksError,
  } = useWebhooks(currentPage, itemsPerPage);

  const { data: availableEvents = defaultAvailableEvents, error: eventsError } =
    useAvailableEvents();

  const createWebhookMutation = useCreateWebhook();
  const updateWebhookMutation = useUpdateWebhook();
  const deleteWebhookMutation = useDeleteWebhook();
  const testWebhookMutation = useTestWebhook();

  // Extract data from query result
  const webhooks = useMemo(() => webhooksData?.webhooks || [], [webhooksData?.webhooks]);
  const totalPages = webhooksData?.totalPages || 1;
  const totalItems = webhooksData?.total || 0;

  // Handle errors
  useEffect(() => {
    if (webhooksError) {
      toast.error('Failed to load webhooks');
      console.error('Webhooks error:', webhooksError);
    }
    if (eventsError) {
      console.error('Events error:', eventsError);
    }
  }, [webhooksError, eventsError]);

  // Filter webhooks based on search query (client-side filtering for search)
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredWebhooks(webhooks);
    } else {
      const filtered = webhooks.filter(
        webhook =>
          webhook.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          webhook.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
          webhook.events.some(event => event.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredWebhooks(filtered);
    }
  }, [webhooks, searchQuery]);

  const handleCopy = async (text: string) => {
    try {
      await copyToClipboard(text);
      toast.success('Webhook URL copied to clipboard!');
    } catch (error) {
      console.error('Copy failed:', error);
      toast.error('Failed to copy webhook URL. Please copy it manually.');
    }
  };

  const openDeleteDialog = (webhook: Webhook) => {
    setWebhookToDelete(webhook);
    setShowDeleteDialog(true);
  };

  const deleteWebhook = async () => {
    if (!webhookToDelete) return;

    try {
      await deleteWebhookMutation.mutateAsync(webhookToDelete.id);
      setShowDeleteDialog(false);
      setWebhookToDelete(null);
      toast.success('Webhook deleted successfully!');
    } catch (error) {
      console.error('Failed to delete webhook:', error);
      toast.error('Failed to delete webhook');
    }
  };

  const handleCreateWebhook = async (data: Record<string, unknown>) => {
    try {
      // Type assertion with validation
      const webhookData: CreateWebhookData = {
        name: data.name as string,
        url: data.url as string,
        events: data.events as string[],
        headers: data.headers as Record<string, string> | undefined,
        secret: data.secret as string | undefined,
        retryPolicy: data.retryPolicy as { maxRetries: number; retryDelay: number } | undefined,
      };

      await createWebhookMutation.mutateAsync(webhookData);
      setShowCreateDialog(false);
      setFormData({ name: '', url: '', events: [] });
      toast.success('Webhook created successfully!');
    } catch (error) {
      console.error('Failed to create webhook:', error);
      toast.error('Failed to create webhook');
    }
  };

  const handleEditWebhook = async (data: Record<string, unknown>) => {
    if (!editingWebhook) return;

    try {
      await updateWebhookMutation.mutateAsync({ id: editingWebhook.id, data });
      setShowEditDialog(false);
      setEditingWebhook(null);
      // Reset form data after successful edit
      setFormData({ name: '', url: '', events: [] });
      toast.success('Webhook updated successfully!');
    } catch (error) {
      console.error('Failed to update webhook:', error);
      toast.error('Failed to update webhook');
    }
  };

  const handleTestWebhook = async (id: string) => {
    try {
      const result = await testWebhookMutation.mutateAsync(id);

      if (result.success && result.data) {
        // Show detailed success message
        const { details } = result.data;
        toast.success(
          `Webhook test successful! Response time: ${details.responseTime}ms, Status: ${details.responseCode}`,
          {
            description: `Event ID: ${details.eventId}, Type: ${details.eventType}`,
            duration: 5000,
          }
        );
      } else {
        // Show detailed error message
        const errorDetails = result.error?.details || 'Unknown error occurred';
        const errorStatus = result.error?.status || 'Unknown status';
        const responseCode = result.error?.responseCode || 'N/A';

        toast.error(`Webhook test failed: ${errorStatus}`, {
          description: `${errorDetails} (Response: ${responseCode})`,
          duration: 8000,
        });
      }
    } catch (error: unknown) {
      console.error('Failed to test webhook:', error);

      // Handle different types of errors
      let errorMessage = 'Failed to test webhook';
      let errorDescription = 'An unexpected error occurred';

      if (error && typeof error === 'object' && 'response' in error) {
        const response = (error as { response: { status: number; data: { message?: string } } })
          .response;
        const status = response.status;
        const data = response.data;

        switch (status) {
          case 400:
            errorMessage = 'Invalid webhook configuration';
            errorDescription = data?.message || 'Bad request - check webhook URL and settings';
            break;
          case 401:
            errorMessage = 'Authentication failed';
            errorDescription = 'Please log in again to test webhooks';
            break;
          case 403:
            errorMessage = 'Access denied';
            errorDescription = 'You do not have permission to test this webhook';
            break;
          case 404:
            errorMessage = 'Webhook not found';
            errorDescription = 'The specified webhook does not exist';
            break;
          case 422:
            errorMessage = 'Webhook validation failed';
            errorDescription = data?.message || 'Invalid webhook URL or configuration';
            break;
          case 500:
            errorMessage = 'Server error';
            errorDescription = 'Internal server error - please try again later';
            break;
          case 502:
            errorMessage = 'Bad gateway';
            errorDescription = 'The webhook endpoint is not responding';
            break;
          case 503:
            errorMessage = 'Service unavailable';
            errorDescription = 'The webhook service is temporarily unavailable';
            break;
          case 504:
            errorMessage = 'Gateway timeout';
            errorDescription = 'The webhook endpoint took too long to respond';
            break;
          default:
            errorMessage = `HTTP Error ${status}`;
            errorDescription = data?.message || 'Request failed';
        }
      } else if (error && typeof error === 'object' && 'request' in error) {
        errorMessage = 'Network error';
        errorDescription = 'Unable to reach the webhook endpoint. Check your internet connection.';
      } else {
        errorMessage = 'Test failed';
        errorDescription = error instanceof Error ? error.message : 'An unexpected error occurred';
      }

      toast.error(errorMessage, {
        description: errorDescription,
        duration: 8000,
      });
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Handle edit button click - populate form with existing data
  const handleEditClick = (webhook: Webhook) => {
    setEditingWebhook(webhook);
    // Populate form with existing webhook data
    setFormData({
      name: webhook.name,
      url: webhook.url,
      events: webhook.events,
    });
    setShowEditDialog(true);
  };

  // Handle create button click - reset form data
  const handleCreateClick = () => {
    setFormData({ name: '', url: '', events: [] });
    setShowCreateDialog(true);
  };

  // Calculate pagination info for display
  const startItem = totalItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endItem = totalItems > 0 ? Math.min(currentPage * itemsPerPage, totalItems) : 0;
  const displayWebhooks = searchQuery.trim() === '' ? webhooks : filteredWebhooks;

  // Get loading states from mutations
  const actionLoading = createWebhookMutation.isPending
    ? 'create'
    : updateWebhookMutation.isPending
      ? 'update'
      : testWebhookMutation.isPending
        ? 'test'
        : null;
  const deleteLoading = deleteWebhookMutation.isPending;
  const { theme } = useTheme();

  return (
    <div className="space-y-6">
      {/* Main Card - Matching API Key page design */}
      <Card className={` ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}>
        <CardContent className="space-y-6">
          {/* Search Bar */}
          <div className="lg:flex items-center md:flex block justify-between w-full gap-4">
            <div className="relative lg:w-1/2 md:w-1/2 w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search webhooks by name, URL, or events..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10 "
              />
            </div>
            <div className="flex items-center justify-between">
              <Button
                onClick={handleCreateClick}
                className="h-12 px-6 text-base font-medium bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 dark:from-purple-500 dark:to-indigo-500 dark:hover:from-purple-600 dark:hover:to-indigo-600 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Create Webhook
              </Button>
            </div>
          </div>

          {/* Webhook Table */}
          <div className=" overflow-hidden">
            <WebhookTableComponent
              webhooks={displayWebhooks}
              loading={loading}
              actionLoading={actionLoading}
              onCopy={handleCopy}
              onDelete={(id: string) => {
                const webhook = webhooks.find(w => w.id === id);
                if (webhook) {
                  openDeleteDialog(webhook);
                }
              }}
              onEdit={handleEditClick}
              onTest={handleTestWebhook}
            />
          </div>

          {/* Pagination - Only show when there are items */}
          {totalItems > 0 && (
            <div className="flex items-center justify-between pt-4 border-t border-border dark:border-border">
              <div className="text-sm text-muted-foreground dark:text-muted-foreground">
                Showing {startItem} to {endItem} of {totalItems} result{totalItems !== 1 ? 's' : ''}
              </div>

              {/* Show pagination buttons only when there are multiple pages */}
              {totalPages > 1 && (
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="border-border text-foreground hover:bg-muted dark:border-border dark:text-muted-foreground dark:hover:bg-accent"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>

                  <div className="flex items-center space-x-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <Button
                        key={page}
                        variant={currentPage === page ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handlePageChange(page)}
                        className={
                          currentPage === page
                            ? 'bg-green-600 hover:bg-green-700 text-white'
                            : 'border-border text-foreground hover:bg-muted dark:border-border dark:text-muted-foreground dark:hover:bg-accent'
                        }
                      >
                        {page}
                      </Button>
                    ))}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="border-border text-foreground hover:bg-muted dark:border-border dark:text-muted-foreground dark:hover:bg-accent"
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      {showCreateDialog && (
        <WebhookForm
          isOpen={showCreateDialog}
          onClose={() => setShowCreateDialog(false)}
          onSubmit={() => handleCreateWebhook(formData)}
          formData={formData}
          onFormChange={setFormData}
          availableEvents={availableEvents}
          isEdit={false}
          actionLoading={actionLoading}
        />
      )}

      {showEditDialog && editingWebhook && (
        <WebhookForm
          isOpen={showEditDialog}
          onClose={() => setShowEditDialog(false)}
          onSubmit={() => handleEditWebhook(formData)}
          formData={formData}
          onFormChange={setFormData}
          availableEvents={availableEvents}
          isEdit={true}
          actionLoading={actionLoading}
          webhook={editingWebhook}
        />
      )}

      <DeleteWebhookDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={deleteWebhook}
        loading={deleteLoading}
        webhookName={webhookToDelete?.name}
        webhookUrl={webhookToDelete?.url}
      />
    </div>
  );
}
