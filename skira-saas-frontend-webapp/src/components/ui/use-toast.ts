/**
 * Toast Hook for Notifications
 * Simple toast notification system
 */

export const toast = ({
  title,
  description,
  variant = 'default',
}: {
  title: string;
  description?: string;
  variant?: 'default' | 'destructive';
}) => {
  // Simple alert implementation - can be replaced with a proper toast library
  const message = description ? `${title}: ${description}` : title;
  if (variant === 'destructive') {
    alert(`Error: ${message}`);
  } else {
    alert(message);
  }
};
