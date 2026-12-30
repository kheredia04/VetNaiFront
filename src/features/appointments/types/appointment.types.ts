import type { PetOwner } from '@/features/clients/types/client.types';
import type { Pet } from '@/features/pets/types/pet.types';
import type { AppointmentStatus } from '../schemas/appointment.schema';

/** Specialty reference data (SpecialtyResource.php). */
export interface Specialty {
  id: number;
  name: string;
  code: string | null;
  description: string | null;
  created_at: string | null;
  updated_at: string | null;
}

/** ClinicSpecialtyResource.php, with the conditional nested relations. */
export interface ClinicSpecialty {
  id: number;
  clinic_id: number;
  specialty_id: number;
  created_at: string | null;
  updated_at: string | null;
  specialty?: Specialty;
  clinic?: {
    id: number;
    name: string;
    domain: string;
  };
}

/**
 * Appointment record. Mirrors AppointmentResource.php: pet, owner and
 * clinic_specialty are only present when the endpoint eager-loaded
 * them (index and show do; by-date does not).
 */
export interface Appointment {
  id: number;
  pet_id: number;
  pet_owner_id: number;
  clinic_specialty_id: number;
  date: string;
  status: AppointmentStatus;
  notes: string | null;
  deleted_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  pet?: Pet;
  owner?: PetOwner;
  clinic_specialty?: ClinicSpecialty;
}

/**
 * Raw payload of GET /appointments/clinic and /appointments/by-date
 * (successResponse: no `data` envelope wrapper).
 */
export interface AppointmentClinicPayload {
  clinic?: {
    id: number;
    name: string;
    domain: string;
  };
  appointments: Appointment[];
  status?: boolean;
  code?: number;
}

/** One day entry of the availability response (AvailabilityResource). */
export interface AvailabilityEntry {
  date: string;
  weekday: string;
  start_time: string;
  end_time: string;
  max_appointments: number;
  booked: number;
  available: number;
  status: string | boolean;
  label: string;
  color: string | null;
  slot_model: string | null;
}

/**
 * Raw payload of GET /appointments/availability/{clinic_specialty}
 * (successResponse: no `data` envelope wrapper).
 */
export interface AvailabilityPayload {
  clinic_specialty_id: number;
  availability: AvailabilityEntry[];
  status?: boolean;
  code?: number;
}

/** Query parameters for the paginated GET /appointments endpoint. */
export interface AppointmentsQueryParams {
  page: number;
  perPage: number;
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  filters?: Record<string, string>;
}
