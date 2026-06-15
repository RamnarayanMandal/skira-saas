import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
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
import { useTheme } from 'next-themes';

interface CreateApiKeyDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateApiKeyData) => Promise<void>;
  loading: boolean;
}

interface CreateApiKeyData {
  name: string;
  environment: 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION' | 'TESTING';
  permissions: string[];
  expiresAt: string;
}

export function CreateApiKeyDialog({
  isOpen,
  onClose,
  onSubmit,
  loading,
}: CreateApiKeyDialogProps) {
  const [formData, setFormData] = useState<CreateApiKeyData>({
    name: '',
    environment: 'PRODUCTION',
    permissions: [],
    expiresAt: '',
  });

  const handleSubmit = async () => {
    await onSubmit(formData);
    // Reset form after successful submission
    setFormData({
      name: '',
      environment: 'PRODUCTION',
      permissions: [],
      expiresAt: '',
    });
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
        <DialogHeader className="text-center pb-6 border-b border-border flex-shrink-0">
          <DialogTitle className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
            <PlusCircle className={`h-6 w-6 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`} />
            Create New API Key
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-base">
            Create a new API key for accessing the Skira API. Choose the appropriate environment and
            permissions.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="space-y-6 py-4">
            {/* Key Name Section */}
            <div
              className={`  rounded-lg p-4 border border-border shadow-sm ${theme === 'dark' ? 'border-blue-700 text-white dark:bg-gray-900' : 'border-blue-200 bg-white'}`}
            >
              <Label htmlFor="keyName" className="text-sm font-semibold text-foreground mb-2 block">
                Key Name
              </Label>
              <Input
                id="keyName"
                placeholder="Enter a descriptive name for your API key..."
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                disabled={loading}
                className={`h-12 text-base border-2 border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all duration-200 bg-white${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
              />
              <p className="text-xs text-muted-foreground mt-1">
                This will help you identify the key later
              </p>
            </div>

            {/* Environment Section */}
            <div
              className={` rounded-lg p-4 border border-border shadow-sm ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
            >
              <Label
                htmlFor="environment"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Environment
              </Label>
              <Select
                value={formData.environment}
                onValueChange={value =>
                  setFormData({
                    ...formData,
                    environment: value as 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION' | 'TESTING',
                  })
                }
                disabled={loading}
              >
                <SelectTrigger
                  className={`h-12 text-base border-2 border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 transition-all duration-200 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
                >
                  <SelectValue placeholder="Select environment" />
                </SelectTrigger>
                <SelectContent
                  className={`z-[9999] ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'} `}
                >
                  <SelectItem
                    value="DEVELOPMENT"
                    className="flex items-center gap-2 hover:bg-muted dark:hover:bg-accent cursor-pointer"
                  >
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    Development
                  </SelectItem>
                  <SelectItem
                    value="STAGING"
                    className="flex items-center gap-2 hover:bg-muted dark:hover:bg-accent cursor-pointer"
                  >
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    Staging
                  </SelectItem>
                  <SelectItem
                    value="PRODUCTION"
                    className="flex items-center gap-2 hover:bg-muted dark:hover:bg-accent cursor-pointer"
                  >
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    Production
                  </SelectItem>
                  <SelectItem
                    value="TESTING"
                    className="flex items-center gap-2 hover:bg-muted dark:hover:bg-accent cursor-pointer"
                  >
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    Testing
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Choose the environment where this key will be used
              </p>
            </div>

            {/* Permissions Section */}
            <div
              className={` rounded-lg p-4 border border-border shadow-sm ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
            >
              <Label className="text-sm font-semibold text-foreground mb-3 block">
                Permissions
              </Label>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-muted dark:hover:bg-accent transition-colors">
                  <Checkbox
                    id="read"
                    checked={formData.permissions.includes('READ')}
                    onCheckedChange={checked => {
                      if (checked) {
                        setFormData({
                          ...formData,
                          permissions: [...formData.permissions, 'READ'],
                        });
                      } else {
                        setFormData({
                          ...formData,
                          permissions: formData.permissions.filter(p => p !== 'READ'),
                        });
                      }
                    }}
                    disabled={loading}
                    className="h-5 w-5 text-blue-600 dark:text-blue-400 disabled:opacity-50"
                  />
                  <div className="flex-1">
                    <Label htmlFor="read" className="text-sm font-medium text-foreground">
                      Read Access
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Allow reading data and resources
                    </p>
                  </div>
                </div>

                <div
                  className={`flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-muted dark:hover:bg-accent transition-colors ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
                >
                  <Checkbox
                    id="write"
                    checked={formData.permissions.includes('WRITE')}
                    onCheckedChange={checked => {
                      if (checked) {
                        setFormData({
                          ...formData,
                          permissions: [...formData.permissions, 'WRITE'],
                        });
                      } else {
                        setFormData({
                          ...formData,
                          permissions: formData.permissions.filter(p => p !== 'WRITE'),
                        });
                      }
                    }}
                    disabled={loading}
                    className={`h-5 w-5 text-blue-600 dark:text-blue-400 disabled:opacity-50 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
                  />
                  <div className="flex-1">
                    <Label htmlFor="write" className="text-sm font-medium text-foreground">
                      Write Access
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Allow creating and updating resources
                    </p>
                  </div>
                </div>

                <div
                  className={`flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-muted dark:hover:bg-accent transition-colors ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
                >
                  <Checkbox
                    id="admin"
                    checked={formData.permissions.includes('ADMIN')}
                    onCheckedChange={checked => {
                      if (checked) {
                        setFormData({
                          ...formData,
                          permissions: [...formData.permissions, 'ADMIN'],
                        });
                      } else {
                        setFormData({
                          ...formData,
                          permissions: formData.permissions.filter(p => p !== 'ADMIN'),
                        });
                      }
                    }}
                    disabled={loading}
                    className="h-5 w-5 text-blue-600 dark:text-blue-400 disabled:opacity-50"
                  />
                  <div className="flex-1">
                    <Label htmlFor="admin" className="text-sm font-medium text-foreground">
                      Admin Access
                    </Label>
                    <p className="text-xs text-muted-foreground">Full administrative privileges</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Expiration Section */}
            <div
              className={` rounded-lg p-4 border border-border shadow-sm ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
            >
              <Label
                htmlFor="expiresAt"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Expiration Date (Optional)
              </Label>
              <Input
                id="expiresAt"
                type="date"
                value={formData.expiresAt}
                onChange={e => setFormData({ ...formData, expiresAt: e.target.value })}
                disabled={loading}
                className={`h-12 text-base border-2 border-border focus:border-blue-500 text-foreground disabled:opacity-50 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
              />
              <p className="text-xs text-muted-foreground mt-1">Leave empty for no expiration</p>
            </div>
          </div>
        </div>

        <DialogFooter
          className={`pt-6 border-t border-border flex-shrink-0 rounded-b-xl ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
        >
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className={`h-12 px-6 text-base font-medium border-border text-foreground hover:bg-muted dark:hover:bg-accent disabled:opacity-50 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!formData.name.trim() || loading}
            className={`h-12 px-8 text-base font-medium bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-blue-500 dark:to-blue-600 dark:hover:from-blue-600 dark:hover:to-blue-700 shadow-lg disabled:opacity-50 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loading size="sm" variant="spinner" />
                Creating...
              </div>
            ) : (
              <>
                <PlusCircle className="mr-2 h-5 w-5" />
                Create API Key
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
