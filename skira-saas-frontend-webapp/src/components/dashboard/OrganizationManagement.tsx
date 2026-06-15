/**
 * Organization Management Component
 * Comprehensive organization settings, member management, and analytics
 */

import { useState, useEffect, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  getOrganization,
  getOrganizationMembers,
  inviteOrganizationMember,
  updateOrganizationMember,
  removeOrganizationMember,
  getOrganizationInvitations,
  type Organization,
  type OrganizationMember,
  type OrganizationInvitation,
} from '@/services/organizationService';
import { useAuthStore } from '@/store/authStore';

// Import modular components
import { OrganizationOverview } from './organization/OrganizationOverview';
import { OrganizationMembers } from './organization/OrganizationMembers';
import { OrganizationInvitations } from './organization/OrganizationInvitations';
import { OrganizationSettings } from './organization/OrganizationSettings';
import { InviteMemberDialog } from './organization/InviteMemberDialog';
import { OrganizationError } from './organization/OrganizationError';
import { OrganizationNotFound } from './organization/OrganizationNotFound';

export function OrganizationManagement() {
  const { user } = useAuthStore();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [invitations, setInvitations] = useState<OrganizationInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: '',
    role: 'MEMBER' as OrganizationMember['role'],
  });

  const loadOrganizationData = useCallback(async () => {
    // For testing purposes, use a fallback organization ID if user doesn't have one
    const organizationId = user?.organizationId || 'test-org-123';

    console.log('Loading organization data for ID:', organizationId);
    console.log('Current user:', user);

    try {
      setLoading(true);
      setError(null);

      console.log('Loading organization data for ID:', organizationId);

      const [orgData, membersData, invitationsData] = await Promise.all([
        getOrganization(organizationId),
        getOrganizationMembers(organizationId),
        getOrganizationInvitations(organizationId),
      ]);

      console.log('Organization API responses:', { orgData, membersData, invitationsData });

      if (orgData.success && orgData.data) {
        setOrganization(orgData.data as Organization);
      } else {
        console.error('Organization data failed:', orgData);
        setError('Failed to load organization data');
      }

      if (membersData.success && membersData.data) {
        // Handle both array and object with data property
        const membersArray = Array.isArray(membersData.data)
          ? membersData.data
          : (membersData.data as { members?: OrganizationMember[] }).members || [];
        setMembers(membersArray as OrganizationMember[]);
      } else {
        console.error('Members data failed:', membersData);
        setMembers([]);
      }

      if (invitationsData.success && invitationsData.data) {
        // Handle both array and object with data property
        const invitationsArray = Array.isArray(invitationsData.data)
          ? invitationsData.data
          : (invitationsData.data as { invitations?: OrganizationInvitation[] }).invitations || [];
        setInvitations(invitationsArray as OrganizationInvitation[]);
      } else {
        console.error('Invitations data failed:', invitationsData);
        setInvitations([]);
      }
    } catch (error) {
      console.error('Organization data error:', error);
      setError('Failed to load organization data. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadOrganizationData();
  }, [loadOrganizationData]);

  console.log(user, 'user');

  const handleInviteMember = async () => {
    const organizationId = user?.organizationId || 'test-org-123';
    if (!organizationId || !inviteForm.email) return;

    try {
      await inviteOrganizationMember(organizationId, {
        email: inviteForm.email,
        role: inviteForm.role,
        permissions: ['read'], // Default permissions
      });

      toast.success('Invitation sent successfully');
      setShowInviteDialog(false);
      setInviteForm({ email: '', role: 'MEMBER' });
      loadOrganizationData();
    } catch (error) {
      toast.error('Failed to send invitation');
      console.error('Invite error:', error);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: OrganizationMember['role']) => {
    const organizationId = user?.organizationId || 'test-org-123';
    if (!organizationId) return;

    try {
      await updateOrganizationMember(organizationId, memberId, { role: newRole });
      toast.success('Member role updated');
      loadOrganizationData();
    } catch (error) {
      toast.error('Failed to update member role');
      console.error('Role update error:', error);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    const organizationId = user?.organizationId || 'test-org-123';
    if (!organizationId) return;

    try {
      await removeOrganizationMember(organizationId, memberId);
      toast.success('Member removed');
      loadOrganizationData();
    } catch (error) {
      toast.error('Failed to remove member');
      console.error('Remove member error:', error);
    }
  };



  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading organization data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return <OrganizationError error={error} onRetry={loadOrganizationData} />;
  }

  if (!organization) {
    return <OrganizationNotFound onRefresh={loadOrganizationData} />;
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="lg:flex md:flex block justify-center gap-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="invitations">Invitations</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <OrganizationOverview 
            organization={organization} 
            invitationsCount={invitations.length} 
          />
        </TabsContent>

        <TabsContent value="members" className="space-y-6">
          <OrganizationMembers
            members={members}
            onInviteClick={() => setShowInviteDialog(true)}
            onRoleChange={handleRoleChange}
            onRemoveMember={handleRemoveMember}
          />
        </TabsContent>

        <TabsContent value="invitations" className="space-y-6">
          <OrganizationInvitations invitations={invitations} />
        </TabsContent>

        <TabsContent value="settings">
          <OrganizationSettings />
        </TabsContent>
      </Tabs>

      {/* Invite Member Dialog */}
      <InviteMemberDialog
        isOpen={showInviteDialog}
        onClose={() => setShowInviteDialog(false)}
        onSubmit={handleInviteMember}
        formData={inviteForm}
        onFormChange={(field, value) => 
          setInviteForm({ ...inviteForm, [field]: value })
        }
      />
    </div>
  );
}
