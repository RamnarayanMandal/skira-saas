import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { copyToClipboard } from '@/lib/utils';
import { toast } from '@/hooks/useToast';

interface CopyButtonProps {
  text: string;
  successMessage?: string;
  errorMessage?: string;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  children?: React.ReactNode;
}

export function CopyButton({
  text,
  successMessage = 'Copied to clipboard!',
  errorMessage = 'Failed to copy. Please copy manually.',
  variant = 'outline',
  size = 'sm',
  className = '',
  children,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const success = await copyToClipboard(text);
      if (success) {
        setCopied(true);
        toast.success(successMessage);
        // Reset the copied state after 2 seconds
        setTimeout(() => setCopied(false), 2000);
      } else {
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error('Copy failed:', error);
      toast.error(errorMessage);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleCopy}
      className={className}
      disabled={copied}
    >
      {copied ? (
        <>
          <Check className="mr-2 h-4 w-4" />
          Copied!
        </>
      ) : (
        <>
          <Copy className="mr-2 h-4 w-4" />
          {children || 'Copy'}
        </>
      )}
    </Button>
  );
}
