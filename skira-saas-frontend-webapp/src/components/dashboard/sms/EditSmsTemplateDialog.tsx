import { Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { type UpdateSMSTemplate, type SMSTemplate } from '@/services/smsTemplateService';
import { useTheme } from 'next-themes';

interface EditSmsTemplateDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (templateId: string, updates: UpdateSMSTemplate) => Promise<void>;
  loading: boolean;
  template: SMSTemplate | null;
  formData: UpdateSMSTemplate;
  onFormChange: (field: keyof UpdateSMSTemplate, value: string | boolean | string[]) => void;
  onContentChange: (content: string) => void;
}

export function EditSmsTemplateDialog({
  isOpen,
  onClose,
  onSubmit,
  loading,
  template,
  formData,
  onFormChange,
  onContentChange,
}: EditSmsTemplateDialogProps) {
  const { theme } = useTheme();
  const handleSubmit = async () => {
    if (template) {
      await onSubmit(template.id, formData);
    }
  };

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
            <Edit className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            Edit SMS Template
          </DialogTitle>
          <DialogDescription className="text-muted-foreground dark:text-muted-foreground text-base">
            Update the SMS template details
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="space-y-6 py-4">
            {/* Template Name and Category Section */}
            <div
              className={`grid grid-cols-2 gap-4 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
            >
              <div
                className={`rounded-lg p-4 border border-border shadow-sm ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
              >
                <Label
                  htmlFor="edit-name"
                  className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
                >
                  Template Name
                </Label>
                <Input
                  id="edit-name"
                  value={formData.name || template.name}
                  onChange={e => onFormChange('name', e.target.value)}
                  disabled={loading}
                  className="h-12 text-base border-2 border-border dark:border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all duration-200 bg-background text-foreground dark:text-foreground disabled:opacity-50"
                />
              </div>

              <div
                className={`rounded-lg p-4 border border-border shadow-sm ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
              >
                <Label
                  htmlFor="edit-category"
                  className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
                >
                  Category
                </Label>
                <Select
                  value={formData.category || template.category}
                  onValueChange={value => onFormChange('category', value)}
                  disabled={loading}
                >
                  <SelectTrigger className="h-12 text-base border-2 border-border dark:border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all duration-200 bg-background text-foreground dark:text-foreground disabled:opacity-50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="z-[60] bg-background dark:bg-card border border-border dark:border-border">
                    <SelectItem
                      value="verification"
                      className="hover:bg-muted dark:hover:bg-accent"
                    >
                      Verification
                    </SelectItem>
                    <SelectItem
                      value="notification"
                      className="hover:bg-muted dark:hover:bg-accent"
                    >
                      Notification
                    </SelectItem>
                    <SelectItem value="marketing" className="hover:bg-muted dark:hover:bg-accent">
                      Marketing
                    </SelectItem>
                    <SelectItem value="alert" className="hover:bg-muted dark:hover:bg-accent">
                      Alert
                    </SelectItem>
                    <SelectItem value="reminder" className="hover:bg-muted dark:hover:bg-accent">
                      Reminder
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* MSG91 Template ID Section */}
            <div
              className={`rounded-lg p-4 border border-border shadow-sm ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
            >
              <Label
                htmlFor="edit-msg91TemplateId"
                className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
              >
                MSG91 Template ID
              </Label>
              <Input
                id="edit-msg91TemplateId"
                value={formData.msg91TemplateId || template.msg91TemplateId}
                onChange={e => onFormChange('msg91TemplateId', e.target.value)}
                placeholder="66fbafe9d6fc055a25456d42"
                disabled={loading}
                className="h-12 text-base border-2 border-border dark:border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all duration-200 bg-background text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
              />
              <p className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                Enter the MSG91 template ID from your SMS provider
              </p>
            </div>

            {/* Message Content Section */}
            <div
              className={`rounded-lg p-4 border border-border shadow-sm ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
            >
              <Label
                htmlFor="edit-content"
                className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
              >
                Message Content
              </Label>
              <Textarea
                id="edit-content"
                value={formData.content || template.content}
                onChange={e => onContentChange(e.target.value)}
                rows={4}
                disabled={loading}
                className="text-base border-2 border-border dark:border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all duration-200 bg-background text-foreground dark:text-foreground disabled:opacity-50"
              />
            </div>

            {/* Variables Section */}
            {template.variables.length > 0 && (
              <div
                className={`rounded-lg p-4 border border-border shadow-sm ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
              >
                <Label className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block">
                  Variables
                </Label>
                <div className="flex flex-wrap gap-2">
                  {template.variables.map((variable: string) => (
                    <Badge key={variable} variant="secondary">
                      {variable}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter
          className={`pt-6 border-t border-border flex-shrink-0 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
        >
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
            disabled={loading}
            className={`h-12 px-8 text-base font-medium bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-blue-500 dark:to-blue-600 dark:hover:from-blue-600 dark:hover:to-blue-700 shadow-lg disabled:opacity-50 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loading size="sm" variant="spinner" />
                Updating...
              </div>
            ) : (
              <>
                <Edit className="mr-2 h-5 w-5" />
                Update Template
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
