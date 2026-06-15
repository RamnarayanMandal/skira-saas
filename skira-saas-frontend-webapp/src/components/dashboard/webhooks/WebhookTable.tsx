import { Button } from '@/components/ui/button';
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
import { Badge } from '@/components/ui/badge';
import { Loading, TableLoading } from '@/components/ui/loading';
import {
  MoreHorizontal,
  Copy,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  XCircle,
  ExternalLink,
  Play,
} from 'lucide-react';
import { type Webhook } from '@/services/webhookService';
import { useTheme } from 'next-themes';

interface WebhookTableProps {
  webhooks: Webhook[];
  loading: boolean;
  actionLoading: string | null;
  onEdit: (webhook: Webhook) => void;
  onDelete: (id: string) => void;
  onCopy: (text: string) => void;
  onTest: (id: string) => void;
}

export function WebhookTable({
  webhooks,
  loading,
  actionLoading,
  onEdit,
  onDelete,
  onCopy,
  onTest,
}: WebhookTableProps) {
  const { theme } = useTheme();
  const getStatusIcon = (status: Webhook['status']) => {
    switch (status) {
      case 'ACTIVE':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'INACTIVE':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'FAILED':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: Webhook['status']) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700';
      case 'INACTIVE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-700';
      case 'FAILED':
        return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700';
      default:
        return 'bg-muted text-foreground border-border dark:text-muted-foreground dark:border-border';
    }
  };

  if (loading) {
    return <TableLoading rows={5} columns={6} />;
  }

  if (webhooks.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-muted-foreground dark:text-muted-foreground">
          <ExternalLink className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">No webhooks found</h3>
          <p className="text-sm">Create your first webhook to get started</p>
        </div>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted dark:bg-card border-b border-border dark:border-border">
          <TableHead className="font-semibold text-foreground dark:text-foreground">Name</TableHead>
          <TableHead className="font-semibold text-foreground dark:text-foreground">URL</TableHead>
          <TableHead className="font-semibold text-foreground dark:text-foreground">
            Events
          </TableHead>
          <TableHead className="font-semibold text-foreground dark:text-foreground">
            Status
          </TableHead>
          <TableHead className="font-semibold text-foreground dark:text-foreground">
            Triggered
          </TableHead>
          <TableHead className="font-semibold text-foreground dark:text-foreground text-right">
            Actions
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {webhooks.map(webhook => (
          <TableRow
            key={webhook.id}
            className="hover:bg-muted/50 transition-colors duration-150 border-b border-border dark:border-border"
          >
            <TableCell className="font-medium text-foreground dark:text-foreground">
              {webhook.name}
            </TableCell>
            <TableCell className="max-w-xs">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground dark:text-muted-foreground truncate">
                  {webhook.url}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onCopy(webhook.url)}
                  className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground hover:bg-muted dark:text-muted-foreground dark:hover:text-muted-foreground dark:hover:bg-accent"
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {webhook.events.slice(0, 2).map(event => (
                  <Badge
                    key={event}
                    variant="outline"
                    className="text-xs bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-700"
                  >
                    {event}
                  </Badge>
                ))}
                {webhook.events.length > 2 && (
                  <Badge
                    variant="outline"
                    className="text-xs bg-muted text-muted-foreground border-border dark:text-muted-foreground dark:border-border"
                  >
                    +{webhook.events.length - 2}
                  </Badge>
                )}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex items-center space-x-2">
                {getStatusIcon(webhook.status)}
                <Badge className={`text-xs ${getStatusColor(webhook.status)}`}>
                  {webhook.status}
                </Badge>
              </div>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground dark:text-muted-foreground">
              {webhook.lastDelivery ? new Date(webhook.lastDelivery).toLocaleDateString() : 'Never'}
            </TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 hover:bg-muted dark:hover:bg-accent"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}
                >
                  <DropdownMenuItem
                    onClick={() => onTest(webhook.id)}
                    disabled={actionLoading === webhook.id}
                    className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-950/20 cursor-pointer"
                  >
                    {actionLoading === webhook.id ? (
                      <Loading size="sm" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                    <span>Test Webhook</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => onCopy(webhook.url)}
                    className="flex items-center space-x-2 text-green-600 hover:text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:text-green-300 dark:hover:bg-green-950/20 cursor-pointer"
                  >
                    <Copy className="h-4 w-4" />
                    <span>Copy URL</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => onEdit(webhook)}
                    className="flex items-center space-x-2 text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:text-orange-400 dark:hover:text-orange-300 dark:hover:bg-orange-950/20 cursor-pointer"
                  >
                    <Edit className="h-4 w-4" />
                    <span>Edit</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => onDelete(webhook.id)}
                    disabled={actionLoading === webhook.id}
                    className="flex items-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950/20 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
