import type { AuthUser, Clinic } from '@/types/common.types';

export interface LoginRequest {
  email: string;
  password: string;
  device_name?: string;
  /** "Recordarme" checkbox on the login form. */
  remember?: boolean;
}

/**
 * Payload of the POST /auth/login response envelope.
 */
export interface LoginResponseData {
  access_token: string;
  token_type: string;
  user: AuthUser;
  clinic: Clinic;
}

/** Payload of POST /auth/register-clinic (public clinic signup). */
export interface RegisterClinicRequest {
  clinic_name: string;
  responsible_name: string;
  responsible_email: string;
  password: string;
  password_confirmation: string;
  primary_color?: string;
  secondary_color?: string;
  domain?: string;
}

/**
 * Shape of the persisted auth store (zustand 'vetyx-auth').
 */
export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  clinic: Clinic | null;
  /** Clinics the authenticated user may access (for the clinic selector). */
  clinics: Clinic[];
  setSession: (data: LoginResponseData) => void;
  setClinics: (clinics: Clinic[]) => void;
  setActiveClinic: (clinic: Clinic) => void;
  setUser: (user: AuthUser) => void;
  clearSession: () => void;
}
