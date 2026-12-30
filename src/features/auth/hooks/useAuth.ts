import { useMutation } from '@tanstack/react-query';
import { LOGIN_PATH } from '@/config/app.config';
import { useTenantStore } from '@/stores/tenantStore';
import type { ApiEnvelope } from '@/types/api.types';
import { clinics, login, logout, registerClinic } from '../api/authApi';
import { selectIsAuthenticated, useAuthStore } from '../store/authStore';
import type {
  LoginRequest,
  LoginResponseData,
  RegisterClinicRequest,
} from '../types/auth.types';

/**
 * Auth session read model backed by the persisted auth store.
 */
export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const clinic = useAuthStore((state) => state.clinic);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  return { user, clinic, isAuthenticated };
}

/**
 * Login mutation: on success it persists the session (authStore) and the
 * clinic used by the white-label brand (tenantStore), then returns the
 * login response envelope.
 */
export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);
  const setClinics = useAuthStore((state) => state.setClinics);
  const setCurrentClinic = useTenantStore((state) => state.setCurrentClinic);

  return useMutation<ApiEnvelope<LoginResponseData>, unknown, LoginRequest>({
    mutationFn: login,
    onSuccess: async (loginResponse) => {
      if (!loginResponse.data) {
        return;
      }
      setSession(loginResponse.data);
      setCurrentClinic(loginResponse.data.clinic);
      try {
        const clinicsResponse = await clinics();
        setClinics(clinicsResponse.data ?? []);
      } catch {
        // The header query in DashboardLayout retries the accessible clinics list.
      }
    },
  });
}

/**
 * Public clinic signup: creates the clinic + responsible user and starts the
 * session immediately (same persistence as login).
 */
export function useRegisterClinic() {
  const setSession = useAuthStore((state) => state.setSession);
  const setClinics = useAuthStore((state) => state.setClinics);
  const setCurrentClinic = useTenantStore((state) => state.setCurrentClinic);

  return useMutation<ApiEnvelope<LoginResponseData>, unknown, RegisterClinicRequest>({
    mutationFn: registerClinic,
    onSuccess: async (registerResponse) => {
      if (!registerResponse.data) {
        return;
      }
      setSession(registerResponse.data);
      setCurrentClinic(registerResponse.data.clinic);
      try {
        const clinicsResponse = await clinics();
        setClinics(clinicsResponse.data ?? []);
      } catch {
        // The header query in DashboardLayout retries the accessible clinics list.
      }
    },
  });
}

/**
 * Logout mutation: always clears the local session, even when the backend
 * call fails, and always navigates to the login page.
 */
export function useLogout() {
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation<void, unknown, void>({
    mutationFn: async () => {
      try {
        await logout();
      } finally {
        clearSession();
      }
    },
    onSettled: () => {
      window.location.assign(LOGIN_PATH);
    },
  });
}