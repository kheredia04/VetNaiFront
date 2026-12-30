import { httpClient } from '@/services/http/client';
import { toTableQueryParams, type TableListParams } from '@/lib/tableParams';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type { SlotFormValues } from '../schemas/slot.schema';
import type { Slot, SlotsFilters } from '../types/slot.types';

/**
 * Clinic specialty slot endpoints (CRUD, non-paginated). The list can
 * be filtered by clinic_specialty_id and date.
 */
export const slotsApi = {
  /** GET /slots(?clinic_specialty_id=&date=) -> { data: Slot[] }. */
  list: ({ clinicSpecialtyId, date }: SlotsFilters = {}) =>
    httpClient.get<ApiEnvelope<Slot[]>>('/slots', {
      params: {
        ...(clinicSpecialtyId ? { clinic_specialty_id: clinicSpecialtyId } : {}),
        ...(date ? { date } : {}),
      },
    }),
  /** GET /slots?page=&per_page=&sort_by=&filters -> paginated table payload. */
  listTable: (params: TableListParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<Slot>>>('/slots', {
      params: toTableQueryParams(params),
    }),
  /** GET /slots/{id} -> { data: Slot }. */
  find: (id: number) => httpClient.get<ApiEnvelope<Slot>>(`/slots/${id}`),
  /** POST /slots -> { data: Slot, message } (201). */
  create: (payload: SlotFormValues) => httpClient.post<ApiEnvelope<Slot>>('/slots', payload),
  /** PUT /slots/{id} -> { data: Slot }. */
  update: (id: number, payload: SlotFormValues) =>
    httpClient.put<ApiEnvelope<Slot>>(`/slots/${id}`, payload),
  /** DELETE /slots/{id} -> { message }. */
  remove: (id: number) => httpClient.delete<ApiEnvelope<never>>(`/slots/${id}`),
};
