import { PlusCircle, Copy, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ApiKeyDisplayDialogProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  showKey: boolean;
  onToggleShowKey: () => void;
  onCopyKey: () => void;
}

export function ApiKeyDisplayDialog({
  isOpen,
  onClose,
  apiKey,
  showKey,
  onToggleShowKey,
  onCopyKey,
}: ApiKeyDisplayDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg bg-background/95 backdrop-blur-md border-2 border-green-200/80 dark:border-green-700/80 shadow-2xl">
        <DialogHeader className="text-center pb-6">
          <DialogTitle className="text-2xl font-bold text-foreground dark:text-foreground flex items-center justify-center gap-2">
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              <PlusCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            Secret Key Created
          </DialogTitle>
          <DialogDescription className="text-base text-foreground dark:text-muted-foreground mt-2">
            Copy this key and store it securely. You will not be able to see it again.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-background/80 rounded-lg p-4 border-2 border-border/80 shadow-sm">
          <Label className="text-sm font-semibold text-foreground dark:text-foreground mb-3 block">
            Your API Key
          </Label>
          <div className="relative rounded-lg bg-muted/80 p-4 font-mono text-sm border border-border/60">
            <div className="flex items-center justify-between">
              <span className="text-foreground dark:text-foreground break-all">
                {showKey ? apiKey : '•'.repeat(apiKey.length)}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="ml-2 flex-shrink-0 hover:bg-gray-200/80"
                onClick={onToggleShowKey}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground dark:text-muted-foreground mt-2">
            {showKey
              ? 'Click the eye icon to hide the key'
              : 'Click the eye icon to reveal the key'}
          </p>
        </div>

        <div className="flex gap-3 mt-6">
          <Button
            className="flex-1 h-12 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 dark:from-green-500 dark:to-green-600 dark:hover:from-green-600 dark:hover:to-green-700 shadow-lg"
            onClick={onCopyKey}
          >
            <Copy className="mr-2 h-5 w-5" /> Copy Key
          </Button>
          <Button
            variant="outline"
            className="h-12 px-6 border-2 border-border dark:border-border text-foreground dark:text-muted-foreground hover:bg-muted dark:hover:bg-accent"
            onClick={onClose}
          >
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
