/**
 * Main Application Layout
 * Provides the overall structure with sidebar navigation and main content area
 */

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { SidebarNav } from '@/components/dashboard/SidebarNav';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { NotificationDropdown } from './NotificationDropdown';
import { Toaster } from '../ui/toaster';
import { Button } from '../ui/button';
import { Menu, X } from 'lucide-react';
import { useTheme } from 'next-themes';

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme } = useTheme();

  return (
    <div className="h-screen w-screen bg-gradient-to-br ">
      {/* Background Pattern */}

      <div
        className={`absolute inset-0 ${theme === 'dark' ? 'bg-grid-pattern opacity-5' : 'opacity-10'} pointer-events-none`}
      ></div>

      {/* Fixed Background Bubbles */}
      <div
        className={`fixed top-20 left-20 w-72 h-72 bg-blue-400 ${theme === 'dark' ? 'bg-blue-700' : 'bg-blue-400'} rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-blob pointer-events-none`}
      ></div>
      <div
        className={`fixed top-40 right-20 w-72 h-72 bg-purple-400 ${theme === 'dark' ? 'bg-purple-600' : 'bg-purple-400'} rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-blob animation-delay-2000 pointer-events-none`}
      ></div>
      <div
        className={`fixed -bottom-8 left-40 w-72 h-72 bg-pink-400 ${theme === 'dark' ? 'bg-pink-600' : 'bg-pink-400'} rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-blob animation-delay-4000 pointer-events-none`}
      ></div>

      <div className="relative flex h-full w-full">
        {/* Desktop Sidebar - Always Visible */}
        <div className="hidden lg:flex lg:w-64 lg:flex-col h-full">
          <div
            className={`flex flex-col h-full  ${theme === 'dark' ? 'border-gray-700/50' : 'border-gray-200/50'} shadow-xl`}
          >
            <SidebarNav />
          </div>
        </div>

        {/* Mobile Sidebar Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className={`fixed inset-0 ${theme === 'dark' ? 'bg-black/50' : 'bg-white/50'} backdrop-blur-sm`}
              onClick={() => setMobileMenuOpen(false)}
            />
            <div
              className={`fixed left-0 top-0 h-full w-64 ${theme === 'dark' ? 'bg-gray-900/95' : 'bg-white/95'} backdrop-blur-md border-r ${theme === 'dark' ? 'border-gray-700/50' : 'border-gray-200/50'} shadow-2xl flex flex-col`}
            >
              <div
                className={`flex items-center justify-end p-4 border-b ${theme === 'dark' ? 'border-gray-700/50' : 'border-gray-200/50'} flex-shrink-0`}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:bg-accent/50 dark:hover:bg-accent/50 rounded-xl"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto min-h-0">
                <SidebarNav />
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col h-full">
          {/* Header */}
          <header
            className={`${theme === 'dark' ? 'bg-gray-900/80' : 'bg-white/80'} backdrop-blur-md border-b ${theme === 'dark' ? 'border-gray-700/50' : 'border-gray-200/50'} shadow-lg px-4 sm:px-6 py-3 flex-shrink-0`}
          >
            <div className="flex items-center justify-between">
              {/* Mobile Menu Button */}
              <div className="lg:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileMenuOpen(true)}
                  className="hover:bg-accent/50 dark:hover:bg-accent/50 rounded-xl"
                >
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </div>

              {/* Header Content */}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      Dashboard
                    </h1>
                    <p className="text-sm text-muted-foreground dark:text-muted-foreground mt-1">
                      Manage your API keys, webhooks, and integrations
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <NotificationDropdown />
                    <ThemeToggle />
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content Area - Single Scrollbar */}
          <main className="flex-1 overflow-y-auto p-6">
            <Outlet />
          </main>
        </div>
      </div>
      <Toaster />
    </div>
  );
}
