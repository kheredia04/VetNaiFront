import { httpClient } from '@/services/http/client';
import { toTableQueryParams } from '@/lib/tableParams';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type { MedicalRecordFormValues, MedicalRecordUpdateFormValues } from '../schemas/medical-record.schema';
import type {
  MedicalRecord,
  MedicalRecordsQueryParams,
} from '../types/medical-record.types';

/**
 * Medical record endpoints. The resource is scoped per pet: index
 * and store take the PET id in the path ({id}/pets), while show,
 * update and destroy take the RECORD id.
 */
export const medicalRecordsApi = {
  /** GET /medical-record/{petId}/pets -> { data: PaginatedData<MedicalRecord> }. */
  listByPet: (petId: number, params: MedicalRecordsQueryParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<MedicalRecord>>>(
      `/medical-record/${petId}/pets`,
      { params: toTableQueryParams(params) },
    ),
  /** POST /medical-record/{petId}/pets -> { data: MedicalRecord, message } (201). */
  create: (petId: number, payload: MedicalRecordFormValues) =>
    httpClient.post<ApiEnvelope<MedicalRecord>>(`/medical-record/${petId}/pets`, payload),
  /** GET /medical-record/{id} -> { data: MedicalRecord }. */
  find: (id: number) => httpClient.get<ApiEnvelope<MedicalRecord>>(`/medical-record/${id}`),
  /** PUT /medical-record/{id} -> { data: MedicalRecord }. */
  update: (id: number, payload: MedicalRecordUpdateFormValues) =>
    httpClient.put<ApiEnvelope<MedicalRecord>>(`/medical-record/${id}`, payload),
  /** DELETE /medical-record/{id} -> { message }. */
  remove: (id: number) => httpClient.delete<ApiEnvelope<never>>(`/medical-record/${id}`),
};
