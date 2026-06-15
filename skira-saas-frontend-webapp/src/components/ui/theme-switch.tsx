/**
 * Simple Theme Switch Component
 * Provides a simple button to switch between light and dark themes
 * Ignores system theme for quick manual switching
 */

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

interface ThemeSwitchProps {
  readonly variant?: 'default' | 'ghost' | 'outline';
  readonly size?: 'default' | 'sm' | 'lg' | 'icon';
  readonly showLabel?: boolean;
  readonly className?: string;
}

export function ThemeSwitch({
  variant = 'ghost',
  size = 'icon',
  showLabel = false,
  className,
}: ThemeSwitchProps) {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant={variant} size={size} className={className} disabled>
        <Sun className="h-4 w-4" />
        {showLabel && <span className="ml-2">Light</span>}
      </Button>
    );
  }

  const isDark = resolvedTheme === 'dark';

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={toggleTheme}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      {showLabel && <span className="ml-2">{isDark ? 'Light' : 'Dark'}</span>}
      <span className="sr-only">Switch to {isDark ? 'light' : 'dark'} mode</span>
    </Button>
  );
}
