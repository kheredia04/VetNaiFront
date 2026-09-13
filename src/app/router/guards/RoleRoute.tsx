import { Navigate, Outlet } from 'react-router-dom';
import { HOME_PATH } from '@/config/app.config';
import { useAuthStore } from '@/features/auth/store/authStore';

interface RoleRouteProps {
  roles: string[];
}

/**
 * Restricts a route subtree to authenticated users that hold at least one
 * of the allowed roles.
 */
export function RoleRoute({ roles }: RoleRouteProps) {
  const user = useAuthStore((state) => state.user);
  const hasRole = user?.roles.some((role) => roles.includes(role.name)) ?? false;

  if (!hasRole) {
    return <Navigate to={HOME_PATH} replace />;
  }

  return <Outlet />;
}