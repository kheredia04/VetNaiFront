import { useQuery } from '@tanstack/react-query';
import type { ApiEnvelope } from '@/types/api.types';
import { getStats } from '../api/dashboardApi';
import type { AppointmentPerDay, DashboardStats } from '../types/dashboard.types';

/** Formats a Date as a local YYYY-MM-DD string (backend date range format). */
function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function rangeForLastDays(days: number): { from: string; to: string } {
  const to = toISODate(new Date());
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);
  return { from: toISODate(fromDate), to };
}

/**
 * Dashboard stats for the last 30 days. The query key is stable because
 * from/to are plain date strings.
 */
export function useDashboardStats() {
  const { from, to } = rangeForLastDays(30);

  return useQuery({
    queryKey: ['dashboard', 'stats', { from, to }],
    queryFn: () => getStats({ from, to }),
    select: (response: ApiEnvelope<DashboardStats>) => response.data,
  });
}

/**
 * Dashboard stats for the previous 30-day window (used for the KPI
 * comparison chips, e.g. estimated income vs. the previous period).
 */
export function usePreviousDashboardStats() {
  const toDate = new Date();
  toDate.setDate(toDate.getDate() - 31);
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - 60);

  const from = toISODate(fromDate);
  const to = toISODate(toDate);

  return useQuery({
    queryKey: ['dashboard', 'stats', { from, to }],
    queryFn: () => getStats({ from, to }),
    select: (response: ApiEnvelope<DashboardStats>) => response.data,
  });
}

/** Daily appointment series for the chart (7, 30 or 90 days toggle). */
export function useAppointmentSeries(days: number) {
  const { from, to } = rangeForLastDays(days);

  return useQuery({
    queryKey: ['dashboard', 'appointment-series', days],
    queryFn: () => getStats({ from, to }),
    select: (response: ApiEnvelope<DashboardStats>): AppointmentPerDay[] =>
      response.data?.appointments_per_day ?? [],
  });
}
