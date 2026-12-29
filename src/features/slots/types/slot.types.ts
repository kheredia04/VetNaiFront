/**
 * Daily capacity slot of a clinic specialty. Mirrors
 * ClinicSpecialtySlotResource.php: `available` and `status` are
 * derived by the backend from max_appointments and booked_count.
 */
export interface Slot {
  id: number;
  clinic_specialty_id: number;
  date: string;
  max_appointments: number;
  booked_count: number;
  available: number;
  status: 'available' | 'full' | string;
  created_at: string | null;
  updated_at: string | null;
}

/** Optional list filters supported by GET /slots. */
export interface SlotsFilters {
  clinicSpecialtyId?: number;
  date?: string;
}
