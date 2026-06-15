import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loading, FormLoading } from '@/components/ui/loading';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { type Webhook } from '@/services/webhookService';
import { useTheme } from 'next-themes';

interface WebhookFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  formData: {
    name: string;
    url: string;
    events: string[];
  };
  onFormChange: (data: { name: string; url: string; events: string[] }) => void;
  availableEvents: string[];
  isEdit?: boolean;
  actionLoading: string | null;
  webhook?: Webhook; // Add webhook prop for editing
}

export function WebhookForm({
  isOpen,
  onClose,
  onSubmit,
  formData,
  onFormChange,
  availableEvents,
  isEdit = false,
  actionLoading,
}: WebhookFormProps) {
  const handleEventToggle = (event: string, checked: boolean) => {
    if (checked) {
      onFormChange({ ...formData, events: [...formData.events, event] });
    } else {
      onFormChange({ ...formData, events: formData.events.filter(e => e !== event) });
    }
  };

  const handleInputChange = (field: 'name' | 'url', value: string) => {
    onFormChange({ ...formData, [field]: value });
  };

  const isLoading = actionLoading === 'create' || actionLoading === 'update';
  const isSubmitDisabled =
    !formData.name || !formData.url || formData.events.length === 0 || isLoading;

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
        <DialogHeader className="text-center pb-6 border-b-2 border-border/80">
          <DialogTitle className="text-2xl font-bold flex items-center justify-center gap-2 text-foreground ">
            {isEdit ? 'Edit Webhook' : 'Create New Webhook'}
          </DialogTitle>
          <DialogDescription className="text-base text-foreground dark:text-muted-foreground mt-2">
            {isEdit
              ? 'Update webhook endpoint configuration.'
              : 'Set up a new webhook endpoint to receive real-time notifications.'}
          </DialogDescription>
        </DialogHeader>

        <FormLoading loading={isLoading} loadingText="Processing webhook..." overlay={true}>
          <div
            className={`flex-1 overflow-y-auto pr-2 ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'}`}
          >
            <div className="space-y-6 py-6">
              {/* Name Field */}
              <div className="space-y-3 p-4 bg-muted/80 rounded-lg border-2 border-border/80">
                <Label
                  htmlFor="name"
                  className="text-sm font-semibold text-foreground dark:text-foreground block"
                >
                  Name *
                </Label>
                <Input
                  id="name"
                  placeholder="Payment Notifications"
                  value={formData.name}
                  onChange={e => handleInputChange('name', e.target.value)}
                  disabled={isLoading}
                  className="h-12 text-base border-2 border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 bg-background dark:bg-card text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400 shadow-sm disabled:opacity-50"
                />
                <p className="text-xs text-muted-foreground dark:text-muted-foreground">
                  Give your webhook a descriptive name
                </p>
              </div>

              {/* URL Field */}
              <div className="space-y-3 p-4 bg-muted/80 rounded-lg border-2 border-border/80">
                <Label
                  htmlFor="url"
                  className="text-sm font-semibold text-foreground dark:text-foreground block"
                >
                  Endpoint URL *
                </Label>
                <Input
                  id="url"
                  placeholder="https://api.example.com/webhooks"
                  value={formData.url}
                  onChange={e => handleInputChange('url', e.target.value)}
                  disabled={isLoading}
                  className="h-12 text-base border-2 border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 bg-background dark:bg-card text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400 shadow-sm disabled:opacity-50"
                />
                <p className="text-xs text-muted-foreground dark:text-muted-foreground">
                  The URL where webhook events will be sent
                </p>
              </div>

              {/* Events Field */}
              <div className="space-y-3 p-4 bg-muted/80 rounded-lg border-2 border-border/80">
                <Label className="text-sm font-semibold text-foreground dark:text-foreground block">
                  Events to Subscribe *
                </Label>
                <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                  {availableEvents.map(event => (
                    <div
                      key={event}
                      className="flex items-center space-x-3 p-2 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Checkbox
                        id={event}
                        checked={formData.events.includes(event)}
                        onCheckedChange={checked => handleEventToggle(event, checked as boolean)}
                        disabled={isLoading}
                        className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                      />
                      <Label
                        htmlFor={event}
                        className="text-sm text-foreground dark:text-muted-foreground cursor-pointer flex-1"
                      >
                        {event}
                      </Label>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground dark:text-muted-foreground">
                  Select the events you want to receive notifications for
                </p>
              </div>
            </div>
          </div>
        </FormLoading>

        <DialogFooter className="pt-6 border-t-2 border-border/80">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="border-border dark:border-border text-foreground dark:text-muted-foreground hover:bg-muted dark:hover:bg-accent"
          >
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            disabled={isSubmitDisabled}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loading text={isEdit ? 'Updating...' : 'Creating...'} size="sm" />
            ) : isEdit ? (
              'Update Webhook'
            ) : (
              'Create Webhook'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
