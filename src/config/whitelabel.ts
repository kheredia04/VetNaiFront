import { z } from 'zod';

export const tenantBrandSchema = z.object({
  name: z.string(),
  logo: z.string(),
  primaryColor: z.string(),
  secondaryColor: z.string(),
  welcomeText: z.string(),
});

export type TenantBrand = z.infer<typeof tenantBrandSchema>;

/**
 * White-label brands keyed by tenant. A tenant key is either the
 * VITE_TENANT_KEY env in development or the clinic hostname in production.
 */
export const whitelabelConfig = {
  default: {
    name: 'PashuVet',
    logo: '/assets/images/pashuvet-icon.png',
    primaryColor: '#0EA5E9',
    secondaryColor: '#F59E0B',
    welcomeText: 'Tu aliado en el cuidado veterinario',
  },
  petCarePlus: {
    name: 'PetCare Plus',
    logo: '/assets/images/logo-petcareplus.png',
    primaryColor: '#2563EB',
    secondaryColor: '#10B981',
    welcomeText: 'Welcome to PetCare Plus',
  },
} satisfies Record<string, TenantBrand>;