import { httpClient } from '@/services/http/client';
import { toTableQueryParams } from '@/lib/tableParams';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type { Pet } from '@/features/pets/types/pet.types';
import type { GroomingFormValues } from '../schemas/grooming.schema';
import type { GroomingService, GroomingServicesQueryParams } from '../types/grooming.types';

/**
 * Grooming service endpoints. Every service is scoped to a pet:
 * index and store take the PET id (/pets/{petId}), while show, update
 * and destroy take both the SERVICE and PET ids. The pet endpoint
 * resolves the pet linked to a service.
 */
export const groomingApi = {
  /** GET /grooming-service/pets/{petId} -> { data: PaginatedData<GroomingService> }. */
  listByPet: (petId: number, params: GroomingServicesQueryParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<GroomingService>>>(
      `/grooming-service/pets/${petId}`,
      { params: toTableQueryParams(params) },
    ),
  /** POST /grooming-service/pets/{petId} -> { data: GroomingService, message } (201). */
  create: (petId: number, payload: GroomingFormValues) =>
    httpClient.post<ApiEnvelope<GroomingService>>(
      `/grooming-service/pets/${petId}`,
      payload,
    ),
  /** GET /grooming-service/{serviceId}/pets/{petId} -> { data: GroomingService }. */
  find: (serviceId: number, petId: number) =>
    httpClient.get<ApiEnvelope<GroomingService>>(
      `/grooming-service/${serviceId}/pets/${petId}`,
    ),
  /** PUT /grooming-service/{serviceId}/pets/{petId} -> { data: GroomingService }. */
  update: (serviceId: number, petId: number, payload: GroomingFormValues) =>
    httpClient.put<ApiEnvelope<GroomingService>>(
      `/grooming-service/${serviceId}/pets/${petId}`,
      payload,
    ),
  /** DELETE /grooming-service/{serviceId}/pets/{petId} -> { message }. */
  remove: (serviceId: number, petId: number) =>
    httpClient.delete<ApiEnvelope<never>>(`/grooming-service/${serviceId}/pets/${petId}`),
  /** GET /grooming-service/{id}/pet -> { data: Pet }. */
  findPet: (serviceId: number) =>
    httpClient.get<ApiEnvelope<Pet>>(`/grooming-service/${serviceId}/pet`),
};
