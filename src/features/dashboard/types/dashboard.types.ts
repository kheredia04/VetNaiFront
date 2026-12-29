import type { AppointmentStatus } from '@/features/appointments/schemas/appointment.schema';

export interface AppointmentPerDay {
  date: string;
  count: number;
}

/** Newest pet summary included in the dashboard stats (recent_patients). */
export interface RecentPatient {
  id: number;
  name: string;
  breed: string | null;
  species_id: number | null;
  created_at: string | null;
}

/**
 * Dashboard stats payload (DashboardStatsController). The stats object is
 * returned flat inside the envelope data: { data: {...stats}, status, code }.
 */
export interface DashboardStats {
  appointments_today: number;
  upcoming_appointments: number;
  appointments_per_day: AppointmentPerDay[];
  new_pets: number;
  upcoming_vaccinations: number;
  estimated_income: number;
  /** Zero-filled counts per status within the requested period. */
  appointments_by_status: Record<AppointmentStatus, number>;
  /** The 5 newest pets of the clinic. */
  recent_patients: RecentPatient[];
}

export interface DashboardStatsParams {
  from?: string;
  to?: string;
}