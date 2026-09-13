import { Navigate, Outlet } from 'react-router-dom';
import { LOGIN_PATH } from '@/config/app.config';
import { selectIsAuthenticated, useAuthStore } from '@/features/auth/store/authStore';

/**
 * Redirects unauthenticated users to the login page.
 */
export function ProtectedRoute() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to={LOGIN_PATH} replace />;
  }

  return <Outlet />;
}