/**
 * Webhook Header Component
 * Header section for the webhooks page
 */

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface WebhookHeaderProps {
  onCreateWebhook: () => void;
}

export function WebhookHeader({ onCreateWebhook }: WebhookHeaderProps) {
  return (
    <Card className="bg-background/80 dark:bg-card/80 backdrop-blur-md border border-border/50 dark:border-border/50 shadow-xl">
      <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/20 border-b border-border/50 dark:border-border/50">
        <div>
          <CardTitle className="flex items-center gap-2 text-foreground dark:text-foreground">
            <span className="text-2xl">🔗</span>
            Webhook Management
          </CardTitle>
          <CardDescription className="text-muted-foreground dark:text-muted-foreground">
            Configure webhooks to receive real-time notifications from your API events.
          </CardDescription>
        </div>
        <Button
          onClick={onCreateWebhook}
          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Webhook
        </Button>
      </CardHeader>
    </Card>
  );
}
