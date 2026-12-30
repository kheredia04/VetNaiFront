import { Eye, Plus, Scissors, Trash2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
import { EmptyState } from '@/components/shared/EmptyState';
import { PageHeader } from '@/components/shared/PageHeader';
import { PetSelect } from '@/components/shared/PetSelect';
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
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { useDeleteGroomingService, usePetGroomingServices } from '../hooks/useGrooming';
import '../i18n';
import type { GroomingService } from '../types/grooming.types';

/** "2026-03-10" -> "2026-03-10"; null/undefined -> "—". */
function formatDate(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : '—';
}

/** Decimal price ("25.50" or 25.5) -> "25.50"; missing -> "—". */
function formatPrice(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  const numeric = Number(value);
  return Number.isNaN(numeric) ? String(value) : numeric.toFixed(2);
}

/** Grooming services table for one pet, reset when the pet changes. */
function PetGroomingTable({ petId }: { petId: number }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const table = useDataTableState();
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('grooming');
  const [deleteTarget, setDeleteTarget] = useState<GroomingService | null>(null);

  const { data, isPending, error, refetch } = usePetGroomingServices(petId, {
    page: table.page,
    perPage: table.perPage,
    search: table.search.trim() || undefined,
    sortBy: table.sort.sortBy,
    sortDirection: table.sort.sortDirection,
    filters: table.filters,
  });
  const deleteService = useDeleteGroomingService();

  const services = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const buildActions = useCallback(
    (service: GroomingService): DataTableAction[] => [
      {
        id: 'view',
        label: t('grooming.table.viewAria', { id: service.id }),
        icon: Eye,
        onSelect: () => navigate(`/grooming/${service.id}/pets/${service.pet_id}`),
      },
      {
        id: 'delete',
        label: t('grooming.table.deleteAria', { id: service.id }),
        icon: Trash2,
        variant: 'destructive',
        onSelect: () => setDeleteTarget(service),
      },
    ],
    [navigate, t],
  );

  const columns = useMemo<DataTableColumn<GroomingService>[]>(
    () => [
      {
        id: 'date',
        accessorKey: 'date',
        meta: {
          label: t('grooming.field.date'),
          align: 'center',
          sortable: true,
          required: true,
        },
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{formatDate(row.original.date)}</span>
        ),
      },
      {
        id: 'type',
        accessorKey: 'type',
        meta: { label: t('grooming.field.type'), sortable: true },
        cell: ({ row }) => (
          <span className="block max-w-64 truncate font-medium">{row.original.type}</span>
        ),
      },
      {
        id: 'price',
        accessorKey: 'price',
        meta: { label: t('grooming.field.price'), align: 'right', sortable: true },
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{formatPrice(row.original.price)}</span>
        ),
      },
      {
        id: 'actions',
        meta: {
          label: t('grooming.table.actions'),
          align: 'right',
          required: true,
          headerClassName: 'w-24',
        },
        enableResizing: false,
        cell: ({ row }) => <DataTableRowActions actions={buildActions(row.original)} />,
      },
    ],
    [buildActions, t],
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
  if (table.filters.date_from) {
    chips.push({
      key: 'date_from',
      label: t('grooming.filter.dateFromChip', { value: table.filters.date_from }),
      onRemove: () => table.setFilter('date_from', undefined),
    });
  }
  if (table.filters.date_to) {
    chips.push({
      key: 'date_to',
      label: t('grooming.filter.dateToChip', { value: table.filters.date_to }),
      onRemove: () => table.setFilter('date_to', undefined),
    });
  }
  if (table.filters.price_min) {
    chips.push({
      key: 'price_min',
      label: t('grooming.filter.priceMinChip', { value: table.filters.price_min }),
      onRemove: () => table.setFilter('price_min', undefined),
    });
  }
  if (table.filters.price_max) {
    chips.push({
      key: 'price_max',
      label: t('grooming.filter.priceMaxChip', { value: table.filters.price_max }),
      onRemove: () => table.setFilter('price_max', undefined),
    });
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    deleteService.mutate(
      { serviceId: target.id, petId: target.pet_id },
      {
        onSuccess: () => toast.success(t('grooming.toast.deleted')),
        onError: (deleteError) => toast.error(getApiError(deleteError).message),
      },
    );
  };

  return (
    <>
      <DataTableToolbar
        search={table.search}
        onSearchChange={table.setSearch}
        searchPlaceholder={t('grooming.searchPlaceholder')}
      >
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="grooming-filter-from">{t('grooming.filter.dateFrom')}</Label>
              <Input
                id="grooming-filter-from"
                type="date"
                value={table.filters.date_from ?? ''}
                onChange={(event) =>
                  table.setFilter('date_from', event.target.value || undefined)
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="grooming-filter-to">{t('grooming.filter.dateTo')}</Label>
              <Input
                id="grooming-filter-to"
                type="date"
                value={table.filters.date_to ?? ''}
                onChange={(event) => table.setFilter('date_to', event.target.value || undefined)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="grooming-filter-price-min">{t('grooming.filter.priceMin')}</Label>
              <Input
                id="grooming-filter-price-min"
                type="number"
                min={0}
                step="0.01"
                value={table.filters.price_min ?? ''}
                onChange={(event) =>
                  table.setFilter('price_min', event.target.value || undefined)
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="grooming-filter-price-max">{t('grooming.filter.priceMax')}</Label>
              <Input
                id="grooming-filter-price-max"
                type="number"
                min={0}
                step="0.01"
                value={table.filters.price_max ?? ''}
                onChange={(event) =>
                  table.setFilter('price_max', event.target.value || undefined)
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
        data={services}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={Scissors}
            mascot="pashu-sleeping"
            title={t('grooming.empty.title')}
            description={t('grooming.empty.description')}
          >
            <Button onClick={() => navigate(`/grooming/new?petId=${petId}`)}>
              <Plus />
              {t('grooming.newService')}
            </Button>
          </DataTableEmptyState>
        }
        noResults={table.hasActiveFilters}
        onClearFilters={table.clearAll}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(service) => String(service.id)}
        renderMobileCard={(service) => (
          <div className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold">{service.type}</span>
              <span className="text-xs text-muted-foreground">{formatDate(service.date)}</span>
              <span className="text-xs text-muted-foreground">{formatPrice(service.price)}</span>
            </div>
            <DataTableRowActions actions={buildActions(service)} />
          </div>
        )}
      />

      {!isPending && !error && services.length > 0 && (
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
            <DialogTitle>{t('grooming.delete.title')}</DialogTitle>
            <DialogDescription>
              {t('grooming.table.deleteDescription', { id: deleteTarget?.id ?? '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('grooming.delete.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              {t('grooming.delete.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Grooming services of one pet, selected in-page. */
export function GroomingPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const petId = Number(searchParams.get('petId')) || 0;

  const selectPet = (nextPetId: number) => {
    setSearchParams(nextPetId > 0 ? { petId: String(nextPetId) } : {}, { replace: true });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t('grooming.title')} description={t('grooming.description')}>
        <Button
          disabled={petId <= 0}
          onClick={() => navigate(`/grooming/new?petId=${petId}`)}
        >
          <Plus />
          {t('grooming.newService')}
        </Button>
      </PageHeader>
      <PetSelect value={petId} onChange={selectPet} />
      {petId > 0 ? (
        <PetGroomingTable key={petId} petId={petId} />
      ) : (
        <EmptyState
          icon={Scissors}
          mascot="pashu-thinking"
          title={t('grooming.empty.selectPetTitle')}
          description={t('grooming.empty.selectPetDescription')}
        />
      )}
    </div>
  );
}
