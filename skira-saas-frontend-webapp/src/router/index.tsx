/**
 * Application Router Configuration
 * Centralized routing with protected routes and authentication guards
 */

import { AppLayout } from '@/components/layout/AppLayout';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { DashboardPage } from '@/pages/DashboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SignupPage } from '@/pages/SignupPage';
import { TestPage } from '@/pages/TestPage';
import { createBrowserRouter, Navigate } from 'react-router-dom';

// Dashboard sub-pages
import { ActionsManager } from '@/components/dashboard/ActionsManager';
import { ApiKeyTable } from '@/components/dashboard/ApiKeyPage';
import { ApiReference } from '@/components/dashboard/ApiReference';
import { BillingDashboard } from '@/components/dashboard/BillingDashboard';
import { OrganizationManagement } from '@/components/dashboard/OrganizationManagement';
import { SmsTemplateManagement } from '@/components/dashboard/SmsTemplateManagement';
import { UsageAnalytics } from '@/components/dashboard/UsageAnalytics';
import { WebhookTable } from '@/components/dashboard/WebhookPage';

// import { PaymentTest } from '@/components/debug/PaymentTest';
import { PaymentTestPage } from '@/pages/PaymentTestPage';
import { PaymentReturnHandler } from '@/components/dashboard/billing/PaymentReturnHandler';
import { UserProfilePage } from '@/pages/UserProfilePage';

export const router = createBrowserRouter([
  {
    path: '/test',
    element: <TestPage />,
  },
  {
    path: '/payment-test',
    element: <PaymentTestPage />,
  },
  {
    path: '/payment-return',
    element: <PaymentReturnHandler />,
  },

  {
    path: '/login',
    element: <LoginPage />,
    errorElement: (
      <ErrorBoundary>
        <div>Login error occurred</div>
      </ErrorBoundary>
    ),
  },
  {
    path: '/signup',
    element: <SignupPage />,
    errorElement: (
      <ErrorBoundary>
        <div>Signup error occurred</div>
      </ErrorBoundary>
    ),
  },

  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    errorElement: (
      <ErrorBoundary>
        <div>Application error occurred</div>
      </ErrorBoundary>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <DashboardPage />,
        children: [
          {
            index: true,
            element: <Navigate to="/dashboard/overview" replace />,
          },
          {
            path: 'overview',
            element: (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
                    <p className="text-muted-foreground">
                      Monitor your API usage and manage your integrations
                    </p>
                  </div>
                </div>
                <UsageAnalytics />
              </div>
            ),
          },
          {
            path: 'api-keys',
            element: (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">API Keys</h1>
                    <p className="text-muted-foreground">
                      Manage your API keys for secure access to Skira services
                    </p>
                  </div>
                </div>
                <ApiKeyTable />
              </div>
            ),
          },
          {
            path: 'webhooks',
            element: (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">Webhooks</h1>
                    <p className="text-muted-foreground">
                      Configure webhook endpoints to receive real-time notifications
                    </p>
                  </div>
                </div>
                <WebhookTable />
              </div>
            ),
          },
          {
            path: 'actions',
            element: (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">Actions Manager</h1>
                    <p className="text-muted-foreground">
                      Create and manage automated workflows and actions
                    </p>
                  </div>
                </div>
                <ActionsManager />
              </div>
            ),
          },
          {
            path: 'analytics',
            element: (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">Usage Analytics</h1>
                    <p className="text-muted-foreground">
                      Detailed analytics and insights about your API usage
                    </p>
                  </div>
                </div>
                <UsageAnalytics />
              </div>
            ),
          },
          {
            path: 'api-reference',
            element: (
              <div className="space-y-6">
                <ApiReference />
              </div>
            ),
          },
          {
            path: 'settings',
            element: <SettingsPage />,
          },
          {
            path: 'profile',
            element: <UserProfilePage />,
          },
          {
            path: 'organization',
            element: (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">Organization Management</h1>
                    <p className="text-muted-foreground">
                      Manage your organization settings, members, and permissions
                    </p>
                  </div>
                </div>
                <OrganizationManagement />
              </div>
            ),
          },
          {
            path: 'billing',
            element: (
              <div className="space-y-6">
                <BillingDashboard />
              </div>
            ),
          },
          {
            path: 'payment-test',
            element: (
              <div className="space-y-6">
                <PaymentTestPage />
              </div>
            ),
          },

          {
            path: 'sms-templates',
            element: (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">SMS Templates</h1>
                    <p className="text-muted-foreground">
                      Create and manage SMS templates for your communication needs
                    </p>
                  </div>
                </div>
                <SmsTemplateManagement />
              </div>
            ),
          },
          {
            path: 'help',
            element: (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">Help & Support</h1>
                    <p className="text-muted-foreground">Get help and support for using Skira</p>
                  </div>
                </div>
                <div className="text-center py-12">
                  <p className="text-lg text-muted-foreground">Help documentation coming soon...</p>
                </div>
              </div>
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);
