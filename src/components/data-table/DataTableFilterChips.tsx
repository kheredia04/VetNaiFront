import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import type { DataTableFilterChipItem } from './types';

interface DataTableFilterChipsProps {
  chips: DataTableFilterChipItem[];
  onClearAll?: () => void;
}

/** Active filter chips with individual remove and clear-all actions. */
export function DataTableFilterChips({ chips, onClearAll }: DataTableFilterChipsProps) {
  const { t } = useI18n();

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex items-center gap-1 rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs"
        >
          {chip.label}
          <button
            type="button"
            aria-label={`${t('dataTable.filters.clear')}: ${chip.label}`}
            onClick={chip.onRemove}
            className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      {onClearAll && chips.length > 1 && (
        <Button variant="ghost" size="xs" onClick={onClearAll}>
          {t('dataTable.filters.clear')}
        </Button>
      )}
    </div>
  );
}
