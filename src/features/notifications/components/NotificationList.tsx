import { Bell, Check, LoaderCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/features/appointments/utils/format';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import '../i18n';
import type { AppNotification } from '../types/notification.types';
import { notificationLabel, notificationLabelKey } from '../utils/notification';

interface NotificationListProps {
  notifications: AppNotification[];
  loading?: boolean;
  /** Id of the notification whose mark-as-read mutation is in flight. */
  markingId?: string | null;
  onMarkRead?: (id: string) => void;
}

/** In-app notifications with unread state and mark-as-read action. */
export function NotificationList({
  notifications,
  loading,
  markingId,
  onMarkRead,
}: NotificationListProps) {
  const { t } = useI18n();

  if (loading) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border p-4">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y rounded-lg border">
      {notifications.map((notification) => {
        const isUnread = notification.read_at === null;
        const labelKey = notificationLabelKey(notification.type);
        const label = labelKey ? t(labelKey) : notificationLabel(notification.type);
        const rawMessage = notification.data?.message;
        const message =
          typeof rawMessage === 'string' && rawMessage.trim() !== ''
            ? rawMessage
            : label;

        return (
          <div
            key={notification.id}
            className={cn(
              'flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between',
              isUnread && 'bg-muted/40',
            )}
          >
            <div className="flex items-start gap-3">
              <Bell className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{label}</span>
                  <Badge variant={isUnread ? 'success' : 'secondary'}>
                    {isUnread
                      ? t('notifications.badge.unread')
                      : t('notifications.badge.read')}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{message}</p>
                <span className="text-xs text-muted-foreground">
                  {formatDateTime(notification.created_at)}
                </span>
              </div>
            </div>
            {isUnread && (
              <Button
                variant="outline"
                size="sm"
                className="gap-2 self-start sm:self-auto"
                disabled={markingId === notification.id}
                onClick={() => onMarkRead?.(notification.id)}
              >
                {markingId === notification.id ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <Check />
                )}
                {t('notifications.action.markAsRead')}
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
