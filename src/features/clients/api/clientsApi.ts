import { httpClient } from '@/services/http/client';
import { toTableQueryParams, type TableListParams } from '@/lib/tableParams';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type {
  ClientWithPets,
  CreatePetOwnerPayload,
  OwnerWithPet,
  PetOwner,
  SaveOwnerPetsPayload,
  UpdatePetOwnerPayload,
} from '../types/client.types';

/**
 * Pet-owner (client) endpoints. Every method resolves with the backend
 * envelope; callers pick the `data` payload.
 */
export const clientsApi = {
  /** GET /pet-owner -> { data: PetOwner[] } (not paginated). */
  list: () => httpClient.get<ApiEnvelope<PetOwner[]>>('/pet-owner'),
  /** GET /pet-owner?page=&per_page=&search=&sort_by=&filters -> paginated table payload. */
  listTable: (params: TableListParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<PetOwner>>>('/pet-owner', {
      params: toTableQueryParams(params),
    }),
  /** GET /pet-owner/{id} -> { data: PetOwner }. */
  find: (id: number) => httpClient.get<ApiEnvelope<PetOwner>>(`/pet-owner/${id}`),
  /** GET /pet-owner/{id}/pets -> { data: { owner, pets } }. */
  findWithPets: (id: number) => httpClient.get<ApiEnvelope<ClientWithPets>>(`/pet-owner/${id}/pets`),
  /** POST /pet-owner -> { data: PetOwner, message } (201). */
  create: (payload: CreatePetOwnerPayload) =>
    httpClient.post<ApiEnvelope<PetOwner>>('/pet-owner', payload),
  /** PUT /pet-owner/{id} -> { data: PetOwner }. */
  update: (id: number, payload: UpdatePetOwnerPayload) =>
    httpClient.put<ApiEnvelope<PetOwner>>(`/pet-owner/${id}`, payload),
  /** DELETE /pet-owner/{id} -> { message }. */
  remove: (id: number) => httpClient.delete<ApiEnvelope<never>>(`/pet-owner/${id}`),
  /**
   * POST /pet-owner/save-owner-pets -> { data: { pet_owner, pet }, message }
   * (201). Creates the owner and one pet in a single backend transaction.
   */
  saveOwnerWithPets: (payload: SaveOwnerPetsPayload) =>
    httpClient.post<ApiEnvelope<OwnerWithPet>>('/pet-owner/save-owner-pets', payload),
};