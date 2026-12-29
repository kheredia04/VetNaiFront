import { Bell, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { MascotNote } from '@/components/shared/MascotNote';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { NotificationList } from '../components/NotificationList';
import { useMarkNotificationRead, useNotifications } from '../hooks/useNotifications';
import '../i18n';

const NOTIFICATIONS_PER_PAGE = 15;

/** In-app notifications of the authenticated user. */
export function NotificationsPage() {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const { data, isPending, error, refetch } = useNotifications({
    page,
    perPage: NOTIFICATIONS_PER_PAGE,
  });
  const markAsRead = useMarkNotificationRead();

  const notifications = data?.data ?? [];
  const lastPage = Math.max(data?.last_page ?? 1, 1);
  const markingId = markAsRead.isPending ? markAsRead.variables : null;

  const handleMarkRead = (id: string) => {
    markAsRead.mutate(id, {
      onSuccess: () => toast.success(t('notifications.toast.markedAsRead')),
      onError: (markError) => toast.error(getApiError(markError).message),
    });
  };

  let content: ReactNode;

  if (isPending) {
    content = <NotificationList notifications={[]} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (notifications.length === 0) {
    content = (
      <EmptyState
        icon={Bell}
        mascot="cat-sleeping"
        title={t('notifications.empty.title')}
        description={t('notifications.empty.description')}
      />
    );
  } else {
    content = (
      <>
        <NotificationList
          notifications={notifications}
          markingId={markingId}
          onMarkRead={handleMarkRead}
        />
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {t('notifications.pagination.page', { page, total: lastPage })}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft />
              {t('notifications.pagination.previous')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= lastPage}
              onClick={() => setPage((current) => current + 1)}
            >
              {t('notifications.pagination.next')}
              <ChevronRight />
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('notifications.title')}
        description={t('notifications.description')}
      />
      <MascotNote
        pose="pashu-happy"
        title={t('notifications.mascot.title')}
        description={t('notifications.mascot.description')}
      />
      {content}
    </div>
  );
}
