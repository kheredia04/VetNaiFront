import { Eye, Plus, Syringe, Trash2 } from 'lucide-react';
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
import { useDeleteVaccination, usePetVaccinations } from '../hooks/useVaccinations';
import '../i18n';
import type { Vaccination } from '../types/vaccination.types';

/** "2026-01-15" -> "2026-01-15"; null/undefined -> "—". */
function formatDate(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : '—';
}

/** Vaccination history table for one pet, reset when the pet changes. */
function PetVaccinationsTable({ petId }: { petId: number }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const table = useDataTableState();
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('vaccinations');
  const [deleteTarget, setDeleteTarget] = useState<Vaccination | null>(null);

  const { data, isPending, error, refetch } = usePetVaccinations(petId, {
    page: table.page,
    perPage: table.perPage,
    search: table.search.trim() || undefined,
    sortBy: table.sort.sortBy,
    sortDirection: table.sort.sortDirection,
    filters: table.filters,
  });
  const deleteVaccination = useDeleteVaccination();

  const vaccinations = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const buildActions = useCallback(
    (vaccination: Vaccination): DataTableAction[] => [
      {
        id: 'view',
        label: t('vaccinations.table.viewAria', { id: vaccination.id }),
        icon: Eye,
        onSelect: () => navigate(`/vaccinations/${vaccination.id}`),
      },
      {
        id: 'delete',
        label: t('vaccinations.table.deleteAria', { id: vaccination.id }),
        icon: Trash2,
        variant: 'destructive',
        onSelect: () => setDeleteTarget(vaccination),
      },
    ],
    [navigate, t],
  );

  const columns = useMemo<DataTableColumn<Vaccination>[]>(
    () => [
      {
        id: 'date_administered',
        accessorKey: 'date_administered',
        meta: {
          label: t('vaccinations.table.dateAdministered'),
          align: 'center',
          sortable: true,
          required: true,
        },
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{formatDate(row.original.date_administered)}</span>
        ),
      },
      {
        id: 'vaccine_name',
        accessorKey: 'vaccine_name',
        meta: { label: t('vaccinations.table.vaccine'), sortable: true },
        cell: ({ row }) => (
          <span className="block max-w-64 truncate font-medium">{row.original.vaccine_name}</span>
        ),
      },
      {
        id: 'next_due_date',
        accessorKey: 'next_due_date',
        meta: {
          label: t('vaccinations.table.nextDueDate'),
          align: 'center',
          sortable: true,
        },
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{formatDate(row.original.next_due_date)}</span>
        ),
      },
      {
        id: 'actions',
        meta: {
          label: t('vaccinations.table.actions'),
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
      label: t('vaccinations.filter.dateFromChip', { value: table.filters.date_from }),
      onRemove: () => table.setFilter('date_from', undefined),
    });
  }
  if (table.filters.date_to) {
    chips.push({
      key: 'date_to',
      label: t('vaccinations.filter.dateToChip', { value: table.filters.date_to }),
      onRemove: () => table.setFilter('date_to', undefined),
    });
  }
  if (table.filters.next_due_from) {
    chips.push({
      key: 'next_due_from',
      label: t('vaccinations.filter.nextDueFromChip', { value: table.filters.next_due_from }),
      onRemove: () => table.setFilter('next_due_from', undefined),
    });
  }
  if (table.filters.next_due_to) {
    chips.push({
      key: 'next_due_to',
      label: t('vaccinations.filter.nextDueToChip', { value: table.filters.next_due_to }),
      onRemove: () => table.setFilter('next_due_to', undefined),
    });
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);
    deleteVaccination.mutate(id, {
      onSuccess: () => toast.success(t('vaccinations.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  return (
    <>
      <DataTableToolbar
        search={table.search}
        onSearchChange={table.setSearch}
        searchPlaceholder={t('vaccinations.searchPlaceholder')}
      >
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vaccinations-filter-from">
                {t('vaccinations.filter.dateFrom')}
              </Label>
              <Input
                id="vaccinations-filter-from"
                type="date"
                value={table.filters.date_from ?? ''}
                onChange={(event) =>
                  table.setFilter('date_from', event.target.value || undefined)
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vaccinations-filter-to">{t('vaccinations.filter.dateTo')}</Label>
              <Input
                id="vaccinations-filter-to"
                type="date"
                value={table.filters.date_to ?? ''}
                onChange={(event) => table.setFilter('date_to', event.target.value || undefined)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vaccinations-filter-next-from">
                {t('vaccinations.filter.nextDueFrom')}
              </Label>
              <Input
                id="vaccinations-filter-next-from"
                type="date"
                value={table.filters.next_due_from ?? ''}
                onChange={(event) =>
                  table.setFilter('next_due_from', event.target.value || undefined)
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vaccinations-filter-next-to">
                {t('vaccinations.filter.nextDueTo')}
              </Label>
              <Input
                id="vaccinations-filter-next-to"
                type="date"
                value={table.filters.next_due_to ?? ''}
                onChange={(event) =>
                  table.setFilter('next_due_to', event.target.value || undefined)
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
        data={vaccinations}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={Syringe}
            mascot="cat-sleeping"
            title={t('vaccinations.empty.title')}
            description={t('vaccinations.empty.description')}
          >
            <Button onClick={() => navigate(`/vaccinations/new?petId=${petId}`)}>
              <Plus />
              {t('vaccinations.newVaccination')}
            </Button>
          </DataTableEmptyState>
        }
        noResults={table.hasActiveFilters}
        onClearFilters={table.clearAll}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(vaccination) => String(vaccination.id)}
        renderMobileCard={(vaccination) => (
          <div className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold">{vaccination.vaccine_name}</span>
              <span className="text-xs text-muted-foreground">
                {formatDate(vaccination.date_administered)}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatDate(vaccination.next_due_date)}
              </span>
            </div>
            <DataTableRowActions actions={buildActions(vaccination)} />
          </div>
        )}
      />

      {!isPending && !error && vaccinations.length > 0 && (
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
            <DialogTitle>{t('vaccinations.table.delete.title')}</DialogTitle>
            <DialogDescription>
              {t('vaccinations.table.delete.description', { id: deleteTarget?.id ?? '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('vaccinations.common.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              {t('vaccinations.common.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Vaccination history of one pet, selected in-page. */
export function VaccinationsPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const petId = Number(searchParams.get('petId')) || 0;

  const selectPet = (nextPetId: number) => {
    setSearchParams(nextPetId > 0 ? { petId: String(nextPetId) } : {}, { replace: true });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('vaccinations.page.title')}
        description={t('vaccinations.page.description')}
      >
        <Button
          disabled={petId <= 0}
          onClick={() => navigate(`/vaccinations/new?petId=${petId}`)}
        >
          <Plus />
          {t('vaccinations.newVaccination')}
        </Button>
      </PageHeader>
      <PetSelect value={petId} onChange={selectPet} />
      {petId > 0 ? (
        <PetVaccinationsTable key={petId} petId={petId} />
      ) : (
        <EmptyState
          icon={Syringe}
          mascot="cat-happy"
          title={t('vaccinations.selectPet.title')}
          description={t('vaccinations.selectPet.description')}
        />
      )}
    </div>
  );
}
