/**
 * Theme Provider Component
 * Provides theme context and management for the application
 * Uses next-themes for theme persistence and system preference detection
 */

import { ThemeProvider as NextThemesProvider } from 'next-themes';

interface ThemeProviderProps {
  readonly children: React.ReactNode;
  readonly defaultTheme?: string;
  readonly storageKey?: string;
}

export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'skira-theme',
  ...props
}: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={defaultTheme}
      enableSystem
      disableTransitionOnChange
      storageKey={storageKey}
      themes={['light', 'dark', 'system']}
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
