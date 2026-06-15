/**
 * Notification Dropdown Component
 * Displays user notifications in a dropdown menu
 */

import { useState, useEffect } from 'react';
import { Bell, Check, Loader2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  type Notification,
} from '@/services/notificationService';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';

interface NotificationDropdownProps {
  className?: string;
}

export function NotificationDropdown({ className }: NotificationDropdownProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [markingRead, setMarkingRead] = useState<string | null>(null);

  const { theme } = useTheme();

  const unreadCount = notifications.filter(
    n => n.status === 'PENDING' || n.status === 'SENT'
  ).length;

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await getUserNotifications({ limit: 10, unreadOnly: false });
      if (response.success && response.data && Array.isArray(response.data)) {
        setNotifications(response.data as Notification[]);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      setMarkingRead(notificationId);
      const response = await markNotificationAsRead(notificationId);
      if (response.success) {
        setNotifications(prev =>
          prev.map(n => (n.id === notificationId ? { ...n, status: 'DELIVERED' as const } : n))
        );
        toast.success('Notification marked as read');
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toast.error('Failed to mark notification as read');
    } finally {
      setMarkingRead(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await markAllNotificationsAsRead();
      if (response.success) {
        setNotifications(prev => prev.map(n => ({ ...n, status: 'DELIVERED' as const })));
        toast.success('All notifications marked as read');
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      toast.error('Failed to mark all notifications as read');
    }
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'SMS':
        return '📱';
      case 'EMAIL':
        return '📧';
      case 'PUSH':
        return '🔔';
      case 'IN_APP':
        return '💬';
      default:
        return '📢';
    }
  };

  const getStatusColor = (status: Notification['status']) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-500';
      case 'SENT':
        return 'bg-blue-500';
      case 'DELIVERED':
        return 'bg-green-500';
      case 'FAILED':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className={`relative ${className}`}>
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className={`w-80 rounded-2xl shadow-lg border border-border ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'}`}
      >
        <DropdownMenuLabel className="flex items-center justify-between px-3 py-2">
          <span className="text-lg font-semibold">Notifications</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="text-xs h-6 px-2"
            >
              Mark all read
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {loading ? (
          <div className="px-4 py-6 text-center">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm text-muted-foreground">No notifications</p>
          </div>
        ) : (
          <div className="max-h-60 overflow-y-auto">
            {notifications.map(notification => (
              <div
                key={notification.id}
                className={`px-4 py-3 hover:bg-accent transition rounded-lg flex items-start gap-3 ${
                  notification.status === 'PENDING' || notification.status === 'SENT'
                    ? 'bg-blue-50 dark:bg-blue-900/10'
                    : ''
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{getNotificationIcon(notification.type)}</span>
                  <div
                    className={`w-2 h-2 rounded-full ${getStatusColor(notification.status)}`}
                  ></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {notification.subject || notification.body}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {notification.body}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-gray-500">
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </span>
                    {(notification.status === 'PENDING' || notification.status === 'SENT') && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleMarkAsRead(notification.id)}
                        disabled={markingRead === notification.id}
                        className="h-6 px-2 text-xs"
                      >
                        {markingRead === notification.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Check className="h-3 w-3" />
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {notifications.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <div className="px-3 py-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={loadNotifications}
                className="w-full text-xs"
              >
                View all notifications
              </Button>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
