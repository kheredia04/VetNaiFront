import { httpClient } from '@/services/http/client';
import type { ApiEnvelope } from '@/types/api.types';
import type { Owner } from '../types/owner.types';

/**
 * Clinic owner endpoints. Only the list is wired so far: the clinic
 * create form needs the owner select. The full CRUD lands with the
 * owners module task (T2).
 */
export const ownersApi = {
  /** GET /owner -> { data: Owner[] } (showAll, no pagination). */
  list: () => httpClient.get<ApiEnvelope<Owner[]>>('/owner'),
};
