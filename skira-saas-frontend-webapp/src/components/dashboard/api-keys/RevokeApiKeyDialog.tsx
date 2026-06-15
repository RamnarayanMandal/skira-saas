import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, AlertTriangle, Shield, CheckCircle } from 'lucide-react';
import { useTheme } from 'next-themes';

interface RevokeApiKeyDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  apiKeyName?: string;
  loading?: boolean;
}

export function RevokeApiKeyDialog({
  isOpen,
  onClose,
  onConfirm,
  apiKeyName,
  loading = false,
}: RevokeApiKeyDialogProps) {
  const [reason, setReason] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const { theme } = useTheme();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim()) {
      try {
        await onConfirm(reason.trim());
        setIsSuccess(true);
        // Auto close after success
        setTimeout(() => {
          handleClose();
        }, 2000);
      } catch {
        // Error handling is done in parent component
      }
    }
  };

  const handleClose = () => {
    setReason('');
    setIsSuccess(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        className={`sm:max-w-[500px]  ${theme === 'dark' ? 'bg-gray-900 border-blue-700' : 'bg-white border-blue-200'}`}
        showCloseButton
      >
        <DialogHeader
          className={`text-center pb-4 ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}
        >
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ">
            {isSuccess ? (
              <CheckCircle className="h-8 w-8 text-green-600" />
            ) : (
              <AlertTriangle className="h-8 w-8 text-red-600" />
            )}
          </div>
          <DialogTitle className="text-2xl font-bold text-gray-900">
            {isSuccess ? 'API Key Revoked Successfully!' : 'Revoke API Key'}
          </DialogTitle>
          <DialogDescription className="text-gray-600 mt-2">
            {isSuccess ? (
              <span className="text-green-600 font-medium">
                The API key "{apiKeyName}" has been successfully revoked.
              </span>
            ) : (
              <>
                Are you sure you want to revoke the API key{' '}
                <span className="font-semibold text-gray-800">"{apiKeyName}"</span>? This action
                cannot be undone and will immediately invalidate the key.
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        {!isSuccess && (
          <form onSubmit={handleSubmit}>
            <div className="space-y-6 py-4">
              {/* Warning Box */}
              <div className="rounded-lg  border border-amber-200 p-4">
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-amber-800">
                    <p className="font-medium mb-1">Security Notice</p>
                    <p>
                      Revoking this API key will immediately stop all applications using it from
                      accessing your account. Make sure to update any applications that depend on
                      this key.
                    </p>
                  </div>
                </div>
              </div>

              {/* Reason Input */}
              <div className="space-y-3">
                <Label htmlFor="reason" className="text-sm font-semibold text-gray-700">
                  Reason for revocation <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="reason"
                  placeholder="e.g., Security concern, Key compromised, Application decommissioned, Testing completed..."
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  required
                  minLength={1}
                  className="min-h-[100px] resize-none border-gray-300 focus:border-red-400 focus:ring-red-400 placeholder:text-gray-400"
                  disabled={loading}
                />
                <p className="text-xs text-gray-500">
                  Providing a reason helps with audit trails and security compliance.
                </p>
              </div>
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={loading}
                className="w-full sm:w-auto border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={!reason.trim() || loading}
                className="w-full sm:w-auto bg-red-600 hover:bg-red-700 focus:ring-red-500 shadow-lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Revoking...
                  </>
                ) : (
                  <>
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Revoke API Key
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        )}

        {isSuccess && (
          <div className="text-center py-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-green-800 font-medium">
                The API key has been successfully revoked and is no longer active.
              </p>
            </div>
            <Button onClick={handleClose} className="bg-green-600 hover:bg-green-700 text-white">
              Close
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
