import { UserPlus, Crown, Shield, Users, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { type OrganizationMember } from '@/services/organizationService';

interface OrganizationMembersProps {
  members: OrganizationMember[];
  onInviteClick: () => void;
  onRoleChange: (memberId: string, newRole: OrganizationMember['role']) => void;
  onRemoveMember: (memberId: string) => void;
}

export function OrganizationMembers({
  members,
  onInviteClick,
  onRoleChange,
  onRemoveMember,
}: OrganizationMembersProps) {
  const getRoleIcon = (role: OrganizationMember['role']) => {
    switch (role) {
      case 'OWNER':
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'ADMIN':
        return <Shield className="h-4 w-4 text-blue-500" />;
      default:
        return <Users className="h-4 w-4 text-muted-foreground" />;
    }
  };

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
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Team Members</h2>
        <Button onClick={onInviteClick}>
          <UserPlus className="h-4 w-4 mr-2" />
          Invite Member
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Permissions</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map(member => (
              <TableRow key={member.id}>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    {getRoleIcon(member.role)}
                    <div>
                      <div className="font-medium">{member.user?.fullName || 'Unknown'}</div>
                      <div className="text-sm text-muted-foreground">{member.user?.email}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={getRoleBadgeColor(member.role)}>{member.role}</Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(member.joinedAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {member.permissions.slice(0, 2).join(', ')}
                    {member.permissions.length > 2 && (
                      <span className="text-muted-foreground">
                        +{member.permissions.length - 2} more
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {member.role !== 'OWNER' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => onRoleChange(member.id, 'ADMIN')}
                          disabled={member.role === 'ADMIN'}
                        >
                          Make Admin
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onRoleChange(member.id, 'MEMBER')}
                          disabled={member.role === 'MEMBER'}
                        >
                          Make Member
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onRemoveMember(member.id)}
                          className="text-red-600"
                        >
                          Remove Member
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
