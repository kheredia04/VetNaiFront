import { Eye, Plus, Trash2, Users } from 'lucide-react';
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
import { usePermissions } from '@/hooks/usePermissions';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import '../i18n';
import { useClientsTable, useDeleteClient } from '../hooks/useClients';
import type { PetOwner } from '../types/client.types';

function formatDate(value: string | null): string {
  return value ? value.slice(0, 10) : '—';
}

/** Clients list on the shared DataTable (server search, sort, filters and pagination). */
export function ClientsPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { hasAnyRole } = usePermissions();
  const canDelete = hasAnyRole(['super_admin', 'admin', 'staff']);

  const table = useDataTableState();
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('clients');
  const [deleteTarget, setDeleteTarget] = useState<PetOwner | null>(null);

  const { data, isPending, error, refetch } = useClientsTable({
    page: table.page,
    perPage: table.perPage,
    search: table.search.trim() || undefined,
    sortBy: table.sort.sortBy,
    sortDirection: table.sort.sortDirection,
    filters: table.filters,
  });
  const deleteClient = useDeleteClient();

  const clients = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const buildActions = useCallback(
    (client: PetOwner): DataTableAction[] => {
      const actions: DataTableAction[] = [
        {
          id: 'view',
          label: t('clients.table.viewAria', { name: client.name }),
          icon: Eye,
          onSelect: () => navigate(`/clients/${client.id}`),
        },
      ];
      if (canDelete) {
        actions.push({
          id: 'delete',
          label: t('clients.table.deleteAria', { name: client.name }),
          icon: Trash2,
          variant: 'destructive',
          onSelect: () => setDeleteTarget(client),
        });
      }
      return actions;
    },
    [canDelete, navigate, t],
  );

  const columns = useMemo<DataTableColumn<PetOwner>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'name',
        meta: { label: t('clients.field.name'), sortable: true, required: true },
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => navigate(`/clients/${row.original.id}`)}
            className="max-w-52 truncate font-medium hover:text-primary"
          >
            {row.original.name}
          </button>
        ),
      },
      {
        id: 'email',
        accessorKey: 'email',
        meta: { label: t('clients.field.email'), sortable: true },
        cell: ({ row }) => (
          <span className="block max-w-56 truncate">{row.original.email ?? '—'}</span>
        ),
      },
      {
        id: 'phone',
        accessorKey: 'phone',
        meta: { label: t('clients.field.phone') },
        cell: ({ row }) => row.original.phone ?? '—',
      },
      {
        id: 'document_id',
        accessorKey: 'document_id',
        meta: { label: t('clients.field.documentId') },
        cell: ({ row }) => row.original.document_id ?? '—',
      },
      {
        id: 'created_at',
        accessorKey: 'created_at',
        meta: { label: t('clients.field.createdAt'), align: 'center', sortable: true },
        cell: ({ row }) => formatDate(row.original.created_at),
      },
      {
        id: 'actions',
        meta: {
          label: t('clients.table.actions'),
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
  if (table.filters.created_from) {
    chips.push({
      key: 'created_from',
      label: t('clients.filter.createdFromChip', { value: table.filters.created_from }),
      onRemove: () => table.setFilter('created_from', undefined),
    });
  }
  if (table.filters.created_to) {
    chips.push({
      key: 'created_to',
      label: t('clients.filter.createdToChip', { value: table.filters.created_to }),
      onRemove: () => table.setFilter('created_to', undefined),
    });
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const client = deleteTarget;
    setDeleteTarget(null);
    deleteClient.mutate(client.id, {
      onSuccess: () => toast.success(t('clients.toast.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t('clients.title')} description={t('clients.description')}>
        <Button onClick={() => navigate('/clients/new')}>
          <Plus />
          {t('clients.new')}
        </Button>
      </PageHeader>

      <DataTableToolbar
        search={table.search}
        onSearchChange={table.setSearch}
        searchPlaceholder={t('clients.searchPlaceholder')}
      >
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="clients-filter-from">{t('clients.filter.createdFrom')}</Label>
              <Input
                id="clients-filter-from"
                type="date"
                value={table.filters.created_from ?? ''}
                onChange={(event) =>
                  table.setFilter('created_from', event.target.value || undefined)
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="clients-filter-to">{t('clients.filter.createdTo')}</Label>
              <Input
                id="clients-filter-to"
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
        data={clients}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={Users}
            mascot="cat-happy"
            title={t('clients.empty.title')}
            description={t('clients.empty.description')}
          >
            <Button onClick={() => navigate('/clients/new')}>
              <Plus />
              {t('clients.new')}
            </Button>
          </DataTableEmptyState>
        }
        noResults={table.hasActiveFilters}
        onClearFilters={table.clearAll}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(client) => String(client.id)}
        renderMobileCard={(client) => (
          <div className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex min-w-0 flex-col">
              <button
                type="button"
                onClick={() => navigate(`/clients/${client.id}`)}
                className="truncate text-left text-sm font-semibold hover:text-primary"
              >
                {client.name}
              </button>
              <span className="truncate text-xs text-muted-foreground">{client.email ?? '—'}</span>
              <span className="text-xs text-muted-foreground">{client.phone ?? '—'}</span>
            </div>
            <DataTableRowActions actions={buildActions(client)} />
          </div>
        )}
      />

      {!isPending && !error && clients.length > 0 && (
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
            <DialogTitle>{t('clients.table.deleteTitle')}</DialogTitle>
            <DialogDescription>
              {t('clients.table.deleteDescription', { name: deleteTarget?.name ?? '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('clients.table.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              {t('clients.table.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
