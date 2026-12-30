import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { ErrorState } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import { DataTableEmptyState } from './DataTableEmptyState';
import { DataTableSkeleton } from './DataTableSkeleton';
import type { DataTableAlign, DataTableColumn, DataTableSort } from './types';

const ALIGN_CLASS: Record<DataTableAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

interface DataTableProps<TData> {
  columns: DataTableColumn<TData>[];
  data: TData[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyState: ReactNode;
  /** True when the current filters/search produced no matches. */
  noResults?: boolean;
  onClearFilters?: () => void;
  sort?: DataTableSort;
  onToggleSort?: (sortKey: string) => void;
  columnVisibility?: VisibilityState;
  onColumnVisibilityChange?: (visibility: VisibilityState) => void;
  getRowId?: (row: TData) => string;
  renderMobileCard?: (row: TData) => ReactNode;
}

/**
 * Shared table renderer on top of TanStack Table (headless): server
 * sorting toggles, column visibility and resizing, Vetyx styling,
 * skeleton/empty/no-results/error states and a mobile card fallback.
 */
export function DataTable<TData>({
  columns,
  data,
  loading,
  error,
  onRetry,
  emptyState,
  noResults,
  onClearFilters,
  sort,
  onToggleSort,
  columnVisibility,
  onColumnVisibilityChange,
  getRowId,
  renderMobileCard,
}: DataTableProps<TData>) {
  const { t } = useI18n();
  const [internalVisibility, setInternalVisibility] = useState<VisibilityState>({});
  const visibility = columnVisibility ?? internalVisibility;
  const setVisibility = onColumnVisibilityChange ?? setInternalVisibility;

  const table = useReactTable({
    data,
    columns,
    state: { columnVisibility: visibility },
    onColumnVisibilityChange: (updater) =>
      setVisibility(typeof updater === 'function' ? updater(visibility) : updater),
    enableColumnResizing: true,
    columnResizeMode: 'onChange',
    defaultColumn: { size: 160, minSize: 80, maxSize: 520 },
    getCoreRowModel: getCoreRowModel(),
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    manualSorting: true,
  });

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (loading) {
    return <DataTableSkeleton columns={Math.max(table.getVisibleLeafColumns().length, 1)} />;
  }

  if (data.length === 0) {
    if (noResults && onClearFilters) {
      return (
        <DataTableEmptyState
          mascot="pashu-thinking"
          title={t('dataTable.noResults.title')}
          description={t('dataTable.noResults.description')}
        >
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            {t('dataTable.noResults.clear')}
          </Button>
        </DataTableEmptyState>
      );
    }
    return <>{emptyState}</>;
  }

  const renderedTable = (
    <Table style={{ width: table.getTotalSize(), tableLayout: 'fixed' }}>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id} className="hover:bg-transparent">
            {headerGroup.headers.map((header) => {
              const meta = header.column.columnDef.meta;
              const align = meta?.align ?? 'left';
              const sortKey = meta?.sortKey ?? header.column.id;
              const sortable = Boolean(meta?.sortable && onToggleSort);
              const isSorted = sort?.sortBy === sortKey;
              const SortIcon = isSorted
                ? sort?.sortDirection === 'desc'
                  ? ArrowDown
                  : ArrowUp
                : ChevronsUpDown;
              const label = meta?.label ?? header.column.id;

              return (
                <TableHead
                  key={header.id}
                  style={{ width: header.getSize() }}
                  aria-sort={
                    isSorted ? (sort?.sortDirection === 'desc' ? 'descending' : 'ascending') : undefined
                  }
                  className={cn(
                    'group relative h-11 px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase select-none',
                    ALIGN_CLASS[align],
                    meta?.headerClassName,
                  )}
                >
                  {header.isPlaceholder ? null : sortable ? (
                    <button
                      type="button"
                      onClick={() => onToggleSort?.(sortKey)}
                      className={cn(
                        'inline-flex items-center gap-1.5 transition-colors hover:text-foreground',
                        isSorted && 'text-foreground',
                      )}
                    >
                      {label}
                      <SortIcon
                        className={cn(
                          'size-3.5',
                          isSorted ? 'opacity-100' : 'opacity-40 group-hover:opacity-100',
                        )}
                      />
                    </button>
                  ) : (
                    label
                  )}
                  {header.column.getCanResize() && (
                    <span
                      onMouseDown={header.getResizeHandler()}
                      onTouchStart={header.getResizeHandler()}
                      onClick={(event) => event.stopPropagation()}
                      aria-hidden="true"
                      className={cn(
                        'absolute top-0 right-0 h-full w-1 cursor-col-resize touch-none bg-border opacity-0 transition-opacity select-none hover:opacity-100 group-hover:opacity-60',
                        header.column.getIsResizing() && 'bg-primary opacity-100',
                      )}
                    />
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => {
              const meta = cell.column.columnDef.meta;
              const align = meta?.align ?? 'left';
              return (
                <TableCell
                  key={cell.id}
                  className={cn('px-3 py-2.5 align-middle text-sm', ALIGN_CLASS[align], meta?.cellClassName)}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  if (renderMobileCard) {
    return (
      <>
        <div className="flex flex-col gap-3 md:hidden">
          {data.map((row, index) => (
            <div key={getRowId ? getRowId(row) : index}>{renderMobileCard(row)}</div>
          ))}
        </div>
        <div className="hidden md:block">{renderedTable}</div>
      </>
    );
  }

  return renderedTable;
}
