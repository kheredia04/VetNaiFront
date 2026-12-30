/**
 * Grooming service record. Mirrors GroomingServiceResource.php. The
 * service is always scoped to a pet in the URL
 * (/grooming-service/{serviceId}/pets/{petId}); the list endpoint is
 * /grooming-service/pets/{petId}.
 */
export interface GroomingService {
  id: number;
  type: string;
  date: string;
  price: string | number;
  pet_id: number;
  created_at: string | null;
  updated_at: string | null;
}

/** Query parameters for the paginated per-pet list endpoint. */
export interface GroomingServicesQueryParams {
  page: number;
  perPage: number;
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  filters?: Record<string, string>;
}
