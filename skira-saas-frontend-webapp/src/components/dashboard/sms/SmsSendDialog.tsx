import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loading } from '@/components/ui/loading';
import { type SMSSendRequest, type SMSTemplate } from '@/services/smsTemplateService';
import { useTheme } from 'next-themes';

interface SmsSendDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: SMSSendRequest) => Promise<void>;
  loading: boolean;
  template: SMSTemplate | null;
  formData: SMSSendRequest;
  onFormChange: (
    field: keyof SMSSendRequest,
    value: string | string[] | Record<string, string>
  ) => void;
  onVariableChange: (variable: string, value: string) => void;
}

export function SmsSendDialog({
  isOpen,
  onClose,
  onSubmit,
  loading,
  template,
  formData,
  onFormChange,
  onVariableChange,
}: SmsSendDialogProps) {
  const handleSubmit = async () => {
    await onSubmit(formData);
  };

  const { theme } = useTheme();

  if (!template) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`
          max-w-2xl max-h-[90vh] flex flex-col 
          ${theme === 'dark' ? 'bg-gray-900 border-blue-700' : 'bg-white border-blue-200'}
          shadow-2xl rounded-xl
        `}
      >
        <DialogHeader className="text-center pb-6 border-b border-border dark:border-border flex-shrink-0">
          <DialogTitle className="text-2xl font-bold text-foreground dark:text-foreground flex items-center justify-center gap-2">
            <Send className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            Send SMS
          </DialogTitle>
          <DialogDescription className="text-muted-foreground dark:text-muted-foreground text-base">
            Send SMS using {template.name} template
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="space-y-6 py-4">
            {/* Mobile Number Section */}
            <div className="bg-background dark:bg-card rounded-lg p-4 border border-border dark:border-border shadow-sm">
              <Label
                htmlFor="phone"
                className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
              >
                Mobile Number
              </Label>
              <Input
                id="phone"
                value={formData.mobileNumber}
                onChange={e => onFormChange('mobileNumber', e.target.value)}
                placeholder="+1234567890"
                disabled={loading}
                className="h-12 text-base border-2 border-border dark:border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all duration-200 bg-background text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
              />
              <p className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                Enter the recipient's mobile number
              </p>
            </div>

            {/* Variables Section */}
            {template.variables.map((variable: string) => (
              <div
                key={variable}
                className="bg-background dark:bg-card rounded-lg p-4 border border-border dark:border-border shadow-sm"
              >
                <Label
                  htmlFor={`var-${variable}`}
                  className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
                >
                  {variable}
                </Label>
                <Input
                  id={`var-${variable}`}
                  value={formData.variables[variable] || ''}
                  onChange={e => onVariableChange(variable, e.target.value)}
                  placeholder={`Enter value for ${variable}`}
                  disabled={loading}
                  className="h-12 text-base border-2 border-border dark:border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all duration-200 bg-background text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
                />
              </div>
            ))}
          </div>
        </div>

        <DialogFooter className="pt-6 border-t border-border dark:border-border bg-background dark:bg-card flex-shrink-0">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="h-12 px-6 text-base font-medium border-border dark:border-border text-foreground dark:text-muted-foreground hover:bg-muted dark:hover:bg-accent disabled:opacity-50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!formData.mobileNumber || loading}
            className="h-12 px-8 text-base font-medium bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-blue-500 dark:to-blue-600 dark:hover:from-blue-600 dark:hover:to-blue-700 shadow-lg disabled:opacity-50"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loading size="sm" variant="spinner" />
                Sending...
              </div>
            ) : (
              <>
                <Send className="mr-2 h-5 w-5" />
                Send SMS
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
