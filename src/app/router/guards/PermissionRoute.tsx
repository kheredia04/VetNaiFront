import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { HOME_PATH } from '@/config/app.config';
import { usePermissions } from '@/hooks/usePermissions';

interface PermissionRouteProps {
  /** Menu permission required to render the route (e.g. "menu.pets"). */
  permission: string;
  children: ReactNode;
}

/**
 * Restricts a route to users whose effective menu permissions include the
 * required menu option. super_admin and owner always pass.
 */
export function PermissionRoute({ permission, children }: PermissionRouteProps) {
  const { can } = usePermissions();

  if (!can(permission)) {
    return <Navigate to={HOME_PATH} replace />;
  }

  return <>{children}</>;
}
