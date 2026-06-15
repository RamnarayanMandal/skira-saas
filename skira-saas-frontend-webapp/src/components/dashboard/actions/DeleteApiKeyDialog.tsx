import { Button } from '@/components/ui/button';
import { Loading } from '@/components/ui/loading';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AlertTriangle, Key } from 'lucide-react';

interface DeleteApiKeyDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  apiKeyName?: string;
  apiKeyPrefix?: string;
  actionType?: 'revoke' | 'delete';
}

export function DeleteApiKeyDialog({
  isOpen,
  onClose,
  onConfirm,
  loading,
  apiKeyName,
  apiKeyPrefix,
  actionType = 'revoke',
}: DeleteApiKeyDialogProps) {
  const isDelete = actionType === 'delete';
  const title = isDelete ? 'Delete API Key' : 'Are you absolutely sure?';
  const description = isDelete
    ? 'This action cannot be undone. This will permanently delete the API key and remove all associated data.'
    : 'This action cannot be undone. This will permanently revoke the API key and stop its access.';
  const actionText = isDelete ? 'Delete Key' : 'Revoke Key';
  const loadingText = isDelete ? 'Deleting...' : 'Revoking...';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-background/95 backdrop-blur-md border-2 border-border/80 shadow-2xl">
        <DialogHeader className="text-center pb-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
            <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <DialogTitle className="text-xl font-bold text-foreground dark:text-foreground">
            {title}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground dark:text-muted-foreground mt-2">
            {description}
          </DialogDescription>
        </DialogHeader>

        {/* API Key Preview */}
        {apiKeyName && (
          <div className="bg-muted rounded-lg p-4 mb-4 border border-border dark:border-border">
            <div className="flex items-center gap-2 mb-2">
              <Key className="h-4 w-4 text-muted-foreground dark:text-muted-foreground" />
              <span className="text-sm font-medium text-foreground dark:text-muted-foreground">
                API Key to be {isDelete ? 'deleted' : 'revoked'}:
              </span>
            </div>
            <div className="font-mono text-sm bg-background dark:bg-card px-3 py-2 rounded border border-border dark:border-border text-foreground dark:text-foreground">
              {apiKeyName}
            </div>
            {apiKeyPrefix && (
              <div className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                Prefix: {apiKeyPrefix}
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
                {loadingText}
              </div>
            ) : (
              actionText
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
