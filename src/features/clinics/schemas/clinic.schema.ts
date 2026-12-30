import { z } from 'zod';

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex color like #0EA5E9');

/**
 * POST /clinics validation. The clinic is created together with its
 * responsible user (ClinicOwner + owner/admin user) and its brand colors.
 */
export const clinicSchema = z
  .object({
    name: z.string().min(1, 'Name is required').max(255, 'Name must be at most 255 characters'),
    description: z
      .string()
      .min(1, 'Description is required')
      .max(255, 'Description must be at most 255 characters'),
    domain: z
      .string()
      .min(6, 'Domain must be at least 6 characters')
      .max(255, 'Domain must be at most 255 characters'),
    responsible_name: z
      .string()
      .min(1, 'Responsible name is required')
      .max(255, 'Name must be at most 255 characters'),
    responsible_email: z.string().email('Enter a valid email address'),
    responsible_password: z.string().min(8, 'Password must be at least 8 characters'),
    responsible_password_confirmation: z.string(),
    primary_color: hexColor.optional(),
    secondary_color: hexColor.optional(),
  })
  .refine(
    (values) => values.responsible_password === values.responsible_password_confirmation,
    { message: 'Passwords do not match', path: ['responsible_password_confirmation'] },
  );

/** PUT /clinics/{id} accepts name, description, domain and brand colors. */
export const clinicUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name must be at most 255 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(255, 'Description must be at most 255 characters'),
  domain: z
    .string()
    .min(6, 'Domain must be at least 6 characters')
    .max(255, 'Domain must be at most 255 characters'),
  primary_color: hexColor.optional(),
  secondary_color: hexColor.optional(),
});

/** Transformed values consumed by clinicsApi.create. */
export type ClinicFormValues = z.infer<typeof clinicSchema>;

/** Transformed values consumed by clinicsApi.update. */
export type ClinicUpdateFormValues = z.infer<typeof clinicUpdateSchema>;
