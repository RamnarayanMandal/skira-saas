/**
 * Delete Webhook Dialog Component
 * Confirmation dialog for deleting webhooks
 */

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loading } from '@/components/ui/loading';
import { AlertTriangle, Webhook } from 'lucide-react';

interface DeleteWebhookDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  webhookName?: string;
  webhookUrl?: string;
}

export function DeleteWebhookDialog({
  isOpen,
  onClose,
  onConfirm,
  loading,
  webhookName,
  webhookUrl,
}: DeleteWebhookDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-background/95 backdrop-blur-md border-2 border-border/80 shadow-2xl">
        <DialogHeader className="text-center pb-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
            <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <DialogTitle className="text-xl font-bold text-foreground dark:text-foreground">
            Delete Webhook
          </DialogTitle>
          <DialogDescription className="text-muted-foreground dark:text-muted-foreground mt-2">
            Are you sure you want to delete this webhook? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {/* Webhook Preview */}
        {webhookName && (
          <div className="bg-muted rounded-lg p-4 mb-4 border border-border dark:border-border">
            <div className="flex items-center gap-2 mb-2">
              <Webhook className="h-4 w-4 text-muted-foreground dark:text-muted-foreground" />
              <span className="text-sm font-medium text-foreground dark:text-muted-foreground">
                Webhook to be deleted:
              </span>
            </div>
            <div className="font-medium text-sm bg-background dark:bg-card px-3 py-2 rounded border border-border dark:border-border text-foreground dark:text-foreground">
              {webhookName}
            </div>
            {webhookUrl && (
              <div className="text-xs text-muted-foreground dark:text-muted-foreground mt-1 break-all">
                URL: {webhookUrl}
              </div>
            )}
          </div>
        )}

        <DialogFooter className="flex gap-3 pt-4">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="flex-1 border-border dark:border-border text-foreground dark:text-muted-foreground hover:bg-muted dark:hover:bg-accent disabled:opacity-50"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loading size="sm" variant="spinner" />
                Deleting...
              </div>
            ) : (
              'Delete Webhook'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
