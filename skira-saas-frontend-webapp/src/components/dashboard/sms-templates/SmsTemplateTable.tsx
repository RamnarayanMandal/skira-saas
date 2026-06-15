import { Edit, Trash2, MoreHorizontal, MessageSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SMSTemplate, getCategoryIcon } from '@/services/smsTemplateService';

interface SmsTemplateTableProps {
  templates: SMSTemplate[];
  onCreateTemplate: () => void;
  onEditTemplate: (template: SMSTemplate) => void;
  onDeleteTemplate: (template: SMSTemplate) => void;
}

export function SmsTemplateTable({
  templates,
  onCreateTemplate,
  onEditTemplate,
  onDeleteTemplate,
}: SmsTemplateTableProps) {
  const getStatusColor = (status?: SMSTemplate['status']): string => {
    const colors: Record<NonNullable<SMSTemplate['status']>, string> = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-muted text-foreground',
      draft: 'bg-yellow-100 text-yellow-800',
    };

    return status ? colors[status] || 'bg-muted text-foreground' : 'bg-muted text-foreground';
  };

  return (
    <Card className="bg-background/80 dark:bg-card/80 backdrop-blur-md border border-border/50 dark:border-border/50 shadow-xl">
      <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-slate-700/50 dark:to-slate-600/50 border-b border-border/50 dark:border-border/50">
        <div>
          <CardTitle className="flex items-center gap-2 text-foreground dark:text-foreground">
            <MessageSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            SMS Templates
          </CardTitle>
          <p className="text-muted-foreground dark:text-muted-foreground">
            Manage your SMS templates for various use cases
          </p>
        </div>
        <Button
          onClick={onCreateTemplate}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Template
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold text-foreground dark:text-foreground">
                Name
              </TableHead>
              <TableHead className="font-semibold text-foreground dark:text-foreground">
                Category
              </TableHead>
              <TableHead className="font-semibold text-foreground dark:text-foreground">
                Status
              </TableHead>
              <TableHead className="font-semibold text-foreground dark:text-foreground">
                Usage
              </TableHead>
              <TableHead className="font-semibold text-foreground dark:text-foreground">
                Last Used
              </TableHead>
              <TableHead className="text-right font-semibold text-foreground dark:text-foreground">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {templates.map(template => (
              <TableRow
                key={template.id}
                className="hover:bg-muted/50 dark:hover:bg-accent/50 transition-colors"
              >
                <TableCell>
                  <div>
                    <div className="font-semibold text-foreground dark:text-foreground">
                      {template.name}
                    </div>
                    <div className="text-sm text-muted-foreground dark:text-muted-foreground max-w-xs truncate">
                      {template.content}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getCategoryIcon(template.category)}</span>
                    <span className="text-sm text-foreground dark:text-muted-foreground capitalize">
                      {template.category}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={getStatusColor(template.status)}>{template.status}</Badge>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <div className="font-medium text-foreground dark:text-foreground">
                      {template.usage?.totalSent || 0} sent
                    </div>
                    <div className="text-muted-foreground dark:text-muted-foreground">
                      {((template.usage?.deliveryRate || 0) * 100).toFixed(1)}% delivery
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground dark:text-muted-foreground">
                  {template.usage?.lastUsed
                    ? new Date(template.usage.lastUsed).toLocaleDateString()
                    : 'Never'}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-muted dark:hover:bg-muted"
                      >
                        <MoreHorizontal className="h-4 w-4 text-muted-foreground dark:text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-background/90 dark:bg-card/90 backdrop-blur-md border border-border/50 dark:border-border/50 shadow-xl">
                      <DropdownMenuItem
                        onClick={() => onEditTemplate(template)}
                        className="hover:bg-blue-50 dark:hover:bg-blue-900/20"
                      >
                        <Edit className="mr-2 h-4 w-4 text-blue-600" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDeleteTemplate(template)}
                        className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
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
        {templates.length === 0 && (
          <div className="mt-8 text-center py-12">
            <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-foreground dark:text-foreground">
              No templates
            </h3>
            <p className="mt-2 text-muted-foreground dark:text-muted-foreground">
              Get started by creating your first SMS template.
            </p>
            <Button
              onClick={onCreateTemplate}
              className="mt-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Template
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
