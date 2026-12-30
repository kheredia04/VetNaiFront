import { whitelabelConfig, type TenantBrand } from '@/config/whitelabel';
import type { Clinic } from '@/types/common.types';
import { resolveTenantKey } from './tenantResolver';

/**
 * Brand for the current tenant, optionally overridden by the clinic
 * returned at login (name + welcome text). Falls back to the 'default'
 * brand when the tenant key is unknown.
 */
export function getCurrentBrand(clinic?: Clinic | null): TenantBrand {
  const base =
    whitelabelConfig[resolveTenantKey() as keyof typeof whitelabelConfig] ??
    whitelabelConfig.default;

  if (!clinic) {
    return base;
  }

  return {
    ...base,
    name: clinic.name,
    welcomeText: `Welcome to ${clinic.name}`,
    ...(clinic.primary_color ? { primaryColor: clinic.primary_color } : {}),
    ...(clinic.secondary_color ? { secondaryColor: clinic.secondary_color } : {}),
  };
}