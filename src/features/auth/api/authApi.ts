import { httpClient } from '@/services/http/client';
import type { ApiEnvelope } from '@/types/api.types';
import type { AuthUser, Clinic } from '@/types/common.types';
import type {
  LoginRequest,
  LoginResponseData,
  RegisterClinicRequest,
} from '../types/auth.types';

const AUTH_BASE_URL = '/auth';

/**
 * POST /auth/login -> { data: LoginResponseData, message, status, code }
 */
export const login = (data: LoginRequest) =>
  httpClient.post<ApiEnvelope<LoginResponseData>>(`${AUTH_BASE_URL}/login`, data);

/**
 * POST /auth/register-clinic -> creates the clinic, its business owner and the
 * responsible user (owner + admin roles), returning a ready session.
 */
export const registerClinic = (data: RegisterClinicRequest) =>
  httpClient.post<ApiEnvelope<LoginResponseData>>('/auth/register-clinic', data);

/**
 * POST /auth/logout -> { message, status, code } (201). Revokes the
 * current token.
 */
export const logout = () =>
  httpClient.post<ApiEnvelope<never>>(`${AUTH_BASE_URL}/logout`);

/**
 * GET /auth/profile -> { data: AuthUser (roles + clinic loaded) }
 */
export const profile = () =>
  httpClient.get<ApiEnvelope<AuthUser>>(`${AUTH_BASE_URL}/profile`);

/**
 * GET /auth/clinics -> { data: Clinic[] } with the clinics the
 * authenticated user may access (all for super_admin, owned clinics for
 * owner users, own clinic for clinic staff).
 */
export const clinics = () =>
  httpClient.get<ApiEnvelope<Clinic[]>>(`${AUTH_BASE_URL}/clinics`);