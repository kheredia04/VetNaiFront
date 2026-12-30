import { MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useI18n } from '@/i18n';
import type { DataTableAction } from './types';

/**
 * Consistent row actions: up to two primary actions as icon buttons with
 * tooltips; secondary actions collapse into a three-dots menu.
 */
export function DataTableRowActions({ actions }: { actions: DataTableAction[] }) {
  const { t } = useI18n();
  const direct = actions.slice(0, 2);
  const overflow = actions.slice(2);

  return (
    <TooltipProvider>
      <div className="flex items-center justify-end gap-1">
        {direct.map((action) => {
          const Icon = action.icon;
          return (
            <Tooltip key={action.id}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className={action.variant === 'destructive' ? 'text-destructive hover:text-destructive' : undefined}
                  aria-label={action.label}
                  disabled={action.disabled}
                  onClick={action.onSelect}
                >
                  {Icon ? <Icon /> : action.label}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{action.label}</TooltipContent>
            </Tooltip>
          );
        })}
        {overflow.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t('dataTable.actions.more')}
                title={t('dataTable.actions.more')}
              >
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {overflow.map((action) => {
                const Icon = action.icon;
                return (
                  <DropdownMenuItem
                    key={action.id}
                    disabled={action.disabled}
                    onSelect={action.onSelect}
                    className={
                      action.variant === 'destructive' ? 'text-destructive focus:text-destructive' : undefined
                    }
                  >
                    {Icon && <Icon className="size-4" />}
                    {action.label}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </TooltipProvider>
  );
}
