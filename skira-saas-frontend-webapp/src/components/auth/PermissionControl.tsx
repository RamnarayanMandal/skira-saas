import React from 'react';
import { PermissionUtils } from '@/lib/permissions';

interface ProtectedComponentProps {
  children: React.ReactNode;
  requiredPermissions?: string[];
  requiredRole?: string;
  requireAll?: boolean;
  fallback?: React.ReactNode;
  onUnauthorized?: () => void;
}

// Higher-order component for permission-based rendering
export const ProtectedComponent: React.FC<ProtectedComponentProps> = ({
  children,
  requiredPermissions = [],
  requiredRole,
  requireAll = false,
  fallback = null,
  onUnauthorized,
}) => {
  const hasAccess = PermissionUtils.checkComponentAccess(
    requiredPermissions,
    requiredRole,
    requireAll
  );

  if (!hasAccess) {
    onUnauthorized?.();
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

// Route protection component
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: string[];
  requiredRole?: string;
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredPermissions = [],
  requiredRole,
  redirectTo = '/unauthorized',
}) => {
  const navigate = (path: string) => {
    window.location.href = path;
  };

  const hasAccess = PermissionUtils.checkComponentAccess(requiredPermissions, requiredRole);

  if (!hasAccess) {
    navigate(redirectTo);
    return null;
  }

  return <>{children}</>;
};

// Button with permission checking
interface PermissionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  requiredPermissions?: string[];
  requiredRole?: string;
  onUnauthorized?: () => void;
}

export const PermissionButton: React.FC<PermissionButtonProps> = ({
  requiredPermissions = [],
  requiredRole,
  onUnauthorized,
  children,
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const hasAccess = PermissionUtils.hasAccessToButton(requiredPermissions, requiredRole);

    if (!hasAccess) {
      e.preventDefault();
      onUnauthorized?.();
      return;
    }

    props.onClick?.(e);
  };

  const hasAccess = PermissionUtils.hasAccessToButton(requiredPermissions, requiredRole);

  if (!hasAccess) {
    return null; // Or return disabled button based on requirements
  }

  return (
    <button {...props} onClick={handleClick}>
      {children}
    </button>
  );
};

// Link with permission checking
interface PermissionLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  requiredPermissions?: string[];
  requiredRole?: string;
  onUnauthorized?: () => void;
  to?: string;
}

export const PermissionLink: React.FC<PermissionLinkProps> = ({
  requiredPermissions = [],
  requiredRole,
  onUnauthorized,
  children,
  to,
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const hasAccess = PermissionUtils.hasAccessToLink(requiredPermissions, requiredRole);

    if (!hasAccess) {
      e.preventDefault();
      onUnauthorized?.();
      return;
    }

    props.onClick?.(e);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLAnchorElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const hasAccess = PermissionUtils.hasAccessToLink(requiredPermissions, requiredRole);

      if (!hasAccess) {
        e.preventDefault();
        onUnauthorized?.();
        return;
      }
    }

    props.onKeyDown?.(e);
  };

  const hasAccess = PermissionUtils.hasAccessToLink(requiredPermissions, requiredRole);

  if (!hasAccess) {
    return null;
  }

  return (
    <a
      {...props}
      href={to || props.href}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {children}
    </a>
  );
};
