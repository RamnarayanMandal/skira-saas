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
import { Loading } from '@/components/ui/loading';
import { MoreHorizontal, Play, Pause, Edit, Trash2 } from 'lucide-react';
import { type WorkflowAction, TRIGGER_EVENTS, ACTION_TYPES } from '@/services/workflowService';
import { useTheme } from 'next-themes';

interface ActionsTableProps {
  workflows: WorkflowAction[];
  loading: boolean;
  actionLoading: string | null;
  onExecute: (id: string) => void;
  onToggleStatus: (id: string, status: WorkflowAction['status']) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ActionsTable({
  workflows,
  loading,
  actionLoading,
  onExecute,
  onToggleStatus,
  onEdit,
  onDelete,
}: ActionsTableProps) {
  const { theme } = useTheme();

  const getStatusBadge = (isActive: boolean) => {
    return (
      <Badge
        variant="outline"
        className={
          isActive
            ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700'
            : 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-700'
        }
      >
        {isActive ? 'Active' : 'Inactive'}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loading size="lg" />
      </div>
    );
  }

  if (workflows.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-muted-foreground dark:text-muted-foreground">
          <Play className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">No workflows found</h3>
          <p className="text-sm">Create your first workflow to get started with automation.</p>
        </div>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Trigger</TableHead>
          <TableHead>Actions</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Last Executed</TableHead>
          <TableHead>Executions</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {workflows.map(workflow => (
          <TableRow key={workflow.id}>
            <TableCell>
              <div>
                <div className="font-medium">{workflow.name || 'Unnamed Workflow'}</div>
                <div className="text-sm text-muted-foreground">
                  {workflow.description || 'No description'}
                </div>
              </div>
            </TableCell>
            <TableCell>
              <div className="text-sm">
                <div className="font-medium">
                  {workflow.trigger?.event
                    ? TRIGGER_EVENTS[workflow.trigger.event as keyof typeof TRIGGER_EVENTS] ||
                      workflow.trigger.event
                    : 'No trigger configured'}
                </div>
                <div className="text-muted-foreground">
                  {workflow.trigger?.conditions?.length || 0} condition(s)
                </div>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {workflow.actions?.slice(0, 2).map((action, index) => (
                  <Badge key={`${action.type}-${index}`} variant="outline" className="text-xs">
                    {ACTION_TYPES[action.type as keyof typeof ACTION_TYPES]?.name || action.type}
                  </Badge>
                )) || 'No actions configured'}
                {workflow.actions && workflow.actions.length > 2 && (
                  <Badge variant="outline" className="text-xs">
                    +{workflow.actions.length - 2} more
                  </Badge>
                )}
              </div>
            </TableCell>
            <TableCell>{getStatusBadge(workflow.isActive ?? false)}</TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {workflow.lastExecuted
                ? new Date(workflow.lastExecuted).toLocaleDateString()
                : 'Never'}
            </TableCell>
            <TableCell>
              <div className="text-sm">
                <div>{workflow.executionCount ?? 0} total</div>
                <div className="text-muted-foreground">{workflow.successRate ?? 0}% success</div>
              </div>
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
                    onClick={() => onExecute(workflow.id)}
                    disabled={actionLoading === workflow.id}
                  >
                    {actionLoading === workflow.id ? (
                      <Loading size="sm" />
                    ) : (
                      <Play className="mr-2 h-4 w-4" />
                    )}
                    Execute Now
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onToggleStatus(workflow.id, workflow.status || 'INACTIVE')}
                    disabled={actionLoading === workflow.id}
                  >
                    {workflow.isActive ? (
                      <>
                        <Pause className="mr-2 h-4 w-4" /> Deactivate
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" /> Activate
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onEdit(workflow.id)}>
                    <Edit className="mr-2 h-4 w-4" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onDelete(workflow.id)}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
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
