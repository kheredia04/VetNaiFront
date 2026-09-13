import { useAuthStore } from '@/features/auth/store/authStore';

/**
 * Role-based permission helpers backed by the authenticated user's roles.
 */
export function usePermissions() {
  const user = useAuthStore((state) => state.user);
  const roleNames = user?.roles.map((role) => role.name) ?? [];

  const hasRole = (role: string | string[]): boolean => {
    const roles = Array.isArray(role) ? role : [role];
    return roles.some((candidate) => roleNames.includes(candidate));
  };

  const hasAnyRole = (roles: string[]): boolean => hasRole(roles);

  return { hasRole, hasAnyRole };
}