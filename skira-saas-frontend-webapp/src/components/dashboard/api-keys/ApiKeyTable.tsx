import { useState } from 'react';
import { MoreHorizontal, Copy, Trash2, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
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
import { type ApiKey, ENVIRONMENT_TYPES, formatUsage } from '@/services/apiKeyService';
import { RevokeApiKeyDialog } from './RevokeApiKeyDialog';
import { useTheme } from 'next-themes';

interface ApiKeyTableProps {
  keys: ApiKey[];
  loading: boolean;
  onCopyKey: (text: string) => void;
  onRegenerateKey?: (id: string) => void;
  onRevokeKey: (id: string, reason: string) => Promise<void>;
  onDeleteKey: (id: string) => void;
}

export function ApiKeyTable({
  keys,
  loading,
  onCopyKey,
  onRegenerateKey,
  onRevokeKey,
  onDeleteKey,
}: ApiKeyTableProps) {
  const [revokeDialog, setRevokeDialog] = useState<{
    isOpen: boolean;
    keyId: string;
    keyName: string;
  }>({
    isOpen: false,
    keyId: '',
    keyName: '',
  });

  const { theme } = useTheme();

  const handleRevokeClick = (keyId: string, keyName: string) => {
    setRevokeDialog({
      isOpen: true,
      keyId,
      keyName,
    });
  };

  const handleRevokeConfirm = async (reason: string) => {
    try {
      await onRevokeKey(revokeDialog.keyId, reason);
      setRevokeDialog({ isOpen: false, keyId: '', keyName: '' });
    } catch (error) {
      // Error is handled in the parent component
      console.error('Error revoking API key:', error);
    }
  };

  const handleRevokeClose = () => {
    setRevokeDialog({ isOpen: false, keyId: '', keyName: '' });
  };
  const getStatusBadge = (status: ApiKey['status']) => {
    const colors = {
      ACTIVE: 'bg-green-100 text-green-800',
      INACTIVE: 'bg-muted text-foreground',
      EXPIRED: 'bg-red-100 text-red-800',
      REVOKED: 'bg-red-100 text-red-800',
    };

    return <Badge className={colors[status] || 'bg-muted text-foreground'}>{status}</Badge>;
  };

  const getEnvironmentBadge = (environment: ApiKey['environment']) => {
    const envType = ENVIRONMENT_TYPES[environment];
    const colorClasses = {
      blue: 'bg-blue-100 text-blue-800',
      yellow: 'bg-yellow-100 text-yellow-800',
      green: 'bg-green-100 text-green-800',
      purple: 'bg-purple-100 text-purple-800',
    };

    const colorKey = envType?.color;
    const colorClass =
      colorKey && colorKey in colorClasses ? colorClasses[colorKey] : 'bg-muted text-foreground';

    return <Badge className={colorClass}>{envType?.label || environment}</Badge>;
  };

  if (loading) {
    return (
      <Card>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading API keys...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Key Preview</TableHead>
                <TableHead>Environment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Last Used</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {keys.map(key => (
                <TableRow key={key.id}>
                  <TableCell className="font-medium">{key.name}</TableCell>
                  <TableCell className="font-mono">
                    {key.keyPreview || key.keyPrefix || '••••••••••••••••'}
                  </TableCell>
                  <TableCell>{getEnvironmentBadge(key.environment)}</TableCell>
                  <TableCell>{getStatusBadge(key.status)}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>
                        {formatUsage(
                          key.usage?.totalRequests || key.usageStats?.totalRequests || 0
                        )}{' '}
                        requests
                      </div>
                      <div className="text-muted-foreground">
                        {key.rateLimit || 1000} requests limit
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {key.lastUsedAt ? new Date(key.lastUsedAt).toLocaleDateString() : 'Never'}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}
                      >
                        <DropdownMenuItem
                          onClick={() =>
                            onCopyKey(key.keyPreview || key.keyPrefix || '••••••••••••••••')
                          }
                        >
                          <Copy className="mr-2 h-4 w-4" /> Copy Preview
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onRegenerateKey?.(key.id)}>
                          <RefreshCw className="mr-2 h-4 w-4" /> Regenerate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleRevokeClick(key.id, key.name)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Revoke
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onDeleteKey(key.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {keys.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No API keys found. Create your first API key to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <RevokeApiKeyDialog
        isOpen={revokeDialog.isOpen}
        onClose={handleRevokeClose}
        onConfirm={handleRevokeConfirm}
        apiKeyName={revokeDialog.keyName}
        loading={loading}
      />
    </>
  );
}
