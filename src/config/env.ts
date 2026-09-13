interface EnvConfig {
  apiBaseUrl: string;
  tenantKey: string;
}

export const env: EnvConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  tenantKey: import.meta.env.VITE_TENANT_KEY ?? 'default',
};