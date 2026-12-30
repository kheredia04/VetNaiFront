import { httpClient } from '@/services/http/client';
import { toTableQueryParams, type TableListParams } from '@/lib/tableParams';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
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
  /** GET /schedules?page=&per_page=&sort_by=&filters -> paginated table payload. */
  listTable: (params: TableListParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<Schedule>>>('/schedules', {
      params: toTableQueryParams(params),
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
