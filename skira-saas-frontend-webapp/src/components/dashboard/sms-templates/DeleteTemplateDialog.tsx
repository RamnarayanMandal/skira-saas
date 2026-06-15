import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SMSTemplate } from '@/services/smsTemplateService';

interface DeleteTemplateDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  template: SMSTemplate | null;
}

export function DeleteTemplateDialog({
  isOpen,
  onClose,
  onConfirm,
  template,
}: DeleteTemplateDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-background/90 dark:bg-card/90 backdrop-blur-md border border-border/50 dark:border-border/50 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-foreground dark:text-foreground">
            Delete Template
          </DialogTitle>
          <DialogDescription className="text-muted-foreground dark:text-muted-foreground">
            Are you sure you want to delete "{template?.name}"? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            className="border-border dark:border-border text-foreground dark:text-muted-foreground hover:bg-muted dark:hover:bg-accent"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
