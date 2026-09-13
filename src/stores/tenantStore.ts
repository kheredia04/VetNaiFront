import { create } from 'zustand';
import type { Clinic } from '@/types/common.types';

interface TenantState {
  currentClinic: Clinic | null;
  setCurrentClinic: (clinic: Clinic | null) => void;
}

/**
 * Holds the clinic resolved from the login response. It drives the
 * white-label brand applied by ThemeProvider (set on successful login).
 */
export const useTenantStore = create<TenantState>()((set) => ({
  currentClinic: null,
  setCurrentClinic: (clinic) => set({ currentClinic: clinic }),
}));