import { httpClient } from '@/services/http/client';
import { toTableQueryParams } from '@/lib/tableParams';
import type { ApiEnvelope, PaginatedData } from '@/types/api.types';
import type {
  AppNotification,
  NotificationsQueryParams,
} from '../types/notification.types';

/**
 * In-app notification endpoints. Every notification belongs to the
 * authenticated user; no user id is sent.
 */
export const notificationsApi = {
  /** GET /notifications -> { data: PaginatedData<AppNotification> }. */
  list: ({ page, perPage, search, sortBy, sortDirection, filters }: NotificationsQueryParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<AppNotification>>>('/notifications', {
      params: toTableQueryParams({ page, perPage, search, sortBy, sortDirection, filters }),
    }),
  /** PATCH /notifications/{id}/read -> { data: AppNotification }. */
  markAsRead: (id: string) =>
    httpClient.patch<ApiEnvelope<AppNotification>>(
      `/notifications/${encodeURIComponent(id)}/read`,
    ),
};
