import { z } from 'zod';

/**
 * POST/PUT /owner validation, matching the backend OwnerRequest rules:
 * name required (max 255), email required and unique, phone optional
 * (max 20).
 */
export const ownerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name must be at most 255 characters'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  phone: z.string().max(20, 'Phone must be at most 20 characters').optional(),
});

/** Transformed values consumed by ownersApi.create/update. */
export type OwnerFormValues = z.infer<typeof ownerSchema>;
