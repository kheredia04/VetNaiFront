import { z } from 'zod';

/** Strict YYYY-MM-DD date (matches the backend date_format:Y-m-d rule). */
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value: string): boolean {
  return !Number.isNaN(new Date(value).getTime());
}

/**
 * POST /slots and PUT /slots/{id} validation, matching the backend
 * SlotRequest rules: clinic_specialty_id (required, belongs to the
 * clinic), date (required, YYYY-MM-DD), max_appointments (required,
 * integer >= 1). booked_count is never accepted: the backend owns it.
 */
export const slotSchema = z.object({
  clinic_specialty_id: z.coerce.number().int().positive('Specialty is required'),
  date: z
    .string()
    .min(1, 'Date is required')
    .regex(datePattern, 'Use YYYY-MM-DD format')
    .refine(isValidDate, 'Date must be a valid date'),
  max_appointments: z
    .string()
    .trim()
    .min(1, 'Max appointments is required')
    .refine(
      (value) => /^\d+$/.test(value) && Number(value) >= 1,
      'Must be a whole number of at least 1',
    )
    .transform(Number),
});

/** Transformed values consumed by slotsApi.create/update. */
export type SlotFormValues = z.infer<typeof slotSchema>;
