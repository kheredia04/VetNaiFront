import { z } from 'zod';

/**
 * POST /clinics validation, matching the backend ClinicRequest rules:
 * name and description required (max 255), domain required (min 6,
 * unique) and owner_id required (exists:owners,id). The owner select
 * sends a raw string, so it is coerced to a positive integer here.
 */
export const clinicSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name must be at most 255 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(255, 'Description must be at most 255 characters'),
  domain: z
    .string()
    .min(6, 'Domain must be at least 6 characters')
    .max(255, 'Domain must be at most 255 characters'),
  owner_id: z.coerce.number().int().positive('Owner is required'),
});

/** PUT /clinics/{id} only accepts name, description and domain. */
export const clinicUpdateSchema = clinicSchema.omit({ owner_id: true });

/** Transformed values consumed by clinicsApi.create. */
export type ClinicFormValues = z.infer<typeof clinicSchema>;

/** Transformed values consumed by clinicsApi.update. */
export type ClinicUpdateFormValues = z.infer<typeof clinicUpdateSchema>;
