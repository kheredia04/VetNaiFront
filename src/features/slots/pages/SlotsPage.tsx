import { Clock, Eye, Plus, Trash2 } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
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
import { useDeleteSlot, useSlotsTable } from '../hooks/useSlots';
import '../i18n';
import type { Slot } from '../types/slot.types';

function formatDate(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : '-';
}

/** Daily capacity slots of the clinic on the shared DataTable. */
export function SlotsPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const table = useDataTableState();
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('slots');
  const { data: specialties } = useClinicSpecialties();
  const [deleteTarget, setDeleteTarget] = useState<Slot | null>(null);

  const { data, isPending, error, refetch } = useSlotsTable({
    page: table.page,
    perPage: table.perPage,
    sortBy: table.sort.sortBy,
    sortDirection: table.sort.sortDirection,
    filters: table.filters,
  });
  const deleteSlot = useDeleteSlot();

  const slots = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);
  const specialtyNames = useMemo(
    () => new Map((specialties ?? []).map((specialty) => [specialty.id, specialty.name])),
    [specialties],
  );
  const specialtyLabel = useCallback(
    (id: number) => specialtyNames.get(id) ?? t('slots.specialtyFallback', { id }),
    [specialtyNames, t],
  );

  const buildActions = useCallback(
    (slot: Slot): DataTableAction[] => [
      {
        id: 'view',
        label: t('slots.table.viewAria', { id: slot.id }),
        icon: Eye,
        onSelect: () => navigate(`/slots/${slot.id}`),
      },
      {
        id: 'delete',
        label: t('slots.table.deleteAria', { id: slot.id }),
        icon: Trash2,
        variant: 'destructive',
        onSelect: () => setDeleteTarget(slot),
      },
    ],
    [navigate, t],
  );

  const columns = useMemo<DataTableColumn<Slot>[]>(
    () => [
      {
        id: 'clinic_specialty_id',
        meta: { label: t('slots.field.specialty'), required: true },
        cell: ({ row }) => (
          <span className="block max-w-56 truncate font-medium">
            {specialtyLabel(row.original.clinic_specialty_id)}
          </span>
        ),
      },
      {
        id: 'date',
        accessorKey: 'date',
        meta: { label: t('slots.field.date'), align: 'center', sortable: true },
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{formatDate(row.original.date)}</span>
        ),
      },
      {
        id: 'max_appointments',
        accessorKey: 'max_appointments',
        meta: { label: t('slots.field.max'), align: 'right', sortable: true },
        cell: ({ row }) => row.original.max_appointments,
      },
      {
        id: 'booked_count',
        accessorKey: 'booked_count',
        meta: { label: t('slots.field.booked'), align: 'right', sortable: true },
        cell: ({ row }) => row.original.booked_count,
      },
      {
        id: 'available',
        meta: { label: t('slots.field.available'), align: 'right' },
        cell: ({ row }) => row.original.available,
      },
      {
        id: 'status',
        accessorKey: 'status',
        meta: { label: t('slots.field.status'), align: 'center' },
        cell: ({ row }) => {
          const isAvailable = row.original.status === 'available';
          return (
            <Badge variant={isAvailable ? 'success' : 'warning'}>
              {isAvailable ? t('slots.status.available') : t('slots.status.full')}
            </Badge>
          );
        },
      },
      {
        id: 'actions',
        meta: {
          label: t('slots.table.actions'),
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
      label: t('slots.filter.specialtyChip', {
        value: specialtyLabel(Number(table.filters.clinic_specialty_id)),
      }),
      onRemove: () => table.setFilter('clinic_specialty_id', undefined),
    });
  }
  if (table.filters.date_from) {
    chips.push({
      key: 'date_from',
      label: t('slots.filter.dateFromChip', { value: table.filters.date_from }),
      onRemove: () => table.setFilter('date_from', undefined),
    });
  }
  if (table.filters.date_to) {
    chips.push({
      key: 'date_to',
      label: t('slots.filter.dateToChip', { value: table.filters.date_to }),
      onRemove: () => table.setFilter('date_to', undefined),
    });
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);
    deleteSlot.mutate(id, {
      onSuccess: () => toast.success(t('slots.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t('slots.title')} description={t('slots.description')}>
        <Button onClick={() => navigate('/slots/new')}>
          <Plus />
          {t('slots.new')}
        </Button>
      </PageHeader>

      <DataTableToolbar>
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="slots-filter-specialty">{t('slots.filter.bySpecialty')}</Label>
            <Select
              value={table.filters.clinic_specialty_id ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('clinic_specialty_id', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="slots-filter-specialty" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('slots.filter.allSpecialties')}</SelectItem>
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
              <Label htmlFor="slots-filter-from">{t('slots.filter.dateFrom')}</Label>
              <Input
                id="slots-filter-from"
                type="date"
                value={table.filters.date_from ?? ''}
                onChange={(event) =>
                  table.setFilter('date_from', event.target.value || undefined)
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="slots-filter-to">{t('slots.filter.dateTo')}</Label>
              <Input
                id="slots-filter-to"
                type="date"
                value={table.filters.date_to ?? ''}
                onChange={(event) => table.setFilter('date_to', event.target.value || undefined)}
              />
            </div>
          </div>
        </DataTableFilters>
        <DataTableColumnVisibility columns={visibilityColumns} onToggle={toggleColumn} />
      </DataTableToolbar>

      <DataTableFilterChips chips={chips} onClearAll={table.clearFilters} />

      <DataTable
        columns={columns}
        data={slots}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={Clock}
            mascot="cat-happy"
            title={t('slots.empty.title')}
            description={t('slots.empty.description')}
          >
            <Button onClick={() => navigate('/slots/new')}>
              <Plus />
              {t('slots.new')}
            </Button>
          </DataTableEmptyState>
        }
        noResults={table.hasActiveFilters}
        onClearFilters={table.clearAll}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(slot) => String(slot.id)}
        renderMobileCard={(slot) => {
          const isAvailable = slot.status === 'available';
          return (
            <div className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-semibold">
                  {specialtyLabel(slot.clinic_specialty_id)}
                </span>
                <span className="text-xs text-muted-foreground">{formatDate(slot.date)}</span>
                <span className="text-xs text-muted-foreground">
                  {slot.booked_count}/{slot.max_appointments}
                </span>
                <Badge variant={isAvailable ? 'success' : 'warning'} className="mt-1 w-fit">
                  {isAvailable ? t('slots.status.available') : t('slots.status.full')}
                </Badge>
              </div>
              <DataTableRowActions actions={buildActions(slot)} />
            </div>
          );
        }}
      />

      {!isPending && !error && slots.length > 0 && (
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
            <DialogTitle>{t('slots.delete.title')}</DialogTitle>
            <DialogDescription>
              {t('slots.table.deleteDescription', {
                date: formatDate(deleteTarget?.date),
              })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('slots.delete.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              {t('slots.delete.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
