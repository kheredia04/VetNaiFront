/** Minimal clinic reference used by the access screen. */
export interface AccessClinicRef {
  id: number;
  name: string;
}

/** Role entry of the access matrix. */
export interface AccessRole {
  name: string;
  /** super_admin and owner always keep full menu access. */
  full_access: boolean;
  editable: boolean;
  permissions: string[];
  /** True when the selected clinic overrides the global role permissions. */
  customized?: boolean;
}

/** Access screen overview: permission catalog + role matrix. */
export interface AccessOverview {
  catalog: string[];
  roles: AccessRole[];
  clinics: AccessClinicRef[];
  /** Selected clinic context; null means global role defaults. */
  clinic: AccessClinicRef | null;
  assignable_roles: string[];
  can_manage_roles: boolean;
  can_edit_global_roles: boolean;
  can_manage_users: boolean;
}

/** User row returned by the access users listing. */
export interface AccessUser {
  id: number;
  name: string;
  email: string;
  clinic: { id: number; name: string } | null;
  roles: string[];
  role: string | null;
  direct_permissions: string[];
  menu_permissions: string[];
  editable: boolean;
}

/** Payload to update a user's role and/or direct menu permissions. */
export interface UpdateUserAccessPayload {
  role?: string;
  permissions?: string[];
}
