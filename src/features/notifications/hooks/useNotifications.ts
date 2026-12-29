import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
