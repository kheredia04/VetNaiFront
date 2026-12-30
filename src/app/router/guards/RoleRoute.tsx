import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { HOME_PATH } from '@/config/app.config';
import { usePermissions } from '@/hooks/usePermissions';

interface RoleRouteProps {
  roles: string[];
  /** Optional element to render; when omitted behaves as a layout route. */
  children?: ReactNode;
}

/**
 * Restricts a route (or route subtree) to authenticated users that hold at
 * least one of the allowed roles.
 */
export function RoleRoute({ roles, children }: RoleRouteProps) {
  const { hasAnyRole } = usePermissions();

  if (!hasAnyRole(roles)) {
    return <Navigate to={HOME_PATH} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
