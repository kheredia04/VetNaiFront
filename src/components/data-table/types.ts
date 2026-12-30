import type { ColumnDef, RowData } from '@tanstack/react-table';
import type { LucideIcon } from 'lucide-react';

export type DataTableAlign = 'left' | 'center' | 'right';

export interface DataTableColumnMeta {
  /** Already localized header label. */
  label?: string;
  align?: DataTableAlign;
  /** Required columns cannot be hidden from the column selector. */
  required?: boolean;
  /** Header toggles server-side sorting for this column. */
  sortable?: boolean;
  /** Server sort field (defaults to the column id). */
  sortKey?: string;
  headerClassName?: string;
  cellClassName?: string;
}

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    label?: string;
    align?: DataTableAlign;
    required?: boolean;
    sortable?: boolean;
    sortKey?: string;
    headerClassName?: string;
    cellClassName?: string;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataTableColumn<TData> = ColumnDef<TData, any>;

export interface DataTableSort {
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface DataTableAction {
  id: string;
  label: string;
  icon?: LucideIcon;
  onSelect: () => void;
  variant?: 'default' | 'destructive';
  disabled?: boolean;
}

export interface DataTableFilterChipItem {
  key: string;
  label: string;
  onRemove: () => void;
}
