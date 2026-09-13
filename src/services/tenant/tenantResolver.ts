import { env } from '@/config/env';

/**
 * Resolves the white-label tenant key:
 * - development: the configured VITE_TENANT_KEY (defaults to 'default')
 * - production: the clinic hostname (multitenancy by domain)
 */
export function resolveTenantKey(): string {
  if (import.meta.env.DEV) {
    return env.tenantKey;
  }
  return window.location.hostname;
}