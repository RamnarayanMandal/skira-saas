/**
 * Mobile Menu Component
 * Provides responsive navigation for mobile devices with slide-out drawer
 */

import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Menu,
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
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

const navigationItems = [
  {
    title: 'Overview',
    href: '/dashboard/overview',
    icon: LayoutDashboard,
    badge: null,
    permission: 'read',
  },
  {
    title: 'API Keys',
    href: '/dashboard/api-keys',
    icon: Key,
    badge: null,
    permission: 'api_read',
  },
  {
    title: 'Webhooks',
    href: '/dashboard/webhooks',
    icon: Webhook,
    badge: null,
    permission: 'webhook_read',
  },
  {
    title: 'Actions',
    href: '/dashboard/actions',
    icon: Zap,
    badge: 'Pro',
    permission: 'workflow_read',
  },
  {
    title: 'Analytics',
    href: '/dashboard/analytics',
    icon: BarChart3,
    badge: null,
    permission: 'analytics_read',
  },
  {
    title: 'Organization',
    href: '/dashboard/organization',
    icon: Building2,
    badge: null,
    permission: 'org_read',
  },
  {
    title: 'SMS Templates',
    href: '/dashboard/sms-templates',
    icon: MessageSquare,
    badge: null,
    permission: 'template_read',
  },
  {
    title: 'Billing',
    href: '/dashboard/billing',
    icon: CreditCard,
    badge: null,
    permission: 'billing_read',
  },
  {
    title: 'API Reference',
    href: '/dashboard/api-reference',
    icon: BookOpen,
    badge: null,
    permission: 'read',
  },
];

const bottomItems = [
  {
    title: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
    permission: 'user_read',
  },
  {
    title: 'Help & Support',
    href: '/dashboard/help',
    icon: HelpCircle,
    permission: 'read',
  },
];

interface MobileMenuProps {
  className?: string;
  unreadNotifications?: number;
}

export function MobileMenu({ className, unreadNotifications = 0 }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { logout, user } = useAuthStore();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  const handleNavClick = () => {
    setIsOpen(false);
  };

  // Check if user has permission for navigation item
  const hasPermission = () => {
    // In a real app, you'd check user permissions
    // For now, we'll show all items
    return true;
  };

  // Get filtered navigation items based on permissions
  const filteredNavigationItems = navigationItems.filter(() => hasPermission());
  const filteredBottomItems = bottomItems.filter(() => hasPermission());

  return (
    <div className={cn('md:hidden', className)}>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Open mobile menu">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-80 z-[90]">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation Menu</SheetTitle>
            <SheetDescription>Access all dashboard sections and settings</SheetDescription>
          </SheetHeader>

          <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="flex items-center px-6 py-4 border-b">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-sm">S</span>
                </div>
                <span className="font-semibold text-lg">Skira</span>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
              <div className="space-y-1">
                <h3 className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Main
                </h3>
                {filteredNavigationItems.map(item => {
                  const isActive = location.pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      onClick={handleNavClick}
                      className={({ isActive: linkActive }) =>
                        `group flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                          linkActive || isActive
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                        }`
                      }
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </div>
                      {item.badge && (
                        <Badge variant="secondary" className="text-xs">
                          {item.badge}
                        </Badge>
                      )}
                      {item.title === 'Actions' && unreadNotifications > 0 && (
                        <Badge variant="destructive" className="text-xs">
                          {unreadNotifications}
                        </Badge>
                      )}
                    </NavLink>
                  );
                })}
              </div>

              <div className="pt-6 space-y-1">
                <h3 className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Support
                </h3>
                {filteredBottomItems.map(item => {
                  const isActive = location.pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      onClick={handleNavClick}
                      className={({ isActive: linkActive }) =>
                        `group flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                          linkActive || isActive
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  );
                })}
              </div>

              {/* Status Indicator */}
              <div className="pt-6">
                <div className="px-2 py-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full animate-pulse bg-green-500" />
                    <span className="text-xs text-muted-foreground">All systems operational</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">99.9% uptime this month</p>
                </div>
              </div>
            </nav>

            {/* User Section */}
            <div className="border-t p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium">{user?.name?.charAt(0) || 'U'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user?.name || 'User'}</p>
                  <p className="text-xs text-muted-foreground truncate">Organization</p>
                </div>
                <ThemeToggle />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
