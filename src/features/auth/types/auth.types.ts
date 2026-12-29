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

/**
 * Shape of the persisted auth store (zustand 'vetnai-auth').
 */
export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  clinic: Clinic | null;
  setSession: (data: LoginResponseData) => void;
  setUser: (user: AuthUser) => void;
  clearSession: () => void;
}