/**
 * Dashboard Page Component
 * Main dashboard layout with nested routing support and SEO
 */

import { Outlet } from 'react-router-dom';
import SEO from '@/components/seo/SEO';

export function DashboardPage() {
  return (
    <>
      <SEO
        title="Dashboard"
        description="Enterprise API management dashboard with real-time analytics and monitoring"
        keywords={['dashboard', 'analytics', 'API monitoring', 'enterprise']}
        type="website"
      />
      <div className="space-y-6">
        {/* Render the nested route content */}
        <Outlet />
      </div>
    </>
  );
}
