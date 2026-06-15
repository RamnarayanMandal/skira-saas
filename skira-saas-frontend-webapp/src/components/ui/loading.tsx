/**
 * Universal Loading Component
 * Reusable loading component for buttons, forms, and other loading states
 */

import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  className?: string;
  variant?: 'spinner' | 'dots' | 'pulse';
}

export function Loading({ size = 'md', text, className, variant = 'spinner' }: LoadingProps) {
  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-6 w-6',
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  if (variant === 'dots') {
    return (
      <div className={cn('flex items-center space-x-1', className)}>
        <div className="flex space-x-1">
          <div
            className={cn('bg-current rounded-full animate-pulse', sizeClasses[size])}
            style={{ animationDelay: '0ms' }}
          ></div>
          <div
            className={cn('bg-current rounded-full animate-pulse', sizeClasses[size])}
            style={{ animationDelay: '150ms' }}
          ></div>
          <div
            className={cn('bg-current rounded-full animate-pulse', sizeClasses[size])}
            style={{ animationDelay: '300ms' }}
          ></div>
        </div>
        {text && <span className={cn('ml-2', textSizeClasses[size])}>{text}</span>}
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className={cn('flex items-center space-x-2', className)}>
        <div className={cn('bg-current rounded-full animate-pulse', sizeClasses[size])}></div>
        {text && <span className={cn(textSizeClasses[size])}>{text}</span>}
      </div>
    );
  }

  // Default spinner variant
  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <Loader2 className={cn('animate-spin', sizeClasses[size])} />
      {text && <span className={cn(textSizeClasses[size])}>{text}</span>}
    </div>
  );
}

// Button Loading Component
interface ButtonLoadingProps {
  loading?: boolean;
  children: React.ReactNode;
  loadingText?: string;
  className?: string;
  disabled?: boolean;
}

export function ButtonLoading({
  loading,
  children,
  loadingText = 'Loading...',
  className,
  disabled,
}: ButtonLoadingProps) {
  return (
    <button className={className} disabled={loading || disabled}>
      {loading ? <Loading text={loadingText} size="sm" /> : children}
    </button>
  );
}

// Form Loading Component
interface FormLoadingProps {
  loading?: boolean;
  children: React.ReactNode;
  loadingText?: string;
  overlay?: boolean;
}

export function FormLoading({
  loading,
  children,
  loadingText = 'Processing...',
  overlay = false,
}: FormLoadingProps) {
  if (!loading) return <>{children}</>;

  if (overlay) {
    return (
      <div className="relative">
        {children}
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center rounded-lg">
          <Loading text={loadingText} size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8">
      <Loading text={loadingText} size="lg" />
    </div>
  );
}

// Page Loading Component
interface PageLoadingProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function PageLoading({ text = 'Loading page...', size = 'lg' }: PageLoadingProps) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loading text={text} size={size} />
    </div>
  );
}

// Table Loading Component
interface TableLoadingProps {
  rows?: number;
  columns?: number;
}

export function TableLoading({ rows = 5, columns = 6 }: TableLoadingProps) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex space-x-4">
          {Array.from({ length: columns }).map((_, j) => (
            <div
              key={j}
              className="h-4 bg-muted rounded animate-pulse flex-1"
              style={{ animationDelay: `${(i + j) * 100}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
