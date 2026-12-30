import { Bell, Check } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import {
  DataTable,
  DataTableColumnVisibility,
  DataTableEmptyState,
  DataTableFilterChips,
  DataTableFilters,
  DataTablePagination,
  DataTableRowActions,
  DataTableToolbar,
  useColumnVisibility,
  useDataTableState,
  type DataTableAction,
  type DataTableColumn,
  type DataTableFilterChipItem,
} from '@/components/data-table';
import { MascotNote } from '@/components/shared/MascotNote';
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatDateTime } from '@/features/appointments/utils/format';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { useMarkNotificationRead, useNotifications } from '../hooks/useNotifications';
import '../i18n';
import type { AppNotification } from '../types/notification.types';
import { notificationLabel, notificationLabelKey } from '../utils/notification';

/** In-app notifications of the authenticated user on the shared DataTable. */
export function NotificationsPage() {
  const { t } = useI18n();
  const table = useDataTableState();
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('notifications');
  const { data, isPending, error, refetch } = useNotifications({
    page: table.page,
    perPage: table.perPage,
    filters: table.filters,
  });
  const markAsRead = useMarkNotificationRead();

  const notifications = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);
  const markingId = markAsRead.isPending ? markAsRead.variables : null;

  const typeLabel = useCallback(
    (notification: AppNotification) => {
      const labelKey = notificationLabelKey(notification.type);
      return labelKey ? t(labelKey) : notificationLabel(notification.type);
    },
    [t],
  );

  const messageOf = useCallback(
    (notification: AppNotification) => {
      const rawMessage = notification.data?.message;
      return typeof rawMessage === 'string' && rawMessage.trim() !== ''
        ? rawMessage
        : typeLabel(notification);
    },
    [typeLabel],
  );

  const handleMarkRead = useCallback(
    (id: string) => {
      markAsRead.mutate(id, {
        onSuccess: () => toast.success(t('notifications.toast.markedAsRead')),
        onError: (markError) => toast.error(getApiError(markError).message),
      });
    },
    [markAsRead, t],
  );

  const buildActions = useCallback(
    (notification: AppNotification): DataTableAction[] => {
      if (notification.read_at !== null) {
        return [];
      }
      const label = typeLabel(notification);
      return [
        {
          id: 'mark-read',
          label: t('notifications.action.markAsReadAria', { label }),
          icon: Check,
          disabled: markingId === notification.id,
          onSelect: () => handleMarkRead(notification.id),
        },
      ];
    },
    [handleMarkRead, markingId, t, typeLabel],
  );

  const columns = useMemo<DataTableColumn<AppNotification>[]>(
    () => [
      {
        id: 'type',
        meta: { label: t('notifications.field.type'), required: true },
        cell: ({ row }) => (
          <span className="block max-w-48 truncate font-medium">{typeLabel(row.original)}</span>
        ),
      },
      {
        id: 'message',
        meta: { label: t('notifications.field.message') },
        cell: ({ row }) => (
          <span className="block max-w-72 truncate text-muted-foreground">
            {messageOf(row.original)}
          </span>
        ),
      },
      {
        id: 'status',
        meta: { label: t('notifications.field.status'), align: 'center' },
        cell: ({ row }) => {
          const isUnread = row.original.read_at === null;
          return (
            <Badge variant={isUnread ? 'success' : 'secondary'}>
              {isUnread
                ? t('notifications.badge.unread')
                : t('notifications.badge.read')}
            </Badge>
          );
        },
      },
      {
        id: 'created_at',
        meta: { label: t('notifications.field.createdAt'), align: 'center' },
        cell: ({ row }) => (
          <span className="whitespace-nowrap">
            {formatDateTime(row.original.created_at)}
          </span>
        ),
      },
      {
        id: 'actions',
        meta: {
          label: t('notifications.table.actions'),
          align: 'right',
          required: true,
          headerClassName: 'w-24',
        },
        enableResizing: false,
        cell: ({ row }) => <DataTableRowActions actions={buildActions(row.original)} />,
      },
    ],
    [buildActions, messageOf, t, typeLabel],
  );

  const visibilityColumns = useMemo(
    () =>
      columns.map((column) => {
        const id = column.id ?? '';
        return {
          id,
          label: column.meta?.label ?? id,
          required: column.meta?.required,
          visible: visibility[id] !== false,
        };
      }),
    [columns, visibility],
  );

  const chips: DataTableFilterChipItem[] = [];
  if (table.filters.status) {
    chips.push({
      key: 'status',
      label: t('notifications.filter.statusChip', {
        value:
          table.filters.status === 'unread'
            ? t('notifications.badge.unread')
            : t('notifications.badge.read'),
      }),
      onRemove: () => table.setFilter('status', undefined),
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('notifications.title')}
        description={t('notifications.description')}
      />
      <MascotNote
        pose="pashu-happy"
        title={t('notifications.mascot.title')}
        description={t('notifications.mascot.description')}
      />

      <DataTableToolbar>
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notifications-filter-status">
              {t('notifications.field.status')}
            </Label>
            <Select
              value={table.filters.status ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('status', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="notifications-filter-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('notifications.filter.allStatuses')}</SelectItem>
                <SelectItem value="unread">{t('notifications.badge.unread')}</SelectItem>
                <SelectItem value="read">{t('notifications.badge.read')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </DataTableFilters>
        <DataTableColumnVisibility columns={visibilityColumns} onToggle={toggleColumn} />
      </DataTableToolbar>

      <DataTableFilterChips chips={chips} onClearAll={table.clearFilters} />

      <DataTable
        columns={columns}
        data={notifications}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={Bell}
            mascot="cat-sleeping"
            title={t('notifications.empty.title')}
            description={t('notifications.empty.description')}
          />
        }
        noResults={table.hasActiveFilters}
        onClearFilters={table.clearAll}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(notification) => notification.id}
        renderMobileCard={(notification) => {
          const isUnread = notification.read_at === null;
          return (
            <div className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-semibold">{typeLabel(notification)}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {messageOf(notification)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatDateTime(notification.created_at)}
                </span>
                <Badge variant={isUnread ? 'success' : 'secondary'} className="mt-1 w-fit">
                  {isUnread
                    ? t('notifications.badge.unread')
                    : t('notifications.badge.read')}
                </Badge>
              </div>
              <DataTableRowActions actions={buildActions(notification)} />
            </div>
          );
        }}
      />

      {!isPending && !error && notifications.length > 0 && (
        <DataTablePagination
          page={table.page}
          perPage={table.perPage}
          total={total}
          lastPage={lastPage}
          onPageChange={table.setPage}
          onPerPageChange={table.setPerPage}
        />
      )}
    </div>
  );
}
