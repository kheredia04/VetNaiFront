import { useAuthStore } from '@/features/auth/store/authStore';

/** Roles that always keep full menu access and cannot be restricted. */
const FULL_ACCESS_ROLES = ['super_admin', 'owner'];

/**
 * Role and menu permission helpers backed by the authenticated user.
 *
 * - super_admin and owner always have full menu access (backend enforced).
 * - Other roles get the effective `menu_permissions` resolved by the backend
 *   (role permissions + direct user permissions).
 */
export function usePermissions() {
  const user = useAuthStore((state) => state.user);
  const roleNames = user?.roles.map((role) => role.name) ?? [];
  const isFullAccess = roleNames.some((role) => FULL_ACCESS_ROLES.includes(role));

  const hasRole = (role: string | string[]): boolean => {
    const roles = Array.isArray(role) ? role : [role];
    return roles.some((candidate) => roleNames.includes(candidate));
  };

  const hasAnyRole = (roles: string[]): boolean => hasRole(roles);

  /** Whether the user can see/access the given menu permission. */
  const can = (permission: string): boolean => {
    if (isFullAccess) {
      return true;
    }
    return (user?.menu_permissions ?? []).includes(permission);
  };

  return { hasRole, hasAnyRole, can, isFullAccess };
}
