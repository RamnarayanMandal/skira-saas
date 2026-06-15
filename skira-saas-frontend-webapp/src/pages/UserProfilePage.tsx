/**
 * User Profile Page
 * Displays and manages user profile information
 */

import { UserProfile } from '@/components/user/UserProfile';
import SEO from '@/components/seo/SEO';

export function UserProfilePage() {
  return (
    <>
      <SEO
        title="User Profile - Skira"
        description="Manage your Skira account profile and preferences."
        keywords={['profile', 'account', 'settings', 'Skira', 'user management']}
        type="website"
      />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
            <p className="text-muted-foreground">Manage your account information and preferences</p>
          </div>
        </div>

        <UserProfile />
      </div>
    </>
  );
}
