export interface AppointmentPerDay {
  date: string;
  count: number;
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
}

export interface DashboardStatsParams {
  from?: string;
  to?: string;
}