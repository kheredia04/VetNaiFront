/**
 * Sex values accepted by the backend (PetRequest / save-owner-pets).
 */
export type PetSex = 'male' | 'female' | 'unknown';

/**
 * Full pet record. Mirrors PetResource.php (includes the soft-delete
 * column).
 */
export interface Pet {
  id: number;
  name: string;
  breed: string | null;
  sex: PetSex;
  birth_date: string | null;
  color: string | null;
  weight: number | null;
  health_status: string | null;
  sterilized: boolean | null;
  microchip_code: string | null;
  clinic_id: number;
  species_id: number;
  qr_code_path: string | null;
  digital_card_path: string | null;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
}

/**
 * Compact pet record emitted by GET /pet-owner/{id}/pets. Mirrors
 * PetSummaryResource.php: the full pet key set WITHOUT deleted_at.
 */
export interface PetSummary {
  id: number;
  name: string;
  breed: string | null;
  sex: PetSex;
  birth_date: string | null;
  color: string | null;
  weight: number | null;
  health_status: string | null;
  sterilized: boolean | null;
  microchip_code: string | null;
  clinic_id: number;
  species_id: number;
  qr_code_path: string | null;
  digital_card_path: string | null;
  created_at: string | null;
  updated_at: string | null;
}

/** Query parameters for the paginated GET /pet endpoint. */
export interface PetsQueryParams {
  page: number;
  perPage: number;
  /** Optional server-side filter (name, breed, microchip or owner name). */
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  /** Extra server-side filters (species_id, sex, sterilized, created_from, created_to). */
  filters?: Record<string, string>;
}