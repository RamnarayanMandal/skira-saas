/**
 * Example: API Usage Demo Component
 * Demonstrates how to use the centralized API system
 */

import {
  useUserProfile,
  useUpdateProfile,
  useOrganizations,
  useApiKeys,
  useCreateApiKey,
  useDashboardAnalytics,
} from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

/**
 * Dashboard Component showing API integration
 */
export function ApiExampleDashboard() {
  // Using the centralized API hooks
  const { data: user, isLoading: userLoading, error: userError } = useUserProfile();
  const { data: organizations, isLoading: orgsLoading } = useOrganizations();
  const { user: authUser } = useAuthStore();
  const { data: apiKeys, isLoading: keysLoading } = useApiKeys({
    organizationId: authUser?.organizationId,
  });
  const { data: analytics, isLoading: analyticsLoading } = useDashboardAnalytics('30d');

  // Mutation hooks for actions
  const updateProfileMutation = useUpdateProfile();
  const createApiKeyMutation = useCreateApiKey();

  const handleUpdateProfile = async () => {
    try {
      await updateProfileMutation.mutateAsync({
        fullName: 'Updated Name',
      });
      console.log('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const handleCreateApiKey = async () => {
    try {
      await createApiKeyMutation.mutateAsync({
        name: 'New API Key',
        environment: 'DEVELOPMENT',
        permissions: ['READ', 'WRITE'],
        rateLimit: 1000,
        rateLimitWindow: 60000,
        ipWhitelist: [],
        ...(authUser?.organizationId && { organizationId: authUser.organizationId }),
      });
      console.log('API key created successfully!');
    } catch (error) {
      console.error('Failed to create API key:', error);
    }
  };

  if (userLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading dashboard...</span>
      </div>
    );
  }

  if (userError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Failed to load user data. Please try again.</p>
            <Button onClick={() => window.location.reload()} className="mt-4">
              Reload
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">API Integration Dashboard</h1>

      {/* User Profile Section */}
      <Card>
        <CardHeader>
          <CardTitle>User Profile</CardTitle>
        </CardHeader>
        <CardContent>
          {user?.data && (
            <div className="space-y-2">
              <p>
                <strong>Name:</strong> {user.data.fullName}
              </p>
              <p>
                <strong>Email:</strong> {user.data.email}
              </p>
              <p>
                <strong>Role:</strong> {user.data.role}
              </p>
              <p>
                <strong>Organization:</strong> {user.data.organizationId}
              </p>
              <Button
                onClick={handleUpdateProfile}
                disabled={updateProfileMutation.isPending}
                className="mt-4"
              >
                {updateProfileMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Profile'
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Organizations Section */}
      <Card>
        <CardHeader>
          <CardTitle>Organizations</CardTitle>
        </CardHeader>
        <CardContent>
          {orgsLoading ? (
            <div className="flex items-center">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading organizations...
            </div>
          ) : organizations?.data ? (
            <div className="space-y-2">
              {organizations.data.map(org => (
                <div key={org.id} className="p-2 border rounded">
                  <p>
                    <strong>{org.name}</strong>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {org.memberCount} members • {org.projectCount} projects
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p>No organizations found.</p>
          )}
        </CardContent>
      </Card>

      {/* API Keys Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            API Keys
            <Button
              onClick={handleCreateApiKey}
              disabled={createApiKeyMutation.isPending}
              size="sm"
            >
              {createApiKeyMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Key'
              )}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {keysLoading ? (
            <div className="flex items-center">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading API keys...
            </div>
          ) : apiKeys?.data ? (
            <div className="space-y-2">
              {apiKeys.data.items.map(key => (
                <div key={key.id} className="p-2 border rounded">
                  <p>
                    <strong>{key.name}</strong>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {key.environment} • Rate limit: {key.rateLimit}/min
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Last used:{' '}
                    {key.lastUsedAt ? new Date(key.lastUsedAt).toLocaleDateString() : 'Never'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p>No API keys found.</p>
          )}
        </CardContent>
      </Card>

      {/* Analytics Section */}
      <Card>
        <CardHeader>
          <CardTitle>Analytics (Last 30 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          {analyticsLoading ? (
            <div className="flex items-center">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading analytics...
            </div>
          ) : analytics?.data ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold">
                  {analytics.data.metrics.totalRequests.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Total Requests</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">
                  {analytics.data.metrics.uniqueUsers.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Unique Users</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">
                  {(analytics.data.metrics.errorRate * 100).toFixed(1)}%
                </p>
                <p className="text-sm text-muted-foreground">Error Rate</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{analytics.data.metrics.averageResponseTime}ms</p>
                <p className="text-sm text-muted-foreground">Avg Response</p>
              </div>
            </div>
          ) : (
            <p>No analytics data available.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/*
 * Example: Direct API Service Usage (without React Query)
 */
/*
async function directApiExample() {
  try {
    // Import the API service
    const { apiService } = await import('@/services/api');

    // Direct API calls
    const userResponse = await apiService.get('/users/me');
    console.log('User:', userResponse.data);

    const orgsResponse = await apiService.get('/organizations');
    console.log('Organizations:', orgsResponse.data);

    // Creating data
    const newApiKey = await apiService.post('/api-keys', {
      name: 'Integration Key',
      environment: 'PRODUCTION',
      permissions: ['READ'],
      rateLimit: 500,
    });
    console.log('New API Key:', newApiKey.data);

    // File upload example
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput?.files?.[0]) {
      const formData = new FormData();
      formData.append('avatar', fileInput.files[0]);

      const uploadResponse = await apiService.upload('/users/me/avatar', formData);
      console.log('Upload successful:', uploadResponse.data);
    }
  } catch (error) {
    console.error('API Error:', error);
  }
}
*/

/**
 * Example: Error Handling and Loading States
 */
export function ApiErrorHandlingExample() {
  const { data: user, isLoading, error, refetch } = useUserProfile();

  const updateMutation = useUpdateProfile();

  const handleUpdate = async () => {
    try {
      await updateMutation.mutateAsync({
        fullName: 'New Name',
        email: 'new@email.com',
      });
      // Success feedback
      console.log('Update successful!');
    } catch (error) {
      // Error is automatically handled by the API layer
      // You can add additional UI feedback here
      console.error('Update failed:', error);
    }
  };

  if (isLoading) {
    return <div>Loading user profile...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <h3>Error loading profile</h3>
        <p>{(error as Error).message}</p>
        <Button onClick={() => refetch()}>Try Again</Button>
      </div>
    );
  }

  return (
    <div>
      <h2>User Profile</h2>
      <p>Name: {user?.data.fullName}</p>
      <p>Email: {user?.data.email}</p>

      <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
        {updateMutation.isPending ? 'Updating...' : 'Update Profile'}
      </Button>

      {updateMutation.error && (
        <p className="error">Update failed: {(updateMutation.error as Error).message}</p>
      )}
    </div>
  );
}
