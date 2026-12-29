import { httpClient } from '@/services/http/client';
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
  list: ({ page, perPage }: NotificationsQueryParams) =>
    httpClient.get<ApiEnvelope<PaginatedData<AppNotification>>>('/notifications', {
      params: { page, per_page: perPage },
    }),
  /** PATCH /notifications/{id}/read -> { data: AppNotification }. */
  markAsRead: (id: string) =>
    httpClient.patch<ApiEnvelope<AppNotification>>(
      `/notifications/${encodeURIComponent(id)}/read`,
    ),
};
