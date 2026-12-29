import { z } from 'zod';

/** 24-hour HH:mm time (matches the backend date_format:H:i rule). */
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Weekday labels for the backend convention (0 = Sunday .. 6 = Saturday). */
export const WEEKDAY_LABELS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/**
 * POST /schedules and PUT /schedules/{id} validation, matching the
 * backend ScheduleRequest rules: clinic_specialty_id (required,
 * belongs to the clinic), weekday 0..6, start_time/end_time HH:mm with
 * end_time after start_time, enabled optional boolean. Selects send
 * raw strings, so weekday and enabled are transformed here.
 */
export const scheduleSchema = z
  .object({
    clinic_specialty_id: z.coerce.number().int().positive('Specialty is required'),
    weekday: z
      .string()
      .min(1, 'Weekday is required')
      .regex(/^[0-6]$/, 'Weekday must be between 0 and 6')
      .transform(Number),
    start_time: z.string().regex(timePattern, 'Use HH:mm format'),
    end_time: z.string().regex(timePattern, 'Use HH:mm format'),
    enabled: z.enum(['true', 'false']).transform((value) => value === 'true'),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: 'End time must be after start time',
    path: ['end_time'],
  });

/** Transformed values consumed by schedulesApi.create/update. */
export type ScheduleFormValues = z.infer<typeof scheduleSchema>;
