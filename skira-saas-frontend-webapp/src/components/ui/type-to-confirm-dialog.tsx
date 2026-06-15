/**
 * Type-to-Confirm Dialog Component
 * Enterprise-grade destructive action confirmation with type-to-confirm pattern
 */

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { AlertTriangle, Trash2, Ban, XCircle } from 'lucide-react';

interface TypeToConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText: string;
  confirmLabel?: string;
  variant?: 'destructive' | 'warning';
  icon?: 'delete' | 'ban' | 'warning' | 'error';
}

export function TypeToConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  confirmText,
  confirmLabel = 'Delete',
  variant = 'destructive',
  icon = 'delete',
}: Readonly<TypeToConfirmDialogProps>) {
  const [inputValue, setInputValue] = useState('');
  const [isValid, setIsValid] = useState(false);

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (!open) {
      setInputValue('');
      setIsValid(false);
    }
  }, [open]);

  // Validate input
  useEffect(() => {
    setIsValid(inputValue.trim() === confirmText.trim());
  }, [inputValue, confirmText]);

  const handleConfirm = () => {
    if (isValid) {
      onConfirm();
      onOpenChange(false);
    }
  };

  const getIcon = () => {
    switch (icon) {
      case 'delete':
        return <Trash2 className="h-6 w-6 text-destructive" />;
      case 'ban':
        return <Ban className="h-6 w-6 text-destructive" />;
      case 'error':
        return <XCircle className="h-6 w-6 text-destructive" />;
      case 'warning':
      default:
        return <AlertTriangle className="h-6 w-6 text-destructive" />;
    }
  };

  const getVariantClasses = () => {
    return variant === 'destructive'
      ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground'
      : 'bg-orange-500 hover:bg-orange-600 text-white';
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            {getIcon()}
          </div>
          <AlertDialogTitle className="text-lg font-semibold">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-left mt-4">{description}</AlertDialogDescription>
        </AlertDialogHeader>

        <div className="py-4">
          <div className="space-y-2">
            <Label htmlFor="confirmInput" className="text-sm font-medium">
              Type{' '}
              <span className="font-mono bg-muted px-1 py-0.5 rounded text-xs">{confirmText}</span>{' '}
              to confirm:
            </Label>
            <Input
              id="confirmInput"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder={`Type "${confirmText}" here`}
              className={`font-mono ${
                inputValue && !isValid ? 'border-destructive focus-visible:ring-destructive/20' : ''
              }`}
              autoComplete="off"
              autoFocus
            />
            {inputValue && !isValid && (
              <p className="text-xs text-destructive">Please type exactly: {confirmText}</p>
            )}
          </div>
        </div>

        <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
          <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
          <Button
            onClick={handleConfirm}
            disabled={!isValid}
            className={`w-full sm:w-auto ${getVariantClasses()}`}
          >
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Pre-built destructive action dialogs
export function DeleteWorkflowDialog({
  open,
  onOpenChange,
  onConfirm,
  workflowName,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  workflowName: string;
}>) {
  return (
    <TypeToConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      title="Delete Workflow"
      description={`This action cannot be undone. This will permanently delete the workflow "${workflowName}" and all its execution history.`}
      confirmText={workflowName}
      confirmLabel="Delete Workflow"
      variant="destructive"
      icon="delete"
    />
  );
}

export function DeleteApiKeyDialog({
  open,
  onOpenChange,
  onConfirm,
  keyName,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  keyName: string;
}>) {
  return (
    <TypeToConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      title="Revoke API Key"
      description={`This action cannot be undone. This will permanently revoke the API key "${keyName}" and stop all access using this key.`}
      confirmText={keyName}
      confirmLabel="Revoke Key"
      variant="destructive"
      icon="ban"
    />
  );
}

export function DeleteOrganizationDialog({
  open,
  onOpenChange,
  onConfirm,
  organizationName,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  organizationName: string;
}>) {
  return (
    <TypeToConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      title="Delete Organization"
      description={`This is extremely dangerous. This will permanently delete the organization "${organizationName}", all its data, and cannot be undone.`}
      confirmText={organizationName}
      confirmLabel="Delete Organization"
      variant="destructive"
      icon="error"
    />
  );
}

export function DeleteWebhookDialog({
  open,
  onOpenChange,
  onConfirm,
  webhookUrl,
}: Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  webhookUrl: string;
}>) {
  // Extract domain from URL for confirmation
  const confirmText = new URL(webhookUrl).hostname;

  return (
    <TypeToConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      title="Delete Webhook"
      description={`This action cannot be undone. This will permanently delete the webhook endpoint and stop all notifications to "${webhookUrl}".`}
      confirmText={confirmText}
      confirmLabel="Delete Webhook"
      variant="destructive"
      icon="delete"
    />
  );
}
