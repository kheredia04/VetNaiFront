/**
 * Medical record (clinical history entry). Mirrors
 * MedicalRecordResource.php. Records are scoped per pet: the list
 * endpoint is /medical-record/{petId}/pets.
 */
export interface MedicalRecord {
  id: number;
  pet_id: number;
  clinic_id: number;
  notes: string | null;
  diagnosis: string | null;
  treatment: string | null;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
}

/** Query parameters for the paginated per-pet list endpoint. */
export interface MedicalRecordsQueryParams {
  page: number;
  perPage: number;
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  filters?: Record<string, string>;
}
