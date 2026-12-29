import { httpClient } from '@/services/http/client';
import type { ApiEnvelope } from '@/types/api.types';
import type { ScheduleFormValues } from '../schemas/schedule.schema';
import type { Schedule } from '../types/schedule.types';

/**
 * Clinic specialty schedule endpoints (CRUD, non-paginated). The list
 * can be filtered by clinic_specialty_id.
 */
export const schedulesApi = {
  /** GET /schedules(?clinic_specialty_id=) -> { data: Schedule[] }. */
  list: (clinicSpecialtyId?: number) =>
    httpClient.get<ApiEnvelope<Schedule[]>>('/schedules', {
      params: clinicSpecialtyId ? { clinic_specialty_id: clinicSpecialtyId } : undefined,
    }),
  /** GET /schedules/{id} -> { data: Schedule }. */
  find: (id: number) => httpClient.get<ApiEnvelope<Schedule>>(`/schedules/${id}`),
  /** POST /schedules -> { data: Schedule, message } (201). */
  create: (payload: ScheduleFormValues) =>
    httpClient.post<ApiEnvelope<Schedule>>('/schedules', payload),
  /** PUT /schedules/{id} -> { data: Schedule }. */
  update: (id: number, payload: ScheduleFormValues) =>
    httpClient.put<ApiEnvelope<Schedule>>(`/schedules/${id}`, payload),
  /** DELETE /schedules/{id} -> { message }. */
  remove: (id: number) => httpClient.delete<ApiEnvelope<never>>(`/schedules/${id}`),
};
