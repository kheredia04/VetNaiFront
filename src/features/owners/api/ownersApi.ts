import { httpClient } from '@/services/http/client';
import { toTableQueryParams, type TableListParams } from '@/lib/tableParams';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type { OwnerFormValues } from '../schemas/owner.schema';
import type { Owner } from '../types/owner.types';

/**
 * Clinic owner (business owner) endpoints. Every method resolves with
 * the backend envelope; callers pick the `data` payload.
 */
export const ownersApi = {
  /** GET /owner -> { data: Owner[] } (showAll, no pagination). */
  list: () => httpClient.get<ApiEnvelope<Owner[]>>('/owner'),
  /** GET /owner?page=&per_page=&search=&sort_by=&filters -> paginated table payload. */
  listTable: (params: TableListParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<Owner>>>('/owner', {
      params: toTableQueryParams(params),
    }),
  /** GET /owner/{id} -> { data: Owner }. */
  find: (id: number) => httpClient.get<ApiEnvelope<Owner>>(`/owner/${id}`),
  /** POST /owner -> { data: Owner, message } (201). */
  create: (payload: OwnerFormValues) => httpClient.post<ApiEnvelope<Owner>>('/owner', payload),
  /** PUT /owner/{id} -> { data: Owner }. */
  update: (id: number, payload: OwnerFormValues) =>
    httpClient.put<ApiEnvelope<Owner>>(`/owner/${id}`, payload),
  /** DELETE /owner/{id} -> { message }. */
  remove: (id: number) => httpClient.delete<ApiEnvelope<never>>(`/owner/${id}`),
};
