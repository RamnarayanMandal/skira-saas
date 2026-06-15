import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { type SMSTemplate } from '@/services/smsTemplateService';
import { useTheme } from 'next-themes';

interface SmsPreviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  template: SMSTemplate | null;
  previewData: string;
}

export function SmsPreviewDialog({
  isOpen,
  onClose,
  template,
  previewData,
}: SmsPreviewDialogProps) {
  const { theme } = useTheme();
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`
          max-w-2xl max-h-[90vh] flex flex-col 
          ${theme === 'dark' ? 'bg-gray-900 border-blue-700' : 'bg-white border-blue-200'}
          shadow-2xl rounded-xl
        `}
      >
        <DialogHeader className="text-center pb-6">
          <DialogTitle className="text-2xl font-bold text-foreground dark:text-foreground flex items-center justify-center gap-2">
            <Eye className="h-6 w-6 text-green-600 dark:text-green-400" />
            Template Preview
          </DialogTitle>
          <DialogDescription className="text-muted-foreground dark:text-muted-foreground text-base">
            Preview of {template?.name}
          </DialogDescription>
        </DialogHeader>

        <div className="bg-background dark:bg-card rounded-lg p-4 border-2 border-border dark:border-border shadow-sm">
          <div className="border rounded-lg p-4 bg-muted">
            <p className="whitespace-pre-wrap">{previewData}</p>
          </div>
        </div>

        <DialogFooter className="pt-6">
          <Button
            onClick={onClose}
            className="h-12 px-8 text-base font-medium bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 dark:from-green-500 dark:to-green-600 dark:hover:from-green-600 dark:hover:to-green-700 shadow-lg"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
