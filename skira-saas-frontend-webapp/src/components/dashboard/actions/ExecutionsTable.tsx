import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Activity, RefreshCw, CheckCircle, XCircle, Clock } from 'lucide-react';
import { type WorkflowExecution } from '@/services/workflowService';

interface ExecutionsTableProps {
  executions: WorkflowExecution[];
  loading: boolean;
}

export function ExecutionsTable({ executions, loading }: ExecutionsTableProps) {
  const getExecutionStatusIcon = (status: WorkflowExecution['status']) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'FAILED':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'RUNNING':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'PENDING':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getExecutionStatusBadge = (status: WorkflowExecution['status']) => {
    const statusConfig = {
      COMPLETED: {
        className:
          'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700',
        text: 'Success',
      },
      FAILED: {
        className:
          'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700',
        text: 'Failed',
      },
      RUNNING: {
        className:
          'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-700',
        text: 'Running',
      },
      PENDING: {
        className:
          'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-700',
        text: 'Pending',
      },
      CANCELLED: {
        className:
          'bg-muted text-foreground border-border dark:text-muted-foreground dark:border-border',
        text: 'Cancelled',
      },
    };

    const config = statusConfig[status] || statusConfig.PENDING;

    return (
      <Badge variant="outline" className={config.className}>
        {config.text}
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Recent Executions
        </CardTitle>
        <CardDescription>Latest workflow execution results and status.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Workflow</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Trigger</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {executions.slice(0, 10).map(execution => (
                <TableRow key={execution.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getExecutionStatusIcon(execution.status)}
                      <div>
                        <div className="font-medium">
                          Workflow {execution.workflowId.slice(0, 8)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {execution.id.slice(0, 8)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getExecutionStatusBadge(execution.status)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(execution.triggeredAt).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-sm">
                    {execution.duration ? `${execution.duration}ms` : '-'}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {execution.triggeredBy}
                  </TableCell>
                </TableRow>
              ))}
              {executions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No executions found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
