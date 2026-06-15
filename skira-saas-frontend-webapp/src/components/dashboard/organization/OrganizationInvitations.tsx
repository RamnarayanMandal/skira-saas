import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  type OrganizationInvitation,
  type OrganizationMember,
} from '@/services/organizationService';

interface OrganizationInvitationsProps {
  invitations: OrganizationInvitation[];
}

export function OrganizationInvitations({ invitations }: OrganizationInvitationsProps) {
  const getRoleBadgeColor = (role: OrganizationMember['role']) => {
    switch (role) {
      case 'OWNER':
        return 'bg-yellow-100 text-yellow-800';
      case 'ADMIN':
        return 'bg-blue-100 text-blue-800';
      case 'DEVELOPER':
        return 'bg-green-100 text-green-800';
      case 'BILLING':
        return 'bg-purple-100 text-purple-800';
      case 'VIEWER':
        return 'bg-muted text-foreground';
      default:
        return 'bg-muted text-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Pending Invitations</h2>

      <Card>
        {invitations.length === 0 ? (
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No pending invitations</p>
          </CardContent>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Invited By</TableHead>
                <TableHead>Sent</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invitations.map(invitation => (
                <TableRow key={invitation.id}>
                  <TableCell className="font-medium">{invitation.email}</TableCell>
                  <TableCell>
                    <Badge className={getRoleBadgeColor(invitation.role)}>{invitation.role}</Badge>
                  </TableCell>
                  <TableCell>{invitation.inviter?.fullName || 'Unknown'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(invitation.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{invitation.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
