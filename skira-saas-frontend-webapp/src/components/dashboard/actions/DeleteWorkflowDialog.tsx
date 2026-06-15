import { Trash2 } from 'lucide-react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Loading } from '@/components/ui/loading';

interface DeleteWorkflowDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  workflowName?: string;
}

export function DeleteWorkflowDialog({
  isOpen,
  onClose,
  onConfirm,
  loading,
  workflowName,
}: DeleteWorkflowDialogProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-2 border-red-200 dark:border-red-700 shadow-2xl">
        <AlertDialogHeader className="text-center pb-4">
          <div className="mx-auto mb-4 p-3 bg-red-100 dark:bg-red-900/30 rounded-full w-fit">
            <Trash2 className="h-8 w-8 text-red-600 dark:text-red-400" />
          </div>
          <AlertDialogTitle className="text-xl font-bold text-foreground dark:text-foreground">
            Delete Workflow
          </AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground dark:text-muted-foreground">
            {workflowName ? (
              <>
                Are you sure you want to delete <strong>"{workflowName}"</strong>? This action
                cannot be undone and will permanently delete the workflow and all its execution
                history.
              </>
            ) : (
              'Are you sure you want to delete this workflow? This action cannot be undone and will permanently delete the workflow and all its execution history.'
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex flex-col sm:flex-row gap-3">
          <AlertDialogCancel
            onClick={onClose}
            disabled={loading}
            className="w-full sm:w-auto h-12 px-6 text-base font-medium border-border dark:border-border text-foreground dark:text-muted-foreground hover:bg-muted dark:hover:bg-accent disabled:opacity-50"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={loading}
            className="w-full sm:w-auto h-12 px-8 text-base font-medium bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 dark:from-red-500 dark:to-red-600 dark:hover:from-red-600 dark:hover:to-red-700 shadow-lg disabled:opacity-50"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loading size="sm" variant="spinner" />
                Deleting...
              </div>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Workflow
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
