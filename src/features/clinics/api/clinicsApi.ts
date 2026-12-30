import { httpClient } from '@/services/http/client';
import { toTableQueryParams, type TableListParams } from '@/lib/tableParams';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type { ClinicFormValues, ClinicUpdateFormValues } from '../schemas/clinic.schema';
import type { Clinic } from '../types/clinic.types';

/**
 * Clinic endpoints (platform management). Every method resolves with the
 * backend envelope; callers pick the `data` payload.
 */
export const clinicsApi = {
  /** GET /clinics -> { data: Clinic[] } (showAll, no pagination). */
  list: () => httpClient.get<ApiEnvelope<Clinic[]>>('/clinics'),
  /** GET /clinics?page=&per_page=&search=&sort_by=&filters -> paginated table payload. */
  listTable: (params: TableListParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<Clinic>>>('/clinics', {
      params: toTableQueryParams(params),
    }),
  /** GET /clinics/{id} -> { data: Clinic }. */
  find: (id: number) => httpClient.get<ApiEnvelope<Clinic>>(`/clinics/${id}`),
  /** POST /clinics -> { data: Clinic, message } (201). */
  create: (payload: ClinicFormValues) =>
    httpClient.post<ApiEnvelope<Clinic>>('/clinics', payload),
  /** PUT /clinics/{id} -> { data: Clinic }. */
  update: (id: number, payload: ClinicUpdateFormValues) =>
    httpClient.put<ApiEnvelope<Clinic>>(`/clinics/${id}`, payload),
  /** DELETE /clinics/{id} -> { message }. */
  remove: (id: number) => httpClient.delete<ApiEnvelope<never>>(`/clinics/${id}`),
};
