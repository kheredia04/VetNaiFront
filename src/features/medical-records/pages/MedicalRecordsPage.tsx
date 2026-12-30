import { Eye, Plus, Stethoscope, Trash2 } from 'lucide-react';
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
import { MascotNote } from '@/components/shared/MascotNote';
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
import { formatDateTime } from '@/features/appointments/utils/format';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { useDeleteMedicalRecord, usePetMedicalRecords } from '../hooks/useMedicalRecords';
import '../i18n';
import type { MedicalRecord } from '../types/medical-record.types';

/** Clinical history table for one pet, reset when the pet changes. */
function PetMedicalRecordsTable({ petId }: { petId: number }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const table = useDataTableState();
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('medical-records');
  const [deleteTarget, setDeleteTarget] = useState<MedicalRecord | null>(null);

  const { data, isPending, error, refetch } = usePetMedicalRecords(petId, {
    page: table.page,
    perPage: table.perPage,
    search: table.search.trim() || undefined,
    sortBy: table.sort.sortBy,
    sortDirection: table.sort.sortDirection,
    filters: table.filters,
  });
  const deleteRecord = useDeleteMedicalRecord();

  const records = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const buildActions = useCallback(
    (record: MedicalRecord): DataTableAction[] => [
      {
        id: 'view',
        label: t('medicalRecords.table.viewAria', { id: record.id }),
        icon: Eye,
        onSelect: () => navigate(`/medical-records/${record.id}`),
      },
      {
        id: 'delete',
        label: t('medicalRecords.table.deleteAria', { id: record.id }),
        icon: Trash2,
        variant: 'destructive',
        onSelect: () => setDeleteTarget(record),
      },
    ],
    [navigate, t],
  );

  const columns = useMemo<DataTableColumn<MedicalRecord>[]>(
    () => [
      {
        id: 'created_at',
        accessorKey: 'created_at',
        meta: {
          label: t('medicalRecords.table.date'),
          align: 'center',
          sortable: true,
          required: true,
        },
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{formatDateTime(row.original.created_at)}</span>
        ),
      },
      {
        id: 'diagnosis',
        accessorKey: 'diagnosis',
        meta: { label: t('medicalRecords.table.diagnosis') },
        cell: ({ row }) => (
          <span className="block max-w-48 truncate font-medium">
            {row.original.diagnosis ?? '—'}
          </span>
        ),
      },
      {
        id: 'treatment',
        accessorKey: 'treatment',
        meta: { label: t('medicalRecords.table.treatment') },
        cell: ({ row }) => (
          <span className="block max-w-48 truncate">{row.original.treatment ?? '—'}</span>
        ),
      },
      {
        id: 'notes',
        accessorKey: 'notes',
        meta: { label: t('medicalRecords.table.notes') },
        cell: ({ row }) => (
          <span className="block max-w-56 truncate">{row.original.notes ?? '—'}</span>
        ),
      },
      {
        id: 'actions',
        meta: {
          label: t('medicalRecords.table.actions'),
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
  if (table.filters.created_from) {
    chips.push({
      key: 'created_from',
      label: t('medicalRecords.filter.createdFromChip', { value: table.filters.created_from }),
      onRemove: () => table.setFilter('created_from', undefined),
    });
  }
  if (table.filters.created_to) {
    chips.push({
      key: 'created_to',
      label: t('medicalRecords.filter.createdToChip', { value: table.filters.created_to }),
      onRemove: () => table.setFilter('created_to', undefined),
    });
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);
    deleteRecord.mutate(id, {
      onSuccess: () => toast.success(t('medicalRecords.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  return (
    <>
      <DataTableToolbar
        search={table.search}
        onSearchChange={table.setSearch}
        searchPlaceholder={t('medicalRecords.searchPlaceholder')}
      >
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="records-filter-from">{t('medicalRecords.filter.createdFrom')}</Label>
              <Input
                id="records-filter-from"
                type="date"
                value={table.filters.created_from ?? ''}
                onChange={(event) =>
                  table.setFilter('created_from', event.target.value || undefined)
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="records-filter-to">{t('medicalRecords.filter.createdTo')}</Label>
              <Input
                id="records-filter-to"
                type="date"
                value={table.filters.created_to ?? ''}
                onChange={(event) =>
                  table.setFilter('created_to', event.target.value || undefined)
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
        data={records}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={Stethoscope}
            mascot="cat-sleeping"
            title={t('medicalRecords.empty.title')}
            description={t('medicalRecords.empty.description')}
          >
            <Button onClick={() => navigate(`/medical-records/new?petId=${petId}`)}>
              <Plus />
              {t('medicalRecords.newRecord')}
            </Button>
          </DataTableEmptyState>
        }
        noResults={table.hasActiveFilters}
        onClearFilters={table.clearAll}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(record) => String(record.id)}
        renderMobileCard={(record) => (
          <div className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold">
                {record.diagnosis ?? '—'}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {record.treatment ?? '—'}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatDateTime(record.created_at)}
              </span>
            </div>
            <DataTableRowActions actions={buildActions(record)} />
          </div>
        )}
      />

      {!isPending && !error && records.length > 0 && (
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
            <DialogTitle>{t('medicalRecords.table.delete.title')}</DialogTitle>
            <DialogDescription>
              {t('medicalRecords.table.delete.description', { id: deleteTarget?.id ?? '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('medicalRecords.common.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              {t('medicalRecords.common.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Clinical history of one pet, selected in-page. */
export function MedicalRecordsPage() {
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
        title={t('medicalRecords.page.title')}
        description={t('medicalRecords.page.description')}
      >
        <Button
          disabled={petId <= 0}
          onClick={() => navigate(`/medical-records/new?petId=${petId}`)}
        >
          <Plus />
          {t('medicalRecords.newRecord')}
        </Button>
      </PageHeader>
      <PetSelect value={petId} onChange={selectPet} />
      <MascotNote
        pose="cat-writing"
        title={t('medicalRecords.mascot.title')}
        description={t('medicalRecords.mascot.description')}
      />
      {petId > 0 ? (
        <PetMedicalRecordsTable key={petId} petId={petId} />
      ) : (
        <EmptyState
          icon={Stethoscope}
          mascot="cat-happy"
          title={t('medicalRecords.selectPet.title')}
          description={t('medicalRecords.selectPet.description')}
        />
      )}
    </div>
  );
}
