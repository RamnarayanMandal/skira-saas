/**
 * Empty State Component
 * Enterprise-grade empty state with call-to-action guidance
 */

import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  className?: string;
  variant?: 'default' | 'compact';
  showIcon?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
  variant = 'default',
  showIcon = true,
}: EmptyStateProps) {
  return (
    <Card className={cn('border-2 border-dashed', className)}>
      <CardContent
        className={cn(
          'flex flex-col items-center justify-center text-center',
          variant === 'default' ? 'py-12 px-6' : 'py-8 px-4'
        )}
      >
        {showIcon && icon && (
          <div className="mb-4 p-3 bg-muted rounded-full">
            <div className="text-muted-foreground">{icon}</div>
          </div>
        )}

        <h3
          className={cn(
            'font-semibold text-foreground mb-2',
            variant === 'default' ? 'text-lg' : 'text-base'
          )}
        >
          {title}
        </h3>

        <p
          className={cn(
            'text-muted-foreground mb-6 max-w-sm',
            variant === 'default' ? 'text-sm' : 'text-xs'
          )}
        >
          {description}
        </p>

        <Button
          onClick={onAction}
          size={variant === 'default' ? 'default' : 'sm'}
          className="min-w-32"
        >
          {actionLabel}
        </Button>
      </CardContent>
    </Card>
  );
}

// Pre-built empty states for common scenarios
export function NoApiKeysEmpty({ onCreateKey }: { onCreateKey: () => void }) {
  return (
    <EmptyState
      icon={<div className="w-6 h-6 bg-current rounded opacity-50" />}
      title="No API Keys Found"
      description="You haven't created any API keys yet. Create your first API key to start integrating with our services."
      actionLabel="Create Your First API Key"
      onAction={onCreateKey}
    />
  );
}

export function NoWebhooksEmpty({ onCreateWebhook }: { onCreateWebhook: () => void }) {
  return (
    <EmptyState
      icon={<div className="w-6 h-6 bg-current rounded-full opacity-50" />}
      title="No Webhooks Configured"
      description="Set up your first webhook to receive real-time notifications when events occur in your application."
      actionLabel="Create Your First Webhook"
      onAction={onCreateWebhook}
    />
  );
}

export function NoWorkflowsEmpty({ onCreateWorkflow }: { onCreateWorkflow: () => void }) {
  return (
    <EmptyState
      icon={<div className="w-6 h-6 bg-current rounded opacity-50" />}
      title="No Workflows Created"
      description="Automate your processes by creating your first workflow. Set up triggers and actions to streamline your operations."
      actionLabel="Create Your First Workflow"
      onAction={onCreateWorkflow}
    />
  );
}

export function NoTemplatesEmpty({ onCreateTemplate }: { onCreateTemplate: () => void }) {
  return (
    <EmptyState
      icon={<div className="w-6 h-6 bg-current rounded opacity-50" />}
      title="No SMS Templates Found"
      description="Create reusable SMS templates to send consistent messages to your users. Start with your first template."
      actionLabel="Create Your First Template"
      onAction={onCreateTemplate}
    />
  );
}

export function NoDataEmpty({ title, description }: { title: string; description: string }) {
  return (
    <EmptyState
      icon={<div className="w-6 h-6 bg-current rounded opacity-50" />}
      title={title}
      description={description}
      actionLabel="Refresh"
      onAction={() => window.location.reload()}
      variant="compact"
    />
  );
}
