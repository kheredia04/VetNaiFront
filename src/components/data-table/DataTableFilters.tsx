import { SlidersHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useI18n } from '@/i18n';

interface DataTableFiltersProps {
  activeCount?: number;
  onClear?: () => void;
  children: ReactNode;
}

/** Filter button + popover panel with the module-specific filter fields. */
export function DataTableFilters({ activeCount = 0, onClear, children }: DataTableFiltersProps) {
  const { t } = useI18n();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <SlidersHorizontal className="size-4" />
          {t('dataTable.filters.button')}
          {activeCount > 0 && (
            <Badge variant="secondary" className="rounded-full px-1.5">
              {activeCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <div className="flex flex-col gap-3">{children}</div>
        {onClear && activeCount > 0 && (
          <div className="border-t pt-3">
            <Button variant="ghost" size="sm" onClick={onClear}>
              {t('dataTable.filters.clear')}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
