import { createContext, useContext, useEffect, type ReactNode } from 'react';
import type { TenantBrand } from '@/config/whitelabel';
import { ensureAccessiblePrimary } from '@/lib/color';
import { resolveDark } from '@/lib/theme';
import { getCurrentBrand } from '@/services/tenant/tenantConfig';
import { useTenantStore } from '@/stores/tenantStore';
import { useUiStore } from '@/stores/uiStore';

const BrandContext = createContext<TenantBrand | null>(null);

/**
 * Applies the white-label brand (CSS variables + brand context).
 *
 * The base brand comes from whitelabelConfig for the resolved tenant key.
 * The clinic-specific brand (clinic name + welcome text) only becomes
 * available after a successful login, when tenantStore.currentClinic is set,
 * so the CSS variables are overridden at that point.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const currentClinic = useTenantStore((state) => state.currentClinic);
  const theme = useUiStore((state) => state.theme);
  const brand = getCurrentBrand(currentClinic);

  // Apply brand CSS variables (declared in src/styles/variables.css).
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', brand.primaryColor);
    root.style.setProperty('--secondary-color', brand.secondaryColor);
    // Interactive primary must keep white text at AA for every tenant:
    // darken the brand color only when it is too light.
    root.style.setProperty(
      '--primary-color-strong',
      ensureAccessiblePrimary(brand.primaryColor),
    );
  }, [brand.primaryColor, brand.secondaryColor]);

  // Keep the dark-mode class in sync with the persisted theme preference
  // (light, dark or system following the OS media query).
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      document.documentElement.classList.toggle('dark', resolveDark(theme, media.matches));
    };
    apply();
    if (theme === 'system') {
      media.addEventListener('change', apply);
      return () => media.removeEventListener('change', apply);
    }
  }, [theme]);

  return <BrandContext.Provider value={brand}>{children}</BrandContext.Provider>;
}

export function useBrand(): TenantBrand {
  const brand = useContext(BrandContext);
  if (!brand) {
    throw new Error('useBrand must be used within a ThemeProvider');
  }
  return brand;
}