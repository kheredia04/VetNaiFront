export type Id = number | string;

export interface Role {
  id: number;
  name: string;
  guard_name: string;
}

export interface Clinic {
  id: Id;
  name: string;
  description: string | null;
  domain: string;
  status: string;
  url: string | null;
  use_specialty_slots: boolean;
  primary_color?: string | null;
  secondary_color?: string | null;
}

export interface AuthUser {
  id: Id;
  name: string;
  email: string;
  clinic_id: Id | null;
  roles: Role[];
  clinic?: Clinic;
  /** Effective menu permissions resolved by the backend. */
  menu_permissions?: string[];
}