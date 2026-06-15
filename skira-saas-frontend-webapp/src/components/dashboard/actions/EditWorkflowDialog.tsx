import { useState, useEffect } from 'react';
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
import { Loading } from '@/components/ui/loading';
import { TRIGGER_EVENTS } from '@/services/workflowService';
import { type WorkflowAction } from '@/services/workflowService';
import { useTheme } from 'next-themes';

// Backend action types mapping
const BACKEND_ACTION_TYPES = {
  WEBHOOK: { name: 'Webhook', icon: '🔗' },
  EMAIL: { name: 'Email', icon: '📧' },
  SMS: { name: 'SMS', icon: '💬' },
  API_CALL: { name: 'API Call', icon: '🌐' },
  DATABASE: { name: 'Database', icon: '🗄️' },
} as const;

interface CreateWorkflowData {
  name: string;
  description: string;
  trigger: {
    type: 'EVENT' | 'SCHEDULE' | 'WEBHOOK' | 'MANUAL';
    event?: string;
    schedule?: string;
    config?: Record<string, unknown>;
  };
  actions: Array<{
    type: 'WEBHOOK' | 'EMAIL' | 'SMS' | 'API_CALL' | 'DATABASE';
    config: Record<string, unknown>;
  }>;
  isActive?: boolean;
  metadata?: Record<string, unknown>;
}

interface EditWorkflowDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (id: string, data: CreateWorkflowData) => void;
  loading: boolean;
  workflow: WorkflowAction | null;
}

export function EditWorkflowDialog({
  isOpen,
  onClose,
  onSubmit,
  loading,
  workflow,
}: EditWorkflowDialogProps) {
  const [formData, setFormData] = useState<CreateWorkflowData>({
    name: '',
    description: '',
    trigger: {
      type: 'EVENT',
      event: '',
    },
    actions: [
      {
        type: 'EMAIL',
        config: {},
      },
    ],
    isActive: true,
  });

  // Update form data when workflow changes
  useEffect(() => {
    if (workflow) {
      setFormData({
        name: workflow.name || '',
        description: workflow.description || '',
        trigger: {
          type: workflow.trigger?.type || 'EVENT',
          event: workflow.trigger?.event || '',
        },
        actions: workflow.actions?.map(action => ({
          type: action.type as 'WEBHOOK' | 'EMAIL' | 'SMS' | 'API_CALL' | 'DATABASE',
          config: action.config || {},
        })) || [
          {
            type: 'EMAIL',
            config: {},
          },
        ],
        isActive: workflow.isActive ?? true,
      });
    }
  }, [workflow]);

  const handleSubmit = async () => {
    if (workflow) {
      await onSubmit(workflow.id, formData);
    }
  };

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
        <DialogHeader className="text-center pb-6 border-b border-border dark:border-border flex-shrink-0">
          <DialogTitle className="text-2xl font-bold text-foreground dark:text-foreground flex items-center justify-center gap-2">
            <Edit className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            Edit Workflow
          </DialogTitle>
          <DialogDescription className="text-muted-foreground dark:text-muted-foreground text-base">
            Update your workflow configuration and settings.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="space-y-6 py-4">
            {/* Workflow Name Section */}
            <div className="bg-background dark:bg-card rounded-lg p-4 border border-border dark:border-border shadow-sm">
              <Label
                htmlFor="name"
                className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
              >
                Workflow Name
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Welcome New Users"
                disabled={loading}
                className="h-12 text-base border-2 border-border dark:border-border focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 transition-all duration-200 bg-background text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
              />
              <p className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                Give your workflow a descriptive name
              </p>
            </div>

            {/* Trigger Event Section */}
            <div className="bg-background dark:bg-card rounded-lg p-4 border border-border dark:border-border shadow-sm">
              <Label
                htmlFor="trigger"
                className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
              >
                Trigger Event
              </Label>
              <Select
                value={formData.trigger.event}
                onValueChange={value =>
                  setFormData({
                    ...formData,
                    trigger: { ...formData.trigger, event: value },
                  })
                }
                disabled={loading}
              >
                <SelectTrigger className="h-12 text-base border-2 border-border dark:border-border focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 transition-all duration-200 bg-background text-foreground dark:text-foreground disabled:opacity-50">
                  <SelectValue placeholder="Select a trigger event" />
                </SelectTrigger>
                <SelectContent
                  className={`z-[9999] ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}
                >
                  {Object.entries(TRIGGER_EVENTS).map(([key, value]) => (
                    <SelectItem
                      key={key}
                      value={key}
                      className="hover:bg-muted dark:hover:bg-accent"
                    >
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                Choose what event will trigger this workflow
              </p>
            </div>

            {/* Description Section */}
            <div className="bg-background dark:bg-card rounded-lg p-4 border border-border dark:border-border shadow-sm">
              <Label
                htmlFor="description"
                className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block"
              >
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what this workflow does"
                rows={3}
                disabled={loading}
                className="text-base border-2 border-border dark:border-border focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 transition-all duration-200 bg-background text-foreground dark:text-foreground placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
              />
              <p className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                Explain the purpose and functionality of this workflow
              </p>
            </div>

            {/* Primary Action Section */}
            <div className="bg-background dark:bg-card rounded-lg p-4 border border-border dark:border-border shadow-sm">
              <Label className="text-sm font-semibold text-foreground dark:text-foreground mb-2 block">
                Primary Action
              </Label>
              <Select
                value={formData.actions[0]?.type}
                onValueChange={(value: 'WEBHOOK' | 'EMAIL' | 'SMS' | 'API_CALL' | 'DATABASE') =>
                  setFormData({
                    ...formData,
                    actions: [
                      {
                        type: value,
                        config: {},
                      },
                    ],
                  })
                }
                disabled={loading}
              >
                <SelectTrigger className="h-12 text-base border-2 border-border dark:border-border focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 transition-all duration-200 bg-background text-foreground dark:text-foreground disabled:opacity-50">
                  <SelectValue placeholder="Select an action" />
                </SelectTrigger>
                <SelectContent
                  className={`z-[9999] ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}
                >
                  {Object.entries(BACKEND_ACTION_TYPES).map(([key, value]) => (
                    <SelectItem
                      key={key}
                      value={key}
                      className="hover:bg-muted dark:hover:bg-accent"
                    >
                      {value.icon} {value.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground dark:text-muted-foreground mt-1">
                Choose the main action this workflow will perform
              </p>
            </div>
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
            disabled={!formData.name || !formData.trigger.event || loading}
            className="h-12 px-8 text-base font-medium bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 dark:from-purple-500 dark:to-indigo-500 dark:hover:from-purple-600 dark:hover:to-indigo-600 shadow-lg disabled:opacity-50"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loading size="sm" variant="spinner" />
                Updating...
              </div>
            ) : (
              <>
                <Edit className="mr-2 h-5 w-5" />
                Update Workflow
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
