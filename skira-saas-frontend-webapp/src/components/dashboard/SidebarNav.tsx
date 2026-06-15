/**
 * Sidebar Navigation Component
 * Provides dynamic navigation for the dashboard with real-time data and permission-based rendering
 */

import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import {
  LayoutDashboard,
  Key,
  Webhook,
  BarChart3,
  Zap,
  BookOpen,
  LogOut,
  Settings,
  HelpCircle,
  Building2,
  MessageSquare,
  CreditCard,

  // TestTube,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { getOrganization } from '@/services/organizationService';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';

const navigationItems = [
  { title: 'Overview', href: '/dashboard/overview', icon: LayoutDashboard },
  { title: 'API Keys', href: '/dashboard/api-keys', icon: Key },
  { title: 'Webhooks', href: '/dashboard/webhooks', icon: Webhook },
  { title: 'Actions', href: '/dashboard/actions', icon: Zap },
  { title: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
  { title: 'Organization', href: '/dashboard/organization', icon: Building2 },
  { title: 'SMS Templates', href: '/dashboard/sms-templates', icon: MessageSquare },
  { title: 'Billing', href: '/dashboard/billing', icon: CreditCard },
  // { title: 'Payment Test', href: '/dashboard/payment-test', icon: TestTube },
  { title: 'API Reference', href: '/dashboard/api-reference', icon: BookOpen },
];

const bottomItems = [
  { title: 'Settings', href: '/dashboard/settings', icon: Settings },
  { title: 'Help & Support', href: '/dashboard/help', icon: HelpCircle },
];

interface SidebarNavProps {
  readonly className?: string;
}

export function SidebarNav({ className }: SidebarNavProps) {
  const location = useLocation();
  const { logout, user } = useAuthStore();
  const [organizationData, setOrganizationData] = useState<{ name: string } | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const loadOrgData = async () => {
      try {
        if (user?.organizationId) {
          const orgResponse = await getOrganization(user.organizationId);
          if (orgResponse.success) {
            setOrganizationData(orgResponse.data as { name: string });
          }
        }
      } catch (error) {
        console.error('Error loading organization:', error);
      }
    };

    loadOrgData();
  }, [user?.organizationId]);

  const handleLogout = () => logout();

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Logo Section */}
      <div
        className={`flex items-center px-6 py-4 border-b flex-shrink-0 ${
          theme === 'dark'
            ? 'border-gray-700/50 bg-gradient-to-r from-slate-800/60 to-slate-700/40'
            : 'border-gray-200/60 bg-gradient-to-r from-gray-50 to-white'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <span className="font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Skira
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-6 min-h-0 overflow-y-auto">
        <div className="space-y-2">
          <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Main
          </h3>
          <div className="space-y-1">
            {navigationItems.map(item => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.href}
                  to={item.href}
                  className={({ isActive: linkActive }) =>
                    `group flex items-center justify-between px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                      linkActive || isActive
                        ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-blue-700 dark:text-blue-300 shadow-lg border border-blue-200/50 dark:border-blue-700/50 backdrop-blur-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-background/50 dark:hover:bg-accent/50 hover:shadow-md'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`h-5 w-5 ${
                        isActive ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground'
                      }`}
                    />
                    <span>{item.title}</span>
                  </div>
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Support Section */}
        <div className="space-y-2">
          <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Support
          </h3>
          <div className="space-y-4">
            {bottomItems.map(item => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.href}
                  to={item.href}
                  className={({ isActive: linkActive }) =>
                    `group flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                      linkActive || isActive
                        ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-blue-700 dark:text-blue-300 shadow-lg border border-blue-200/50 dark:border-blue-700/50 backdrop-blur-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-background/50 dark:hover:bg-accent/50 hover:shadow-md'
                    }`
                  }
                >
                  <Icon
                    className={`h-5 w-5 ${
                      isActive ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground'
                    }`}
                  />
                  <span>{item.title}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* System Status */}
        <div className="space-y-2">
          <div className="px-4 py-3 bg-background/50 rounded-xl border border-border/50 backdrop-blur-sm shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full animate-pulse bg-green-500 shadow-lg shadow-green-500/50" />
              <span className="text-sm font-medium text-foreground">All systems operational</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">99.9% uptime this month</p>
          </div>
        </div>
      </nav>

      {/* User Section */}
      <div
        className={`border-t p-4 ${theme === 'dark' ? 'border-gray-700/50' : 'border-gray-200/50'}`}
      >
        <div className="flex items-center gap-3 mb-4">
          <Link
            to="/dashboard/profile"
            className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg"
          >
            <span className="text-white font-bold text-sm">{user?.name?.charAt(0) || 'U'}</span>
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-muted-foreground truncate">
              {organizationData?.name || 'Organization'}
            </p>
          </div>
          <ThemeToggle />
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground hover:bg-background/50 rounded-xl"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </div>
  );
}
