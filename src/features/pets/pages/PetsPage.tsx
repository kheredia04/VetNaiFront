import { Eye, PawPrint, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { MascotNote } from '@/components/shared/MascotNote';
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
import { usePermissions } from '@/hooks/usePermissions';
import { useI18n } from '@/i18n';
import type { TranslationKey } from '@/i18n/translations';
import { SPECIES_OPTIONS } from '@/lib/constants';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import '../i18n';
import { useDeletePet, usePets } from '../hooks/usePets';
import type { Pet, PetSex } from '../types/pet.types';

const SEX_LABEL_KEYS: Record<PetSex, TranslationKey> = {
  male: 'pets.sex.male' as TranslationKey,
  female: 'pets.sex.female' as TranslationKey,
  unknown: 'pets.sex.unknown' as TranslationKey,
};

function speciesLabel(
  speciesId: number,
  t: ReturnType<typeof useI18n>['t'],
): string {
  const species = SPECIES_OPTIONS.find((option) => option.id === speciesId);
  if (!species) {
    return '—';
  }
  const key = `species.${species.code}` as TranslationKey;
  const translated = t(key);
  return translated === key ? species.name : translated;
}

function formatDate(value: string | null): string {
  return value ? value.slice(0, 10) : '—';
}

/** Patients (pets) list built on the shared DataTable system. */
export function PetsPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { hasAnyRole } = usePermissions();
  const canDelete = hasAnyRole(['super_admin', 'admin', 'staff', 'vet']);

  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') ?? '';
  const table = useDataTableState({ initialSearch: urlSearch });
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('pets');
  const [deleteTarget, setDeleteTarget] = useState<Pet | null>(null);

  // Keep the search in sync with the topbar (?search=).
  useEffect(() => {
    if (urlSearch !== table.search) {
      table.setSearch(urlSearch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlSearch]);

  const { data, isPending, error, refetch } = usePets({
    page: table.page,
    perPage: table.perPage,
    search: table.search.trim() || undefined,
    sortBy: table.sort.sortBy,
    sortDirection: table.sort.sortDirection,
    filters: table.filters,
  });
  const deletePet = useDeletePet();

  const pets = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const buildActions = useCallback(
    (pet: Pet): DataTableAction[] => {
      const actions: DataTableAction[] = [
        {
          id: 'view',
          label: t('pets.table.view', { name: pet.name }),
          icon: Eye,
          onSelect: () => navigate(`/pets/${pet.id}`),
        },
      ];
      if (canDelete) {
        actions.push({
          id: 'delete',
          label: t('pets.table.deleteAria', { name: pet.name }),
          icon: Trash2,
          variant: 'destructive',
          onSelect: () => setDeleteTarget(pet),
        });
      }
      return actions;
    },
    [canDelete, navigate, t],
  );

  const columns = useMemo<DataTableColumn<Pet>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'name',
        meta: { label: t('pets.field.name'), sortable: true, required: true },
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => navigate(`/pets/${row.original.id}`)}
            className="max-w-56 truncate font-medium text-foreground transition-colors hover:text-primary"
          >
            {row.original.name}
          </button>
        ),
      },
      {
        id: 'species_id',
        accessorKey: 'species_id',
        meta: { label: t('pets.field.species') },
        cell: ({ row }) => speciesLabel(row.original.species_id, t),
      },
      {
        id: 'breed',
        accessorKey: 'breed',
        meta: { label: t('pets.field.breed'), sortable: true },
        cell: ({ row }) => (
          <span className="block max-w-44 truncate">{row.original.breed ?? '—'}</span>
        ),
      },
      {
        id: 'sex',
        accessorKey: 'sex',
        meta: { label: t('pets.field.sex'), align: 'center' },
        cell: ({ row }) => (
          <Badge variant="outline">{t(SEX_LABEL_KEYS[row.original.sex])}</Badge>
        ),
      },
      {
        id: 'birth_date',
        accessorKey: 'birth_date',
        meta: { label: t('pets.field.birthDate'), align: 'center', sortable: true },
        cell: ({ row }) => formatDate(row.original.birth_date),
      },
      {
        id: 'weight',
        accessorKey: 'weight',
        meta: { label: t('pets.field.weight'), align: 'right', sortable: true },
        cell: ({ row }) =>
          row.original.weight !== null && row.original.weight !== undefined
            ? String(row.original.weight)
            : '—',
      },
      {
        id: 'created_at',
        accessorKey: 'created_at',
        meta: { label: t('pets.field.createdAt'), align: 'center', sortable: true },
        cell: ({ row }) => formatDate(row.original.created_at),
      },
      {
        id: 'actions',
        meta: {
          label: t('pets.table.actions'),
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
  if (table.filters.species_id) {
    chips.push({
      key: 'species_id',
      label: t('pets.filter.speciesChip', {
        value: speciesLabel(Number(table.filters.species_id), t),
      }),
      onRemove: () => table.setFilter('species_id', undefined),
    });
  }
  if (table.filters.sex) {
    chips.push({
      key: 'sex',
      label: t('pets.filter.sexChip', {
        value: t(SEX_LABEL_KEYS[table.filters.sex as PetSex] ?? 'pets.sex.unknown'),
      }),
      onRemove: () => table.setFilter('sex', undefined),
    });
  }
  if (table.filters.sterilized) {
    chips.push({
      key: 'sterilized',
      label: t('pets.filter.sterilizedChip', {
        value:
          table.filters.sterilized === '1'
            ? t('pets.filter.sterilizedYes')
            : t('pets.filter.sterilizedNo'),
      }),
      onRemove: () => table.setFilter('sterilized', undefined),
    });
  }
  if (table.filters.created_from) {
    chips.push({
      key: 'created_from',
      label: t('pets.filter.createdFromChip', { value: table.filters.created_from }),
      onRemove: () => table.setFilter('created_from', undefined),
    });
  }
  if (table.filters.created_to) {
    chips.push({
      key: 'created_to',
      label: t('pets.filter.createdToChip', { value: table.filters.created_to }),
      onRemove: () => table.setFilter('created_to', undefined),
    });
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) {
      return;
    }
    const pet = deleteTarget;
    setDeleteTarget(null);
    deletePet.mutate(pet.id, {
      onSuccess: () => toast.success(t('pets.page.deleted')),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  const renderMobileCard = (pet: Pet) => (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <button
            type="button"
            onClick={() => navigate(`/pets/${pet.id}`)}
            className="truncate text-left text-sm font-semibold hover:text-primary"
          >
            {pet.name}
          </button>
          <span className="truncate text-xs text-muted-foreground">
            {speciesLabel(pet.species_id, t)} · {pet.breed ?? '—'}
          </span>
        </div>
        <DataTableRowActions actions={buildActions(pet)} />
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="outline">{t(SEX_LABEL_KEYS[pet.sex])}</Badge>
        <span>
          {t('pets.field.birthDate')}: {formatDate(pet.birth_date)}
        </span>
        <span>
          {t('pets.field.weight')}:{' '}
          {pet.weight !== null && pet.weight !== undefined ? pet.weight : '—'}
        </span>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t('pets.page.title')} description={t('pets.page.description')}>
        <Button onClick={() => navigate('/pets/new')}>
          <Plus />
          {t('pets.page.new')}
        </Button>
      </PageHeader>

      <MascotNote
        pose="pashu-happy"
        companionPose="cat-happy"
        title={t('pets.page.mascotTitle')}
        description={t('pets.page.mascotDescription')}
      />

      <DataTableToolbar
        search={table.search}
        onSearchChange={table.setSearch}
        searchPlaceholder={t('pets.page.searchPlaceholder')}
      >
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pets-filter-species">{t('pets.field.species')}</Label>
            <Select
              value={table.filters.species_id ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('species_id', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="pets-filter-species" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('pets.filter.allSpecies')}</SelectItem>
                {SPECIES_OPTIONS.map((species) => (
                  <SelectItem key={species.id} value={String(species.id)}>
                    {speciesLabel(species.id, t)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pets-filter-sex">{t('pets.field.sex')}</Label>
            <Select
              value={table.filters.sex ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('sex', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="pets-filter-sex" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('pets.filter.allSexes')}</SelectItem>
                <SelectItem value="male">{t('pets.sex.male')}</SelectItem>
                <SelectItem value="female">{t('pets.sex.female')}</SelectItem>
                <SelectItem value="unknown">{t('pets.sex.unknown')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pets-filter-sterilized">{t('pets.field.sterilized')}</Label>
            <Select
              value={table.filters.sterilized ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('sterilized', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="pets-filter-sterilized" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('pets.filter.all')}</SelectItem>
                <SelectItem value="1">{t('pets.filter.sterilizedYes')}</SelectItem>
                <SelectItem value="0">{t('pets.filter.sterilizedNo')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pets-filter-created-from">{t('pets.filter.createdFrom')}</Label>
              <Input
                id="pets-filter-created-from"
                type="date"
                value={table.filters.created_from ?? ''}
                onChange={(event) =>
                  table.setFilter('created_from', event.target.value || undefined)
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pets-filter-created-to">{t('pets.filter.createdTo')}</Label>
              <Input
                id="pets-filter-created-to"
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
        data={pets}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={PawPrint}
            mascot="pashu-thinking"
            title={t('pets.page.emptyTitle')}
            description={t('pets.page.emptyDescription')}
          >
            <Button onClick={() => navigate('/pets/new')}>
              <Plus />
              {t('pets.page.new')}
            </Button>
          </DataTableEmptyState>
        }
        noResults={table.hasActiveFilters}
        onClearFilters={table.clearAll}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(pet) => String(pet.id)}
        renderMobileCard={renderMobileCard}
      />

      {!isPending && !error && pets.length > 0 && (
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
            <DialogTitle>{t('pets.delete.title')}</DialogTitle>
            <DialogDescription>
              {t('pets.delete.description', { name: deleteTarget?.name ?? '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('pets.delete.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              {t('pets.delete.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
