/**
 * Theme Toggle Component
 * Dark mode improvements:
 * - Always show moon icon when dark mode is active
 * - Dropdown modal background dark in dark mode
 * - Text becomes white in dark mode
 */

import { Moon, Sun, Laptop } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  readonly variant?: 'default' | 'ghost' | 'outline';
  readonly size?: 'default' | 'sm' | 'lg' | 'icon';
  readonly showLabel?: boolean;
  readonly className?: string;
}

export function ThemeToggle({
  variant = 'ghost',
  size = 'icon',
  showLabel = false,
  className,
}: ThemeToggleProps) {
  const { theme, setTheme, systemTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant={variant} size={size} className={className} disabled>
        <Sun className="h-4 w-4" />
        {showLabel && <span className="ml-2">Theme</span>}
      </Button>
    );
  }

  const getCurrentIcon = () => {
    if (theme === 'system') {
      return systemTheme === 'dark' ? Moon : Sun;
    }
    return resolvedTheme === 'dark' ? Moon : Sun;
  };

  const CurrentIcon = getCurrentIcon();

  const themeOptions = [
    { label: 'Light', value: 'light', icon: Sun },
    { label: 'Dark', value: 'dark', icon: Moon },
    { label: 'System', value: 'system', icon: Laptop },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          className={cn(
            'rounded-xl transition-all duration-200 shadow-sm hover:shadow-md',
            'hover:bg-blue-50 focus:bg-blue-100 border border-transparent hover:border-blue-200',
            'dark:hover:bg-accent/50 dark:focus:bg-accent/50 dark:border-border/50',
            className
          )}
        >
          {/* Button Icon */}
          <CurrentIcon
            className={cn(
              'h-4 w-4',
              resolvedTheme === 'dark'
                ? 'text-white' // Dark mode button icon white
                : 'text-gray-700'
            )}
          />
          {showLabel && <span className="ml-2">Theme</span>}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className={cn(
          'w-44 backdrop-blur-md border border-border/50 shadow-xl rounded-xl p-1',
          'bg-white/95', // light mode background
          'dark:bg-gray-900 dark:text-white' // dark mode full dark with white text
        )}
      >
        {themeOptions.map(option => {
          const IconComponent = option.icon;
          const isActive = theme === option.value;

          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => setTheme(option.value)}
              className={cn(
                'cursor-pointer flex items-center gap-3 px-4 py-3 text-sm transition-all duration-200 rounded-lg',
                isActive
                  ? 'bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 shadow-sm border border-blue-200 dark:from-blue-600/20 dark:to-purple-600/20 dark:text-blue-300 dark:border-blue-700/50'
                  : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-white dark:hover:text-blue-200 dark:hover:bg-gray-800'
              )}
            >
              <IconComponent
                className={`h-4 w-4 ${
                  isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-300'
                }`}
              />
              <span className="flex-1 font-medium">{option.label}</span>
              {isActive && (
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">✓</span>
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
