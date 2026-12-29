import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Locale = 'en' | 'es';

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

/** Selected UI language. Defaults to English and persists across sessions. */
export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: 'en',
      setLocale: (locale) => set({ locale }),
    }),
    { name: 'vetyx-locale' },
  ),
);
