/**
 * Realtime Status Components
 * UI components for displaying real-time status information
 */

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface RealtimeStatusProps {
  children: ReactNode;
  className?: string;
}

export function RealtimeStatus({ children, className }: RealtimeStatusProps) {
  return <div className={cn('space-y-2', className)}>{children}</div>;
}

interface ConnectionStatusProps {
  status: 'connected' | 'disconnected' | 'connecting';
  className?: string;
}

export function ConnectionStatus({ status, className }: ConnectionStatusProps) {
  const statusColors = {
    connected: 'bg-green-500',
    disconnected: 'bg-red-500',
    connecting: 'bg-yellow-500',
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className={cn('w-2 h-2 rounded-full', statusColors[status])} />
      <span className="text-sm capitalize">{status}</span>
    </div>
  );
}

interface WorkflowProgressProps {
  steps: Array<{
    id: string;
    name: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
  }>;
  className?: string;
}

export function WorkflowProgress({ steps, className }: WorkflowProgressProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {steps.map(step => (
        <div key={step.id} className="flex items-center gap-2">
          <div
            className={cn('w-2 h-2 rounded-full', {
              'bg-gray-300': step.status === 'pending',
              'bg-blue-500 animate-pulse': step.status === 'running',
              'bg-green-500': step.status === 'completed',
              'bg-red-500': step.status === 'failed',
            })}
          />
          <span className="text-sm">{step.name}</span>
        </div>
      ))}
    </div>
  );
}

interface SystemHealthProps {
  metrics: Array<{ name: string; value: number; status: 'good' | 'warning' | 'critical' }>;
  className?: string;
}

export function SystemHealth({ metrics, className }: SystemHealthProps) {
  return (
    <div className={cn('grid grid-cols-2 gap-4', className)}>
      {metrics.map(metric => (
        <div key={metric.name} className="text-center">
          <div className="text-2xl font-bold">{metric.value}%</div>
          <div className="text-sm text-muted-foreground">{metric.name}</div>
        </div>
      ))}
    </div>
  );
}

interface LiveCounterProps {
  value: number;
  label: string;
  className?: string;
}

export function LiveCounter({ value, label, className }: LiveCounterProps) {
  return (
    <div className={cn('text-center', className)}>
      <div className="text-3xl font-bold">{value.toLocaleString()}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}
