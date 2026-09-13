import { z } from 'zod';

/**
 * Optional text field: an empty input ('') becomes undefined so the
 * backend never receives empty strings for nullable columns.
 */
function optionalText(maxLength: number) {
  return z
    .union([z.literal(''), z.string().max(maxLength, `Must be at most ${maxLength} characters`)])
    .transform((value) => (value === '' ? undefined : value))
    .optional();
}

/**
 * Optional numeric field: an empty input becomes undefined; anything
 * else is coerced and must be a positive number.
 */
const optionalPositiveNumber = z
  .union([z.literal(''), z.coerce.number().positive('Weight must be positive')])
  .transform((value) => (value === '' ? undefined : value))
  .optional();

/**
 * Optional owner relation: an empty input becomes undefined; a valid id
 * is coerced to a positive integer.
 */
const optionalOwnerId = z
  .union([z.literal(''), z.coerce.number().int().positive()])
  .transform((value) => (value === '' ? undefined : value))
  .optional();

/**
 * Optional boolean from a Select of 'Yes'/'No': an empty input becomes
 * undefined, 'yes' -> true and 'no' -> false.
 */
const optionalSterilized = z
  .union([z.literal(''), z.enum(['yes', 'no'])])
  .transform((value) => (value === '' ? undefined : value === 'yes'))
  .optional();

/**
 * POST/PUT /pet validation, matching the backend PetRequest rules. The
 * form fields arrive as strings (Select values, date/number inputs) and
 * are coerced to their real types here.
 */
export const petSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name must be at most 255 characters'),
  breed: optionalText(255),
  sex: z.enum(['male', 'female', 'unknown']),
  birth_date: optionalText(255),
  color: optionalText(100),
  weight: optionalPositiveNumber,
  health_status: optionalText(255),
  sterilized: optionalSterilized,
  microchip_code: optionalText(100),
  species_id: z.coerce.number().int().positive('Species is required'),
  pet_owner_id: optionalOwnerId,
});

/** Transformed values consumed by petsApi.create/update. */
export type PetFormValues = z.infer<typeof petSchema>;