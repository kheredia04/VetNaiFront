import { z } from 'zod';

/**
 * POST /medical-record/{petId}/pets validation, matching the backend
 * MedicalRecordRequest rules: clinic_id required (exists:clinics,id),
 * notes nullable, diagnosis nullable max 255, treatment nullable.
 * The clinic id comes from the auth store, not from user input.
 */
export const medicalRecordSchema = z.object({
  clinic_id: z.coerce.number().int().positive('Clinic is required'),
  notes: z.string().optional(),
  diagnosis: z.string().max(255, 'Diagnosis must be at most 255 characters').optional(),
  treatment: z.string().optional(),
});

/**
 * PUT /medical-record/{id} only accepts notes, diagnosis and
 * treatment (sometimes|string rules in the controller).
 */
export const medicalRecordUpdateSchema = medicalRecordSchema
  .omit({ clinic_id: true })
  .partial();

/** Transformed values consumed by medicalRecordsApi.create. */
export type MedicalRecordFormValues = z.infer<typeof medicalRecordSchema>;

/** Transformed values consumed by medicalRecordsApi.update. */
export type MedicalRecordUpdateFormValues = z.infer<typeof medicalRecordUpdateSchema>;
