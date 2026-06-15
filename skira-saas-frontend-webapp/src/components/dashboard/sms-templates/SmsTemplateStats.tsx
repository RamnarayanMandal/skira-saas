import { MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SMSTemplate } from '@/services/smsTemplateService';

interface SmsTemplateStatsProps {
  templates: SMSTemplate[];
}

export function SmsTemplateStats({ templates }: SmsTemplateStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="bg-background/80 dark:bg-card/80 backdrop-blur-md border border-border/50 dark:border-border/50 shadow-xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-foreground dark:text-foreground">
            Total Templates
          </CardTitle>
          <MessageSquare className="h-4 w-4 text-muted-foreground dark:text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground dark:text-foreground">
            {templates.length}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-background/80 dark:bg-card/80 backdrop-blur-md border border-border/50 dark:border-border/50 shadow-xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-foreground dark:text-foreground">
            Active Templates
          </CardTitle>
          <MessageSquare className="h-4 w-4 text-muted-foreground dark:text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground dark:text-foreground">
            {templates.filter(t => t.status === 'active').length}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-background/80 dark:bg-card/80 backdrop-blur-md border border-border/50 dark:border-border/50 shadow-xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-foreground dark:text-foreground">
            Categories
          </CardTitle>
          <MessageSquare className="h-4 w-4 text-muted-foreground dark:text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground dark:text-foreground">
            {new Set(templates.map(t => t.category)).size}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
