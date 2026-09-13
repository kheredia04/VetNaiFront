import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { LOGIN_PATH } from '@/config/app.config';
import { useAuthStore } from '@/features/auth/store/authStore';

/**
 * Adds the Bearer token from the auth store to every request.
 */
export function attachAuthToken(
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}

/**
 * Unwraps one level of the Axios response: features receive the backend
 * envelope body ({ data, message, status, code }) directly.
 */
export function handleResponse(response: AxiosResponse) {
  return response.data;
}

/**
 * Global error handling: expired/invalid sessions (401) clear the local
 * session and bounce to the login page. Login requests are excluded so a
 * failed sign-in does not trigger a redirect loop.
 */
export function handleResponseError(error: unknown): Promise<never> {
  if (axios.isAxiosError(error)) {
    const requestUrl = error.config?.url ?? '';
    const isLoginRequest = requestUrl.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginRequest) {
      useAuthStore.getState().clearSession();
      window.location.assign(LOGIN_PATH);
    }
  }
  return Promise.reject(error);
}