import { Navigate, Outlet } from 'react-router-dom';
import { HOME_PATH } from '@/config/app.config';
import { selectIsAuthenticated, useAuthStore } from '@/features/auth/store/authStore';

/**
 * Redirects authenticated users away from guest-only pages (e.g. /login).
 */
export function GuestRoute() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  if (isAuthenticated) {
    return <Navigate to={HOME_PATH} replace />;
  }

  return <Outlet />;
}