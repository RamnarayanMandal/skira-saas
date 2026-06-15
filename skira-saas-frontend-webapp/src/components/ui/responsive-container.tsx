/**
 * Responsive Container Component
 * Provides consistent padding and max-width across different screen sizes
 */

import { cn } from '@/lib/utils';

interface ResponsiveContainerProps {
  readonly children: React.ReactNode;
  readonly className?: string;
  readonly maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '7xl' | 'full';
  readonly padding?: 'sm' | 'md' | 'lg';
}

const maxWidthClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '7xl': 'max-w-7xl',
  full: 'max-w-full',
};

const paddingClasses = {
  sm: 'px-4 py-4',
  md: 'px-4 sm:px-6 py-6',
  lg: 'px-4 sm:px-6 md:px-8 py-8',
};

export function ResponsiveContainer({
  children,
  className,
  maxWidth = '7xl',
  padding = 'md',
}: ResponsiveContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full',
        maxWidthClasses[maxWidth],
        paddingClasses[padding],
        className
      )}
    >
      {children}
    </div>
  );
}
