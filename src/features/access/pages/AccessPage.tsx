import { Pencil, ShieldCheck, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
import { useI18n } from '@/i18n';
import type { TranslationKey } from '@/i18n/translations';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import '../i18n';
import {
  useAccessOverview,
  useAccessUsers,
  useUpdateRolePermissions,
  useUpdateUserAccess,
} from '../hooks/useAccess';
import type { AccessOverview, AccessRole, AccessUser } from '../types/access.types';

type Tab = 'roles' | 'users';

function menuLabel(
  permission: string,
  t: ReturnType<typeof useI18n>['t'],
): string {
  return t(permission.replace('menu.', 'nav.') as TranslationKey);
}

function roleLabel(role: string, t: ReturnType<typeof useI18n>['t']): string {
  const key = `role.${role}` as TranslationKey;
  const translated = t(key);
  return translated !== key ? translated : role;
}

/** Menu permissions matrix per role. */
function RolesPanel({ overview }: { overview: AccessOverview }) {
  const { t } = useI18n();
  const updateRole = useUpdateRolePermissions();
  const [matrix, setMatrix] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const next: Record<string, string[]> = {};
    overview.roles.forEach((role) => {
      next[role.name] = role.permissions;
    });
    setMatrix(next);
  }, [overview]);

  const isDirty = (role: AccessRole) => {
    const current = matrix[role.name] ?? [];
    return (
      current.length !== role.permissions.length ||
      current.some((permission) => !role.permissions.includes(permission))
    );
  };

  const toggle = (role: AccessRole, permission: string) => {
    setMatrix((previous) => {
      const current = previous[role.name] ?? [];
      const next = current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission];
      return { ...previous, [role.name]: next };
    });
  };

  const save = (role: AccessRole) => {
    const permissions = overview.catalog.filter((permission) =>
      (matrix[role.name] ?? []).includes(permission),
    );
    updateRole.mutate(
      { role: role.name, permissions, clinicId: overview.clinic?.id ?? null },
      {
        onSuccess: () => toast.success(t('access.roles.saved')),
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-semibold">{t('access.roles.title')}</h2>
        <p className="text-xs text-muted-foreground">{t('access.roles.hint')}</p>
        {overview.clinic && (
          <p className="text-xs text-muted-foreground">
            {t('access.roles.clinicHint', { clinic: overview.clinic.name })}
          </p>
        )}
        {!overview.can_manage_roles && (
          <p className="text-xs text-muted-foreground">{t('access.roles.readOnly')}</p>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {overview.roles.map((role) => {
          const selected = matrix[role.name] ?? [];
          const editable = role.editable && overview.can_manage_roles;
          const disabled = !editable || role.full_access;
          return (
            <section key={role.name} className="rounded-xl border bg-card p-4 shadow-xs">
              <header className="mb-3 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold">{roleLabel(role.name, t)}</h3>
                  {role.full_access && (
                    <Badge variant="secondary">{t('access.roles.locked')}</Badge>
                  )}
                  {role.customized && (
                    <Badge variant="outline">{t('access.roles.customized')}</Badge>
                  )}
                </div>
                {editable && (
                  <Button
                    size="sm"
                    disabled={!isDirty(role) || updateRole.isPending}
                    onClick={() => save(role)}
                  >
                    {t('access.roles.save')}
                  </Button>
                )}
              </header>
              <div className="grid gap-2 sm:grid-cols-2">
                {overview.catalog.map((permission) => (
                  <label
                    key={permission}
                    className="flex items-center gap-2 text-sm text-foreground/90"
                  >
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={selected.includes(permission)}
                      disabled={disabled}
                      onChange={() => toggle(role, permission)}
                    />
                    <span className="truncate">{menuLabel(permission, t)}</span>
                  </label>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Users listing with per-user role and direct menu permissions. */
function UsersPanel({ overview }: { overview: AccessOverview }) {
  const { t } = useI18n();
  const table = useDataTableState();
  const { visibility, setVisibility, toggleColumn } = useColumnVisibility('access-users');
  const [editTarget, setEditTarget] = useState<AccessUser | null>(null);
  const [editRole, setEditRole] = useState<string>('');
  const [editPermissions, setEditPermissions] = useState<string[]>([]);

  const { data, isPending, error, refetch } = useAccessUsers({
    page: table.page,
    perPage: table.perPage,
    search: table.search.trim() || undefined,
    filters: table.filters,
  });
  const updateUser = useUpdateUserAccess();

  const users = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const openEdit = (user: AccessUser) => {
    setEditTarget(user);
    setEditRole(user.role ?? overview.assignable_roles[0] ?? 'staff');
    setEditPermissions(user.direct_permissions);
  };

  const togglePermission = (permission: string) => {
    setEditPermissions((previous) =>
      previous.includes(permission)
        ? previous.filter((item) => item !== permission)
        : [...previous, permission],
    );
  };

  const saveEdit = () => {
    if (!editTarget) return;
    const permissions = overview.catalog.filter((permission) =>
      editPermissions.includes(permission),
    );
    updateUser.mutate(
      { id: editTarget.id, payload: { role: editRole, permissions } },
      {
        onSuccess: () => {
          toast.success(t('access.users.saved'));
          setEditTarget(null);
        },
        onError: (saveError) => toast.error(getApiError(saveError).message),
      },
    );
  };

  const columns = useMemo<DataTableColumn<AccessUser>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'name',
        meta: { label: t('access.users.field.user'), sortable: true, required: true },
        cell: ({ row }) => (
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{row.original.name}</span>
            <span className="truncate text-xs text-muted-foreground">
              {row.original.email}
            </span>
          </div>
        ),
      },
      {
        id: 'clinic',
        meta: { label: t('access.users.field.clinic') },
        cell: ({ row }) => (
          <span className="block max-w-48 truncate">{row.original.clinic?.name ?? '—'}</span>
        ),
      },
      {
        id: 'role',
        accessorKey: 'role',
        meta: { label: t('access.users.field.role'), align: 'center' },
        cell: ({ row }) =>
          row.original.role ? (
            <Badge variant="secondary">{roleLabel(row.original.role, t)}</Badge>
          ) : (
            '—'
          ),
      },
      {
        id: 'permissions',
        meta: { label: t('access.users.field.permissions'), align: 'center' },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-sm">
            {row.original.menu_permissions.length}/{overview.catalog.length}
          </span>
        ),
      },
      {
        id: 'actions',
        meta: {
          label: t('access.users.field.role'),
          align: 'right',
          required: true,
          headerClassName: 'w-24',
        },
        enableResizing: false,
        cell: ({ row }) => (
          <DataTableRowActions
            actions={[
              {
                id: 'edit',
                label: t('access.users.actions.edit', { name: row.original.name }),
                icon: Pencil,
                disabled: !row.original.editable,
                onSelect: () => openEdit(row.original),
              },
            ]}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [overview.catalog.length, t],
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
  if (table.filters.role) {
    chips.push({
      key: 'role',
      label: t('access.users.filter.roleChip', {
        value: roleLabel(table.filters.role, t),
      }),
      onRemove: () => table.setFilter('role', undefined),
    });
  }

  return (
    <>
      <DataTableToolbar
        search={table.search}
        onSearchChange={table.setSearch}
        searchPlaceholder={t('access.users.searchPlaceholder')}
      >
        <DataTableFilters activeCount={table.activeFilterCount} onClear={table.clearFilters}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="access-filter-role">{t('access.users.filter.role')}</Label>
            <Select
              value={table.filters.role ?? 'all'}
              onValueChange={(value) =>
                table.setFilter('role', value === 'all' ? undefined : value)
              }
            >
              <SelectTrigger id="access-filter-role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('access.users.filter.allRoles')}</SelectItem>
                {overview.roles.map((role) => (
                  <SelectItem key={role.name} value={role.name}>
                    {roleLabel(role.name, t)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </DataTableFilters>
        <DataTableColumnVisibility columns={visibilityColumns} onToggle={toggleColumn} />
      </DataTableToolbar>

      <DataTableFilterChips chips={chips} onClearAll={table.clearFilters} />

      <DataTable
        columns={columns}
        data={users}
        loading={isPending}
        error={error ? getApiError(error).message : null}
        onRetry={() => void refetch()}
        emptyState={
          <DataTableEmptyState
            icon={Users}
            mascot="cat-sleeping"
            title={t('access.users.empty.title')}
            description={t('access.users.empty.description')}
          />
        }
        noResults={table.hasActiveFilters}
        onClearFilters={table.clearAll}
        sort={table.sort}
        onToggleSort={table.toggleSort}
        columnVisibility={visibility}
        onColumnVisibilityChange={setVisibility}
        getRowId={(user) => String(user.id)}
        renderMobileCard={(user) => (
          <div className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold">{user.name}</span>
              <span className="truncate text-xs text-muted-foreground">{user.email}</span>
              <span className="truncate text-xs text-muted-foreground">
                {user.clinic?.name ?? '—'}
              </span>
              {user.role && (
                <Badge variant="secondary" className="mt-1 w-fit">
                  {roleLabel(user.role, t)}
                </Badge>
              )}
            </div>
            <DataTableRowActions
              actions={[
                {
                  id: 'edit',
                  label: t('access.users.actions.edit', { name: user.name }),
                  icon: Pencil,
                  disabled: !user.editable,
                  onSelect: () => openEdit(user),
                },
              ]}
            />
          </div>
        )}
      />

      {!isPending && !error && users.length > 0 && (
        <DataTablePagination
          page={table.page}
          perPage={table.perPage}
          total={total}
          lastPage={lastPage}
          onPageChange={table.setPage}
          onPerPageChange={table.setPerPage}
        />
      )}

      <Dialog open={!!editTarget} onOpenChange={(open) => !open && setEditTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('access.users.edit.title')}</DialogTitle>
            <DialogDescription>
              {t('access.users.edit.description', { name: editTarget?.name ?? '' })}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="access-edit-role">{t('access.users.edit.role')}</Label>
              <Select value={editRole} onValueChange={setEditRole}>
                <SelectTrigger id="access-edit-role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {overview.assignable_roles.map((role) => (
                    <SelectItem key={role} value={role}>
                      {roleLabel(role, t)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">
                {t('access.users.edit.directPermissions')}
              </span>
              <div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {overview.catalog.map((permission) => (
                  <label
                    key={permission}
                    className="flex items-center gap-2 text-sm text-foreground/90"
                  >
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={editPermissions.includes(permission)}
                      onChange={() => togglePermission(permission)}
                    />
                    <span className="truncate">{menuLabel(permission, t)}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{t('access.users.edit.hint')}</p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTarget(null)}>
              {t('access.users.edit.cancel')}
            </Button>
            <Button disabled={updateUser.isPending} onClick={saveEdit}>
              {t('access.users.edit.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Access screen: role menu permissions matrix and user access management. */
export function AccessPage() {
  const { t } = useI18n();
  const [selectedClinicId, setSelectedClinicId] = useState<number | null | undefined>(undefined);
  const { data: overview, isPending, error, refetch } = useAccessOverview(selectedClinicId);
  const [tab, setTab] = useState<Tab | null>(null);

  const canManageRoles = overview?.can_manage_roles ?? false;
  const activeTab: Tab = tab ?? (canManageRoles ? 'roles' : 'users');
  const tabs: Tab[] = canManageRoles ? ['roles', 'users'] : ['users'];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t('access.title')} description={t('access.description')}>
        <ShieldCheck className="hidden size-8 text-primary sm:block" aria-hidden="true" />
      </PageHeader>

      {isPending ? (
        <div className="flex flex-col gap-3">
          <div className="h-24 w-full animate-pulse rounded-xl border bg-muted/40" />
          <div className="h-24 w-full animate-pulse rounded-xl border bg-muted/40" />
        </div>
      ) : error || !overview ? (
        <div className="flex flex-col items-start gap-2 rounded-xl border bg-card p-4">
          <p className="text-sm text-destructive">
            {error ? getApiError(error).message : t('access.users.empty.description')}
          </p>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            {t('common.retry')}
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((item) => (
              <Button
                key={item}
                size="sm"
                variant={activeTab === item ? 'default' : 'outline'}
                onClick={() => setTab(item)}
              >
                {item === 'roles' ? t('access.tabs.roles') : t('access.tabs.users')}
              </Button>
            ))}
          </div>

          {activeTab === 'roles' && (
            <div className="flex flex-col gap-1.5 sm:max-w-xs">
              <Label htmlFor="access-clinic-scope">{t('access.roles.clinic')}</Label>
              <Select
                value={overview.clinic ? String(overview.clinic.id) : 'global'}
                onValueChange={(value) =>
                  setSelectedClinicId(value === 'global' ? null : Number(value))
                }
              >
                <SelectTrigger id="access-clinic-scope" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {overview.can_edit_global_roles && (
                    <SelectItem value="global">{t('access.roles.globalScope')}</SelectItem>
                  )}
                  {overview.clinics.map((clinic) => (
                    <SelectItem key={clinic.id} value={String(clinic.id)}>
                      {clinic.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {activeTab === 'roles' ? (
            <RolesPanel overview={overview} />
          ) : (
            <UsersPanel overview={overview} />
          )}
        </>
      )}
    </div>
  );
}
