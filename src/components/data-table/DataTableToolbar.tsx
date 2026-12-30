import { Search, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { useI18n } from '@/i18n';

interface DataTableToolbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  /** When omitted, the search input is not rendered (endpoints without search). */
  searchPlaceholder?: string;
  /** Filter button, column selector and extra controls. */
  children?: ReactNode;
}

/** Compact table toolbar with debounced search and action slots. */
export function DataTableToolbar({
  search = '',
  onSearchChange,
  searchPlaceholder,
  children,
}: DataTableToolbarProps) {
  const { t } = useI18n();
  const [value, setValue] = useState(search);
  const debounced = useDebounce(value, 300);

  useEffect(() => {
    setValue(search);
  }, [search]);

  useEffect(() => {
    if (onSearchChange && debounced !== search) {
      onSearchChange(debounced);
    }
  }, [debounced, search, onSearchChange]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {searchPlaceholder ? (
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-9 pr-9 pl-9"
          />
          {value !== '' && (
            <button
              type="button"
              aria-label={t('dataTable.search.clear')}
              onClick={() => setValue('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      ) : (
        <div />
      )}
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
