import { CalendarClock, Eye, Plus, Trash2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { PageHeader } from '@/components/shared/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useClinicSpecialties } from '@/features/appointments/hooks/useAppointments';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { useDeleteSchedule, useSchedulesTable } from '../hooks/useSchedules';
import '../i18n';
import type { Schedule } from '../types/schedule.types';

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;

/** "09:00:00" or "09:00" -> "09:00"; missing -> "-". */
function formatTime(value: string | null | undefined): string {
  return value ? value.slice(0, 5) : '-';
}

function weekdayLabel(weekday: number, t: ReturnType<typeof useI18n>['t']): string {
  return weekday >= 0 && weekday <= 6
    ? t(`schedules.weekday.${weekday}`)
    : t('schedules.weekday.fallback', { day: weekday });
}

/** Weekly availability windows of the clinic on the shared DataTable. */
export function SchedulesPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const table = useDataTableState();
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('schedules');
  const { data: specialties } = useClinicSpecialties();
  const [deleteTarget, setDeleteTarget] = useState<Schedule | null>(null);

  const { data, isPending, error, refetch } = useSchedulesTable({
    page: table.page,
    perPage: table.perPage,
    sortBy: table.sort.sortBy,
    sortDirection: table.sort.sortDirection,
    filters: table.filters,
  });
  const deleteSchedule = useDeleteSchedule();

  const schedules = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);
  const specialtyNames = useMemo(
    () => new Map((specialties ?? []).map((specialty) => [specialty.id, specialty.name])),
    [specialties],
  );
  const specialtyLabel = useCallback(
    (id: number) =>
      specialtyNames.get(id) ?? t('schedules.specialtyFallback', { id }),
    [specialtyNames, t],
  );

  const buildActions = useCallback(
    (schedule: Schedule): DataTableAction[] => [
      {
        id: 'view',
        label: t('schedules.table.viewAria', { id: schedule.id }),
        icon: Eye,
        onSelect: () => navigate(`/schedules/${schedule.id}`),
      },
      {
        id: 'delete',
        label: t('schedules.table.deleteAria', { id: schedule.id }),
        icon: Trash2,
        variant: 'destructive',
        onSelect: () => setDeleteTarget(schedule),
      },
    ],
    [navigate, t],
  );

  const columns = useMemo<DataTableColumn<Schedule>[]>(
    () => [
      {
        id: 'clinic_specialty_id',
        meta: { label: t('schedules.field.specialty'), required: true },
        cell: ({ row }) => (
          <span className="block max-w-56 truncate font-medium">
            {specialtyLabel(row.original.clinic_specialty_id)}
          </span>
        ),
      },
      {
        id: 'weekday',
        accessorKey: 'weekday',
        meta: { label: t('schedules.field.weekday'), align: 'center', sortable: true },
        cell: ({ row }) => weekdayLabel(row.original.weekday, t),
      },
      {
        id: 'start_time',
        accessorKey: 'start_time',
        meta: { label: t('schedules.field.start'), align: 'center', sortable: true },
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{formatTime(row.original.start_time)}</span>
        ),
      },
      {
        id: 'end_time',
        accessorKey: 'end_time',
        meta: { label: t('schedules.field.end'), align: 'center', sortable: true },
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{formatTime(row.original.end_time)}</span>
        ),
      },
      {
        id: 'enabled',
        accessorKey: 'enabled',
        meta: { label: t('schedules.field.status'), align: 'center' },
        cell: ({ row }) => (
          <Badge variant={row.original.enabled ? 'success' : 'secondary'}>
            {row.original.enabled
              ? t('schedules.status.enabled')
              : t('schedules.status.disabled')}
          </Badge>
        ),
      },
      {
        id: 'actions',
        meta: {
          label: t('schedules.table.actions'),
          align: 'right',
          required: true,
          headerClassName: 'w-24',
        },
        enableResizing: false,
        cell: ({ row }) => <DataTableRowActions actions={buildActions(row.original)} />,
      },
    ],
    [buildActions, specialtyLabel, t],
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
  if (table.filters.clinic_specialty_id) {
    chips.push({
      key: 'clinic_specialty_id',
      label: t('schedules.filter.specialtyChip', {
        value: specialtyLabel(Number(table.filters.clinic_specialty_id)),
      }),
      onRemove: () => table.setFilter('clinic_specialty_id', undefined),
    });
  }
  if (table.filters.weekday !== undefined) {
    chips.push({
      key: 'weekday',
      label: t('schedules.filter.weekdayChip', {
        value: weekdayLabel(Number(table.filters.weekday), t),
      }),
      onRemove: () => table.setFilter('weekday', undefined),
    });
  }
  if (table.filters.enabled) {
    chips.push({
      key: 'enabled',
      label: t('schedules.filter.statusChip', {
        value:
          table.filters.enabled === '1'
            ? t('schedules.status.enabled')
            : t('schedules.status.disabled'),
      }),
      onRemove: () => table.setFilter('enabled', undefined),
    });
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);
    deleteSchedule.mutate(id, {
      onSuccess: () => toast.success(t('schedules.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t('schedules.title')} description={t('schedules.description')}>
        <Button onClick={() => navigate('/schedules/new')}>
          <Plus />
          {t('schedules.new')}
        </Button>
      </PageHeader>

      <DataTableToolbar>
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="schedules-filter-specialty">
              {t('schedules.filter.bySpecialty')}
            </Label>
            <Select
              value={table.filters.clinic_specialty_id ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('clinic_specialty_id', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="schedules-filter-specialty" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('schedules.filter.allSpecialties')}</SelectItem>
                {(specialties ?? []).map((specialty) => (
                  <SelectItem key={specialty.id} value={String(specialty.id)}>
                    {specialty.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="schedules-filter-weekday">{t('schedules.field.weekday')}</Label>
            <Select
              value={table.filters.weekday ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('weekday', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="schedules-filter-weekday" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('schedules.filter.allWeekdays')}</SelectItem>
                {WEEKDAYS.map((weekday) => (
                  <SelectItem key={weekday} value={String(weekday)}>
                    {weekdayLabel(weekday, t)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="schedules-filter-status">{t('schedules.field.status')}</Label>
            <Select
              value={table.filters.enabled ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('enabled', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="schedules-filter-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('schedules.filter.allStatuses')}</SelectItem>
                <SelectItem value="1">{t('schedules.status.enabled')}</SelectItem>
                <SelectItem value="0">{t('schedules.status.disabled')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </DataTableFilters>
        <DataTableColumnVisibility columns={visibilityColumns} onToggle={toggleColumn} />
      </DataTableToolbar>

      <DataTableFilterChips chips={chips} onClearAll={table.clearFilters} />

      <DataTable
        columns={columns}
        data={schedules}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={CalendarClock}
            mascot="pashu-thinking"
            title={t('schedules.empty.title')}
            description={t('schedules.empty.description')}
          >
            <Button onClick={() => navigate('/schedules/new')}>
              <Plus />
              {t('schedules.new')}
            </Button>
          </DataTableEmptyState>
        }
        noResults={table.hasActiveFilters}
        onClearFilters={table.clearAll}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(schedule) => String(schedule.id)}
        renderMobileCard={(schedule) => (
          <div className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold">
                {specialtyLabel(schedule.clinic_specialty_id)}
              </span>
              <span className="text-xs text-muted-foreground">
                {weekdayLabel(schedule.weekday, t)} · {formatTime(schedule.start_time)} –{' '}
                {formatTime(schedule.end_time)}
              </span>
              <Badge
                variant={schedule.enabled ? 'success' : 'secondary'}
                className="mt-1 w-fit"
              >
                {schedule.enabled
                  ? t('schedules.status.enabled')
                  : t('schedules.status.disabled')}
              </Badge>
            </div>
            <DataTableRowActions actions={buildActions(schedule)} />
          </div>
        )}
      />

      {!isPending && !error && schedules.length > 0 && (
        <DataTablePagination
          page={table.page}
          perPage={table.perPage}
          total={total}
          lastPage={lastPage}
          onPageChange={table.setPage}
          onPerPageChange={table.setPerPage}
        />
      )}

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('schedules.delete.title')}</DialogTitle>
            <DialogDescription>{t('schedules.delete.description')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('schedules.delete.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              {t('schedules.delete.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
