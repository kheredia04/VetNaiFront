import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth/store/authStore';
import { notificationsApi } from '../api/notificationsApi';
import type { NotificationsQueryParams } from '../types/notification.types';

/** Paginated notifications of the authenticated user, newest first. */
export function useNotifications({ page, perPage }: NotificationsQueryParams) {
  return useQuery({
    queryKey: ['notifications', page, perPage],
    queryFn: async () => {
      const response = await notificationsApi.list({ page, perPage });
      return response.data;
    },
  });
}

/**
 * Unread notifications count for the header/sidebar badge. Counts the
 * unread items of the first 100 notifications (the backend paginates at
 * 100 max per page).
 */
export function useUnreadNotificationsCount() {
  const token = useAuthStore((state) => state.token);
  const { data } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      const response = await notificationsApi.list({ page: 1, perPage: 100 });
      const items = response.data?.data ?? [];
      return items.filter((notification) => notification.read_at === null).length;
    },
    enabled: Boolean(token),
  });

  return data ?? 0;
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
