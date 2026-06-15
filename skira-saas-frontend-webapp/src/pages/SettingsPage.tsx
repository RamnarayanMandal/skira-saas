/**
 * Settings Page Component
 * Provides application settings including theme configuration
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Moon, Sun, Laptop, Palette, User, Bell, Shield, Globe, Check } from 'lucide-react';

export function SettingsPage() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  const getCurrentThemeInfo = () => {
    if (theme === 'system') {
      return {
        label: 'System',
        description: `Following system preference (${resolvedTheme})`,
        icon: Laptop,
      };
    }
    if (theme === 'dark') {
      return {
        label: 'Dark',
        description: 'Dark mode enabled',
        icon: Moon,
      };
    }
    return {
      label: 'Light',
      description: 'Light mode enabled',
      icon: Sun,
    };
  };

  const currentTheme = getCurrentThemeInfo();
  const CurrentThemeIcon = currentTheme.icon;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your account settings and preferences</p>
      </div>

      <div className="grid gap-6">
        {/* Appearance Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Appearance
            </CardTitle>
            <CardDescription>Customize the appearance and theme of your dashboard</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Theme Display */}
            <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <CurrentThemeIcon className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Current Theme</p>
                  <p className="text-sm text-muted-foreground">{currentTheme.description}</p>
                </div>
              </div>
              <Badge variant="outline" className="capitalize">
                {currentTheme.label}
              </Badge>
            </div>

            {/* Theme Selection */}
            <div className="space-y-4">
              <div>
                <Label className="text-base font-medium">Theme Selection</Label>
                <p className="text-sm text-muted-foreground mb-4">
                  Choose your preferred theme or follow system settings
                </p>
              </div>

              {/* Theme Cards - Single Row with Overlaid Icons */}
              <div className="grid grid-cols-3 gap-4">
                <ThemeCard
                  theme="light"
                  title="Light Mode"
                  description="Clean and bright interface"
                  icon={Sun}
                  isActive={theme === 'light'}
                  onClick={() => setTheme('light')}
                />
                <ThemeCard
                  theme="dark"
                  title="Dark Mode"
                  description="Easy on the eyes in low light"
                  icon={Moon}
                  isActive={theme === 'dark'}
                  onClick={() => setTheme('dark')}
                />
                <ThemeCard
                  theme="system"
                  title="System"
                  description="Follows your system preference"
                  icon={Laptop}
                  isActive={theme === 'system'}
                  onClick={() => setTheme('system')}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Account
            </CardTitle>
            <CardDescription>Manage your account information and preferences</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">Account settings coming soon...</div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
            <CardDescription>Configure how you receive notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">
              Notification settings coming soon...
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security
            </CardTitle>
            <CardDescription>Manage your security settings and API access</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">Security settings coming soon...</div>
          </CardContent>
        </Card>

        {/* Localization */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Region & Language
            </CardTitle>
            <CardDescription>Set your language, timezone, and regional preferences</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">
              Localization settings coming soon...
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

interface ThemeCardProps {
  readonly theme: string;
  readonly title: string;
  readonly description: string;
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly isActive: boolean;
  readonly onClick: () => void;
}

function ThemeCard({ title, description, icon: Icon, isActive, onClick }: ThemeCardProps) {
  return (
    <div
      className={`relative cursor-pointer transition-all duration-200 rounded-lg border-2 p-4 ${
        isActive
          ? 'border-purple-500 bg-gradient-to-br  shadow-lg'
          : 'border-border hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-md'
      }`}
      onClick={onClick}
    >
      {/* Icon Overlay */}
      <div className="relative mb-4">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center ${
            isActive
              ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
              : 'bg-muted text-muted-foreground'
          }`}
        >
          <Icon className="h-6 w-6" />
        </div>

        {/* Active Checkmark Overlay */}
        {isActive && (
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
            <Check className="h-3 w-3 text-white" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="space-y-2">
        <h3
          className={`font-semibold text-sm ${
            isActive ? 'text-purple-700 dark:text-purple-300' : 'text-foreground'
          }`}
        >
          {title}
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
      </div>

      {/* Active Badge */}
      {isActive && (
        <div className="absolute top-2 right-2">
          <Badge className="bg-green-500 text-white text-xs px-2 py-1">Active</Badge>
        </div>
      )}
    </div>
  );
}
