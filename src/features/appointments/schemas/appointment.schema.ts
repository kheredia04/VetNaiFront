import { z } from 'zod';

/** Status values accepted by the backend (appointments.status enum). */
export const APPOINTMENT_STATUSES = ['scheduled', 'waiting', 'completed', 'cancelled'] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

/**
 * POST/PUT /appointments validation, matching the backend
 * AppointmentRequest rules: pet, owner and clinic_specialty are
 * required (exists), date is required and after_or_equal:now, notes
 * is optional. Selects send raw strings, so ids are coerced here.
 */
export const appointmentSchema = z.object({
  pet_id: z.coerce.number().int().positive('Pet is required'),
  pet_owner_id: z.coerce.number().int().positive('Owner is required'),
  clinic_specialty_id: z.coerce.number().int().positive('Specialty is required'),
  date: z
    .string()
    .min(1, 'Date is required')
    .refine((value) => new Date(value).getTime() >= Date.now(), {
      message: 'Date must be now or in the future',
    }),
  notes: z.string().optional(),
});

/** Transformed values consumed by appointmentsApi.create/update. */
export type AppointmentFormValues = z.infer<typeof appointmentSchema>;
