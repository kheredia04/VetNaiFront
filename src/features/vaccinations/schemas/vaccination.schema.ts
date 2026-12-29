import { z } from 'zod';

/** A non-empty string that parses as a valid date. */
function isValidDateString(value: string): boolean {
  return !Number.isNaN(new Date(value).getTime());
}

/**
 * Optional date field: an empty input ('') becomes undefined so the
 * backend receives null (nullable next_due_date) instead of an empty
 * string.
 */
const optionalDate = z
  .union([z.literal(''), z.string().refine(isValidDateString, 'Must be a valid date')])
  .transform((value) => (value === '' ? undefined : value))
  .optional();

/**
 * POST /vaccination/{petId}/pet and PUT /vaccination/{id} validation,
 * matching the backend VaccinationRequest rules: clinic_id,
 * vaccine_name and date_administered are required, next_due_date is
 * nullable. PUT reuses the same request, so the full payload is
 * required on update too.
 */
export const vaccinationSchema = z.object({
  clinic_id: z.coerce.number().int().positive('Clinic is required'),
  vaccine_name: z
    .string()
    .min(1, 'Vaccine name is required')
    .max(255, 'Vaccine name must be at most 255 characters'),
  date_administered: z
    .string()
    .min(1, 'Date administered is required')
    .refine(isValidDateString, 'Date administered must be a valid date'),
  next_due_date: optionalDate,
});

/** Editable form fields (clinic_id is injected from the auth store). */
export const vaccinationFormSchema = vaccinationSchema.omit({ clinic_id: true });

/** Full payload consumed by vaccinationsApi.create/update. */
export type VaccinationFormValues = z.infer<typeof vaccinationSchema>;

/** Editable values emitted by VaccinationForm. */
export type VaccinationFormInputValues = z.infer<typeof vaccinationFormSchema>;
