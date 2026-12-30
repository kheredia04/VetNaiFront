import { httpClient } from '@/services/http/client';
import { toTableQueryParams } from '@/lib/tableParams';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type { VaccinationFormValues } from '../schemas/vaccination.schema';
import type { Vaccination, VaccinationsQueryParams } from '../types/vaccination.types';

/**
 * Vaccination endpoints. The resource is scoped per pet: index and
 * store take the PET id in the path ({id}/pet), while show, update
 * and destroy take the VACCINATION id.
 */
export const vaccinationsApi = {
  /** GET /vaccination/{petId}/pet -> { data: PaginatedData<Vaccination> }. */
  listByPet: (petId: number, params: VaccinationsQueryParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<Vaccination>>>(
      `/vaccination/${petId}/pet`,
      { params: toTableQueryParams(params) },
    ),
  /** POST /vaccination/{petId}/pet -> { data: Vaccination, message } (201). */
  create: (petId: number, payload: VaccinationFormValues) =>
    httpClient.post<ApiEnvelope<Vaccination>>(`/vaccination/${petId}/pet`, payload),
  /** GET /vaccination/{id} -> { data: Vaccination }. */
  find: (id: number) => httpClient.get<ApiEnvelope<Vaccination>>(`/vaccination/${id}`),
  /** PUT /vaccination/{id} -> { data: Vaccination }. */
  update: (id: number, payload: VaccinationFormValues) =>
    httpClient.put<ApiEnvelope<Vaccination>>(`/vaccination/${id}`, payload),
  /** DELETE /vaccination/{id} -> { message }. */
  remove: (id: number) => httpClient.delete<ApiEnvelope<never>>(`/vaccination/${id}`),
};
