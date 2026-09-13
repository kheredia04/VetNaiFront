import { httpClient } from '@/services/http/client';
import type { ApiEnvelope } from '@/types/api.types';
import type { DashboardStats, DashboardStatsParams } from '../types/dashboard.types';

/**
 * GET /dashboard/stats?from=YYYY-MM-DD&to=YYYY-MM-DD
 * -> { data: DashboardStats, status, code }
 */
export const getStats = (params?: DashboardStatsParams) =>
  httpClient.get<ApiEnvelope<DashboardStats>>('/dashboard/stats', { params });