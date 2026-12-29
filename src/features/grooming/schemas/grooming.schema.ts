import { z } from 'zod';

function isValidDateString(value: string): boolean {
  return !Number.isNaN(new Date(value).getTime());
}

/**
 * POST /grooming-service/pets/{petId} and
 * PUT /grooming-service/{serviceId}/pets/{petId} validation, matching
 * the backend GroomingServiceRequest rules: type (required, max 255),
 * date (required, valid date), price (required, numeric, min 0). PUT
 * reuses the same request, so all fields are required on update too.
 */
export const groomingSchema = z.object({
  type: z
    .string()
    .trim()
    .min(1, 'Type is required')
    .max(255, 'Type must be at most 255 characters'),
  date: z
    .string()
    .min(1, 'Date is required')
    .refine(isValidDateString, 'Date must be a valid date'),
  price: z
    .string()
    .trim()
    .min(1, 'Price is required')
    .refine(
      (value) => !Number.isNaN(Number(value)) && Number(value) >= 0,
      'Price must be 0 or greater',
    )
    .transform((value) => Number(value)),
});

/** Transformed values consumed by groomingApi.create/update. */
export type GroomingFormValues = z.infer<typeof groomingSchema>;
