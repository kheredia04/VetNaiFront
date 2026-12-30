import { Check, Columns3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

export interface ColumnVisibilityOption {
  id: string;
  label: string;
  required?: boolean;
  visible: boolean;
}

/** Column visibility selector; required columns cannot be hidden. */
export function DataTableColumnVisibility({
  columns,
  onToggle,
}: {
  columns: ColumnVisibilityOption[];
  onToggle: (id: string) => void;
}) {
  const { t } = useI18n();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Columns3 className="size-4" />
          {t('dataTable.columns.button')}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>{t('dataTable.columns.title')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {columns.map((column) => (
          <DropdownMenuItem
            key={column.id}
            disabled={column.required}
            className="flex cursor-pointer items-center gap-2"
            onSelect={(event) => {
              event.preventDefault();
              if (!column.required) {
                onToggle(column.id);
              }
            }}
          >
            <span
              className={cn(
                'flex size-4 items-center justify-center rounded border',
                column.visible
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border',
              )}
            >
              {column.visible && <Check className="size-3" />}
            </span>
            <span className="truncate">{column.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
