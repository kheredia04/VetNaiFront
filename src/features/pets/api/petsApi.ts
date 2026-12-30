import { httpClient } from '@/services/http/client';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type { PetFormValues } from '../schemas/pet.schema';
import type { Pet, PetsQueryParams } from '../types/pet.types';

/**
 * Pet endpoints. Every method resolves with the backend envelope;
 * callers pick the `data` payload.
 */
export const petsApi = {
  /** GET /pet?page=&per_page=&search=&sort_by=&sort_direction=&filters -> { data: PaginatedData<Pet> }. */
  list: ({ page, perPage, search, sortBy, sortDirection, filters }: PetsQueryParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<Pet>>>('/pet', {
      params: {
        page,
        per_page: perPage,
        ...(search ? { search } : {}),
        ...(sortBy ? { sort_by: sortBy, sort_direction: sortDirection ?? 'asc' } : {}),
        ...(filters ?? {}),
      },
    }),
  /** GET /pet/{id} -> { data: Pet }. */
  find: (id: number) => httpClient.get<ApiEnvelope<Pet>>(`/pet/${id}`),
  /** POST /pet -> { data: Pet, message } (201). */
  create: (payload: PetFormValues) => httpClient.post<ApiEnvelope<Pet>>('/pet', payload),
  /** PUT /pet/{id} -> { data: Pet }. */
  update: (id: number, payload: PetFormValues) =>
    httpClient.put<ApiEnvelope<Pet>>(`/pet/${id}`, payload),
  /** DELETE /pet/{id} -> { message }. */
  remove: (id: number) => httpClient.delete<ApiEnvelope<never>>(`/pet/${id}`),
};