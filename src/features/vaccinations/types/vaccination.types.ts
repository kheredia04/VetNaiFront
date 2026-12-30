import type { Clinic } from '@/features/clinics/types/clinic.types';

/**
 * Vaccination record. Mirrors VaccinationResource.php. Records are
 * scoped per pet: the list endpoint is /vaccination/{petId}/pet.
 */
export interface Vaccination {
  id: number;
  pet_id: number;
  clinic_id: number;
  vaccine_name: string;
  date_administered: string;
  next_due_date: string | null;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
  /** Present only when the endpoint eager-loaded the clinic relation. */
  clinic?: Clinic;
}

/** Query parameters for the paginated per-pet list endpoint. */
export interface VaccinationsQueryParams {
  page: number;
  perPage: number;
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  filters?: Record<string, string>;
}
