import { Mail, Shield, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { type OrganizationMember } from '@/services/organizationService';
import { useTheme } from 'next-themes';

interface InviteMemberDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  formData: {
    email: string;
    role: OrganizationMember['role'];
  };
  onFormChange: (field: 'email' | 'role', value: string) => void;
}

export function InviteMemberDialog({
  isOpen,
  onClose,
  onSubmit,
  formData,
  onFormChange,
}: InviteMemberDialogProps) {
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
        <DialogHeader className="space-y-3 pb-4 border-b border-blue-100 dark:border-blue-800">
          <DialogTitle className="text-2xl font-bold  dark:text-white bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Invite Team Member
          </DialogTitle>
          <DialogDescription className="text-muted-foreground dark:text-muted-foreground text-sm leading-relaxed">
            Send an invitation to join your organization and collaborate on projects
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-sm font-semibold text-foreground dark:text-foreground flex items-center gap-2"
            >
              <Mail className="h-4 w-4 text-blue-500" />
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="member@example.com"
              value={formData.email}
              onChange={e => onFormChange('email', e.target.value)}
              className="h-12 px-4 border-2 border-border dark:border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 bg-background dark:bg-card text-foreground dark:text-white placeholder-gray-500 dark:placeholder-gray-400 rounded-lg transition-all duration-200 hover:border-border dark:hover:border-gray-500"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="role"
              className="text-sm font-semibold text-foreground dark:text-foreground flex items-center gap-2"
            >
              <Shield className="h-4 w-4 text-blue-500" />
              Role
            </Label>
            <Select
              value={formData.role}
              onValueChange={value => onFormChange('role', value as OrganizationMember['role'])}
            >
              <SelectTrigger className="h-12 px-4 border-2 border-border dark:border-border focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 bg-background dark:bg-card text-foreground dark:text-white rounded-lg transition-all duration-200 hover:border-border dark:hover:border-gray-500">
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                className={`${theme === 'dark' ? 'bg-gray-900' : 'bg-white'} z-[999] border-2 border-border dark:border-border shadow-xl rounded-lg`}
              >
                <SelectItem
                  value="MEMBER"
                  className="hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer"
                >
                  Member
                </SelectItem>
                <SelectItem
                  value="DEVELOPER"
                  className="hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer"
                >
                  Developer
                </SelectItem>
                <SelectItem
                  value="ADMIN"
                  className="hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer"
                >
                  Admin
                </SelectItem>
                <SelectItem
                  value="BILLING"
                  className="hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer"
                >
                  Billing
                </SelectItem>
                <SelectItem
                  value="VIEWER"
                  className="hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer"
                >
                  Viewer
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="pt-4 border-t border-blue-100 dark:border-blue-800 space-x-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="h-11 px-6 border-2 border-border dark:border-border text-foreground dark:text-foreground hover:bg-muted dark:hover:bg-accent hover:border-border dark:hover:border-gray-500 rounded-lg transition-all duration-200 font-medium"
          >
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            disabled={!formData.email}
            className="h-11 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-500"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Send Invitation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
