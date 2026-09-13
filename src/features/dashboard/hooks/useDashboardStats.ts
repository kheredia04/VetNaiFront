import { useQuery } from '@tanstack/react-query';
import type { ApiEnvelope } from '@/types/api.types';
import { getStats } from '../api/dashboardApi';
import type { DashboardStats } from '../types/dashboard.types';

/** Formats a Date as a local YYYY-MM-DD string (backend date range format). */
function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Dashboard stats for the last 30 days. The query key is stable because
 * from/to are plain date strings.
 */
export function useDashboardStats() {
  const to = toISODate(new Date());
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - 30);
  const from = toISODate(fromDate);

  return useQuery({
    queryKey: ['dashboard', 'stats', { from, to }],
    queryFn: () => getStats({ from, to }),
    select: (response: ApiEnvelope<DashboardStats>) => response.data,
  });
}