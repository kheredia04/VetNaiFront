import { httpClient } from '@/services/http/client';
import type { ApiEnvelope } from '@/types/api.types';
import type { AuthUser } from '@/types/common.types';
import type { LoginRequest, LoginResponseData } from '../types/auth.types';

const AUTH_BASE_URL = '/auth';

/**
 * POST /auth/login -> { data: LoginResponseData, message, status, code }
 */
export const login = (data: LoginRequest) =>
  httpClient.post<ApiEnvelope<LoginResponseData>>(`${AUTH_BASE_URL}/login`, data);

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