import { Building2, Eye, Plus, Trash2 } from 'lucide-react';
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
import { usePermissions } from '@/hooks/usePermissions';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import '../i18n';
import { useClinicsTable, useDeleteClinic } from '../hooks/useClinics';
import type { Clinic } from '../types/clinic.types';

function formatDate(value: string | null): string {
  return value ? value.slice(0, 10) : '—';
}

/** Clinics list on the shared DataTable (profile-scoped by the backend). */
export function ClinicsPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { hasAnyRole } = usePermissions();
  const canDelete = hasAnyRole(['super_admin', 'admin', 'staff', 'owner']);

  const table = useDataTableState();
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('clinics');
  const [deleteTarget, setDeleteTarget] = useState<Clinic | null>(null);

  const { data, isPending, error, refetch } = useClinicsTable({
    page: table.page,
    perPage: table.perPage,
    search: table.search.trim() || undefined,
    sortBy: table.sort.sortBy,
    sortDirection: table.sort.sortDirection,
    filters: table.filters,
  });
  const deleteClinic = useDeleteClinic();

  const clinics = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const buildActions = useCallback(
    (clinic: Clinic): DataTableAction[] => {
      const actions: DataTableAction[] = [
        {
          id: 'view',
          label: t('clinics.table.viewAria', { name: clinic.name }),
          icon: Eye,
          onSelect: () => navigate(`/clinics/${clinic.id}`),
        },
      ];
      if (canDelete) {
        actions.push({
          id: 'delete',
          label: t('clinics.table.deleteAria', { name: clinic.name }),
          icon: Trash2,
          variant: 'destructive',
          onSelect: () => setDeleteTarget(clinic),
        });
      }
      return actions;
    },
    [canDelete, navigate, t],
  );

  const columns = useMemo<DataTableColumn<Clinic>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'name',
        meta: { label: t('clinics.field.name'), sortable: true, required: true },
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => navigate(`/clinics/${row.original.id}`)}
            className="max-w-52 truncate font-medium hover:text-primary"
          >
            {row.original.name}
          </button>
        ),
      },
      {
        id: 'domain',
        accessorKey: 'domain',
        meta: { label: t('clinics.field.domain'), sortable: true },
        cell: ({ row }) => (
          <span className="block max-w-56 truncate">{row.original.domain}</span>
        ),
      },
      {
        id: 'owner_id',
        accessorKey: 'owner_id',
        meta: { label: t('clinics.field.ownerId'), align: 'center' },
        cell: ({ row }) => `#${row.original.owner_id}`,
      },
      {
        id: 'status',
        accessorKey: 'status',
        meta: { label: t('clinics.field.status'), align: 'center' },
        cell: ({ row }) => (
          <Badge variant={row.original.status ? 'success' : 'secondary'}>
            {row.original.status ? t('clinics.status.active') : t('clinics.status.inactive')}
          </Badge>
        ),
      },
      {
        id: 'created_at',
        accessorKey: 'created_at',
        meta: { label: t('clinics.field.created'), align: 'center', sortable: true },
        cell: ({ row }) => formatDate(row.original.created_at),
      },
      {
        id: 'actions',
        meta: {
          label: t('clinics.table.actions'),
          align: 'right',
          required: true,
          headerClassName: 'w-24',
        },
        enableResizing: false,
        cell: ({ row }) => <DataTableRowActions actions={buildActions(row.original)} />,
      },
    ],
    [buildActions, navigate, t],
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
      label: t('clinics.filter.statusChip', {
        value:
          table.filters.status === '1' ? t('clinics.status.active') : t('clinics.status.inactive'),
      }),
      onRemove: () => table.setFilter('status', undefined),
    });
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const clinic = deleteTarget;
    setDeleteTarget(null);
    deleteClinic.mutate(clinic.id, {
      onSuccess: () => toast.success(t('clinics.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t('clinics.title')} description={t('clinics.description')}>
        <Button onClick={() => navigate('/clinics/new')}>
          <Plus />
          {t('clinics.new')}
        </Button>
      </PageHeader>

      <DataTableToolbar
        search={table.search}
        onSearchChange={table.setSearch}
        searchPlaceholder={t('clinics.searchPlaceholder')}
      >
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="clinics-filter-status">{t('clinics.field.status')}</Label>
            <Select
              value={table.filters.status ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('status', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="clinics-filter-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('clinics.filter.allStatuses')}</SelectItem>
                <SelectItem value="1">{t('clinics.status.active')}</SelectItem>
                <SelectItem value="0">{t('clinics.status.inactive')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </DataTableFilters>
        <DataTableColumnVisibility columns={visibilityColumns} onToggle={toggleColumn} />
      </DataTableToolbar>

      <DataTableFilterChips chips={chips} onClearAll={table.clearFilters} />

      <DataTable
        columns={columns}
        data={clinics}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={Building2}
            mascot="pashu-thinking"
            title={t('clinics.empty.title')}
            description={t('clinics.empty.description')}
          >
            <Button onClick={() => navigate('/clinics/new')}>
              <Plus />
              {t('clinics.new')}
            </Button>
          </DataTableEmptyState>
        }
        noResults={table.hasActiveFilters}
        onClearFilters={table.clearAll}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(clinic) => String(clinic.id)}
        renderMobileCard={(clinic) => (
          <div className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex min-w-0 flex-col">
              <button
                type="button"
                onClick={() => navigate(`/clinics/${clinic.id}`)}
                className="truncate text-left text-sm font-semibold hover:text-primary"
              >
                {clinic.name}
              </button>
              <span className="truncate text-xs text-muted-foreground">{clinic.domain}</span>
              <Badge variant={clinic.status ? 'success' : 'secondary'} className="mt-1 w-fit">
                {clinic.status ? t('clinics.status.active') : t('clinics.status.inactive')}
              </Badge>
            </div>
            <DataTableRowActions actions={buildActions(clinic)} />
          </div>
        )}
      />

      {!isPending && !error && clinics.length > 0 && (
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
            <DialogTitle>{t('clinics.table.deleteTitle')}</DialogTitle>
            <DialogDescription>
              {t('clinics.table.deleteDescription', { name: deleteTarget?.name ?? '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('clinics.table.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              {t('clinics.table.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
