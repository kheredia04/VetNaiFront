import { CalendarDays, Eye, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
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
  type DataTableColumn,
  type DataTableFilterChipItem,
} from '@/components/data-table';
import { MascotNote } from '@/components/shared/MascotNote';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { AppointmentStatusBadge } from '../components/AppointmentStatusBadge';
import '../i18n';
import { useAppointments, useClinicSpecialties } from '../hooks/useAppointments';
import type { Appointment } from '../types/appointment.types';

type ListFilter = 'all' | 'upcoming' | 'by-date';

const STATUS_VALUES = ['scheduled', 'waiting', 'completed', 'cancelled'] as const;

function formatAppointmentDate(value: string): string {
  const date = value.slice(0, 10);
  const time = value.slice(11, 16);
  return time ? `${date} ${time}` : date;
}

/**
 * Appointment list built on the shared DataTable: quick views (All /
 * Upcoming / By date) map to backend filters; advanced filters add
 * status, specialty and date range on top.
 */
export function AppointmentsPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [view, setView] = useState<ListFilter>('all');
  const table = useDataTableState();
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('appointments');
  const { data: specialties } = useClinicSpecialties();

  const { data, isPending, error, refetch } = useAppointments({
    page: table.page,
    perPage: table.perPage,
    search: table.search.trim() || undefined,
    sortBy: table.sort.sortBy,
    sortDirection: table.sort.sortDirection,
    filters: table.filters,
  });

  const appointments = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const specialtyName = (id: string) =>
    specialties?.find((specialty) => String(specialty.id) === id)?.name ?? `#${id}`;

  const selectView = (next: ListFilter) => {
    setView(next);
    table.clearFilters();
    if (next === 'upcoming') {
      table.setFilter('upcoming', '1');
    }
  };

  const columns = useMemo<DataTableColumn<Appointment>[]>(
    () => [
      {
        id: 'date',
        accessorKey: 'date',
        meta: { label: t('appointments.table.date'), sortable: true, required: true },
        cell: ({ row }) => (
          <span className="whitespace-nowrap font-medium">
            {formatAppointmentDate(row.original.date)}
          </span>
        ),
      },
      {
        id: 'pet',
        meta: { label: t('appointments.table.pet') },
        cell: ({ row }) => (
          <span className="block max-w-40 truncate">
            {row.original.pet?.name ?? `#${row.original.pet_id}`}
          </span>
        ),
      },
      {
        id: 'owner',
        meta: { label: t('appointments.table.owner') },
        cell: ({ row }) => (
          <span className="block max-w-40 truncate">{row.original.owner?.name ?? '—'}</span>
        ),
      },
      {
        id: 'specialty',
        meta: { label: t('appointments.table.specialty') },
        cell: ({ row }) => (
          <span className="block max-w-40 truncate">
            {row.original.clinic_specialty?.specialty?.name ?? '—'}
          </span>
        ),
      },
      {
        id: 'status',
        accessorKey: 'status',
        meta: { label: t('appointments.table.status'), align: 'center', sortable: true },
        cell: ({ row }) => <AppointmentStatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        meta: {
          label: t('appointments.table.actions'),
          align: 'right',
          required: true,
          headerClassName: 'w-24',
        },
        enableResizing: false,
        cell: ({ row }) => (
          <DataTableRowActions
            actions={[
              {
                id: 'view',
                label: t('appointments.table.viewAria', { id: row.original.id }),
                icon: Eye,
                onSelect: () => navigate(`/appointments/${row.original.id}`),
              },
            ]}
          />
        ),
      },
    ],
    [navigate, t],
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
  if (table.filters.upcoming) {
    chips.push({
      key: 'upcoming',
      label: t('appointments.filter.upcomingChip'),
      onRemove: () => {
        table.setFilter('upcoming', undefined);
        setView('all');
      },
    });
  }
  if (table.filters.status) {
    chips.push({
      key: 'status',
      label: t('appointments.filter.statusChip', {
        value: t(`appointments.status.${table.filters.status}`),
      }),
      onRemove: () => table.setFilter('status', undefined),
    });
  }
  if (table.filters.clinic_specialty_id) {
    chips.push({
      key: 'clinic_specialty_id',
      label: t('appointments.filter.specialtyChip', {
        value: specialtyName(table.filters.clinic_specialty_id),
      }),
      onRemove: () => table.setFilter('clinic_specialty_id', undefined),
    });
  }
  if (table.filters.date_from) {
    chips.push({
      key: 'date_from',
      label: t('appointments.filter.dateFromChip', { value: table.filters.date_from }),
      onRemove: () => table.setFilter('date_from', undefined),
    });
  }
  if (table.filters.date_to) {
    chips.push({
      key: 'date_to',
      label: t('appointments.filter.dateToChip', { value: table.filters.date_to }),
      onRemove: () => table.setFilter('date_to', undefined),
    });
  }

  const renderMobileCard = (appointment: Appointment) => (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <button
            type="button"
            onClick={() => navigate(`/appointments/${appointment.id}`)}
            className="truncate text-left text-sm font-semibold hover:text-primary"
          >
            {appointment.pet?.name ?? `#${appointment.pet_id}`}
          </button>
          <span className="truncate text-xs text-muted-foreground">
            {appointment.clinic_specialty?.specialty?.name ?? '—'}
            {appointment.owner?.name ? ` · ${appointment.owner.name}` : ''}
          </span>
        </div>
        <AppointmentStatusBadge status={appointment.status} />
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          {formatAppointmentDate(appointment.date)}
        </span>
        <Button
          variant="outline"
          size="xs"
          onClick={() => navigate(`/appointments/${appointment.id}`)}
        >
          {t('appointments.table.viewAria', { id: appointment.id })}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t('appointments.title')} description={t('appointments.description')}>
        <Button onClick={() => navigate('/appointments/new')}>
          <Plus />
          {t('appointments.new')}
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { value: 'all', label: t('appointments.filter.all') },
            { value: 'upcoming', label: t('appointments.filter.upcoming') },
            { value: 'by-date', label: t('appointments.filter.byDate') },
          ] as const
        ).map((item) => (
          <Button
            key={item.value}
            variant={view === item.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => selectView(item.value)}
          >
            {item.label}
          </Button>
        ))}
        {view === 'by-date' && (
          <Input
            type="date"
            className="w-44"
            aria-label={t('appointments.filter.dateAria')}
            value={table.filters.date_from ?? ''}
            onChange={(event) => {
              const value = event.target.value;
              table.setFilter('date_from', value || undefined);
              table.setFilter('date_to', value || undefined);
            }}
          />
        )}
      </div>

      {view === 'upcoming' && (
        <MascotNote
          pose="pashu-thinking"
          title={t('appointments.upcomingNote.title')}
          description={t('appointments.upcomingNote.description')}
        />
      )}

      <DataTableToolbar
        search={table.search}
        onSearchChange={table.setSearch}
        searchPlaceholder={t('appointments.searchPlaceholder')}
      >
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="appointments-filter-status">
              {t('appointments.filter.statusLabel')}
            </Label>
            <Select
              value={table.filters.status ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('status', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="appointments-filter-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('appointments.filter.allStatuses')}</SelectItem>
                {STATUS_VALUES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(`appointments.status.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="appointments-filter-specialty">
              {t('appointments.filter.specialtyLabel')}
            </Label>
            <Select
              value={table.filters.clinic_specialty_id ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('clinic_specialty_id', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="appointments-filter-specialty" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('appointments.filter.allSpecialties')}</SelectItem>
                {(specialties ?? []).map((specialty) => (
                  <SelectItem key={specialty.id} value={String(specialty.id)}>
                    {specialty.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="appointments-filter-from">
                {t('appointments.filter.dateFrom')}
              </Label>
              <Input
                id="appointments-filter-from"
                type="date"
                value={table.filters.date_from ?? ''}
                onChange={(event) =>
                  table.setFilter('date_from', event.target.value || undefined)
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="appointments-filter-to">{t('appointments.filter.dateTo')}</Label>
              <Input
                id="appointments-filter-to"
                type="date"
                value={table.filters.date_to ?? ''}
                onChange={(event) =>
                  table.setFilter('date_to', event.target.value || undefined)
                }
              />
            </div>
          </div>
        </DataTableFilters>

        <DataTableColumnVisibility columns={visibilityColumns} onToggle={toggleColumn} />
      </DataTableToolbar>

      <DataTableFilterChips chips={chips} onClearAll={table.clearFilters} />

      <DataTable
        columns={columns}
        data={appointments}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={CalendarDays}
            mascot="pashu-sleeping"
            title={
              view === 'by-date'
                ? t('appointments.empty.byDateTitle')
                : t('appointments.empty.title')
            }
            description={
              view === 'by-date'
                ? t('appointments.empty.byDateDescription')
                : t('appointments.empty.description')
            }
          >
            <Button onClick={() => navigate('/appointments/new')}>
              <Plus />
              {t('appointments.new')}
            </Button>
          </DataTableEmptyState>
        }
        noResults={table.hasActiveFilters}
        onClearFilters={() => {
          table.clearAll();
          setView('all');
        }}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(appointment) => String(appointment.id)}
        renderMobileCard={renderMobileCard}
      />

      {!isPending && !error && appointments.length > 0 && (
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
