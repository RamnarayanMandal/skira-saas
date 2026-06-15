import { Bell } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import type { Notification } from '@/services/notificationService';

interface NotificationsProps {
  notifications: Notification[];
}

export function Notifications({ notifications = [] }: NotificationsProps) {
  const unreadCount = notifications.filter(
    n => n.status !== 'DELIVERED' && n.status !== 'SENT'
  ).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80 rounded-2xl shadow-lg border border-border bg-background"
      >
        <DropdownMenuLabel className="text-lg font-semibold px-3 py-2">
          Notifications
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {notifications.length === 0 ? (
          <div className="px-4 py-6 text-center text-muted-foreground">
            <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No new notifications</p>
          </div>
        ) : (
          <div className="max-h-60 overflow-y-auto">
            {notifications.map(n => (
              <div
                key={n.id}
                className="px-4 py-3 hover:bg-accent transition rounded-lg flex items-start gap-3"
              >
                <div className="w-2 h-2 mt-2 rounded-full bg-blue-500"></div>
                <div>
                  <p className="text-sm font-medium text-foreground">{n.subject || 'New update'}</p>
                  <p className="text-xs text-muted-foreground">{n.body}</p>
                  <span className="text-[10px] text-gray-500">
                    {n.deliveredAt || n.createdAt || 'Just now'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
