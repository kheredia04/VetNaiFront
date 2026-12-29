import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthState } from '../types/auth.types';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      clinic: null,
      clinics: [],
      setSession: ({ access_token, user, clinic }) =>
        set({ token: access_token, user, clinic }),
      setClinics: (clinics) => set({ clinics }),
      setActiveClinic: (clinic) => set({ clinic }),
      setUser: (user) => set({ user }),
      clearSession: () =>
        set({ token: null, user: null, clinic: null, clinics: [] }),
    }),
    { name: 'vetyx-auth' },
  ),
);

export const selectIsAuthenticated = (state: AuthState): boolean =>
  Boolean(state.token);
