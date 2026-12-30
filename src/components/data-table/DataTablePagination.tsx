import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useI18n } from '@/i18n';
import { getPageNumbers, getVisibleRange } from './utils';

export const DATA_TABLE_PAGE_SIZES = [15, 50, 100];

interface DataTablePaginationProps {
  page: number;
  perPage: number;
  total: number;
  lastPage: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
}

/** Range summary, page-size selector and numbered navigation. */
export function DataTablePagination({
  page,
  perPage,
  total,
  lastPage,
  onPageChange,
  onPerPageChange,
}: DataTablePaginationProps) {
  const { t } = useI18n();
  const safeLast = Math.max(lastPage, 1);
  const current = Math.min(page, safeLast);
  const { from, to } = getVisibleRange(current, perPage, total);
  const pages = getPageNumbers(current, safeLast);

  return (
    <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground sm:text-sm">
        <span>{t('dataTable.pagination.range', { from, to, total })}</span>
        <Select value={String(perPage)} onValueChange={(value) => onPerPageChange(Number(value))}>
          <SelectTrigger className="h-8 w-36" aria-label={t('dataTable.pagination.perPage', { count: perPage })}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DATA_TABLE_PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {t('dataTable.pagination.perPage', { count: size })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          className="hidden sm:inline-flex"
          disabled={current <= 1}
          onClick={() => onPageChange(1)}
          aria-label={t('dataTable.pagination.first')}
        >
          <ChevronsLeft />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-1"
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
        >
          <ChevronLeft />
          <span className="hidden sm:inline">{t('dataTable.pagination.previous')}</span>
        </Button>

        <div className="hidden items-center gap-1 md:flex">
          {pages.map((item, index) =>
            item === 'ellipsis' ? (
              <span key={`ellipsis-${index}`} className="px-1 text-xs text-muted-foreground">
                …
              </span>
            ) : (
              <Button
                key={item}
                variant={item === current ? 'default' : 'outline'}
                size="icon-sm"
                onClick={() => onPageChange(item)}
                aria-current={item === current ? 'page' : undefined}
              >
                {item}
              </Button>
            ),
          )}
        </div>
        <span className="px-2 text-xs text-muted-foreground md:hidden">
          {current} / {safeLast}
        </span>

        <Button
          variant="outline"
          size="sm"
          className="gap-1"
          disabled={current >= safeLast}
          onClick={() => onPageChange(current + 1)}
        >
          <span className="hidden sm:inline">{t('dataTable.pagination.next')}</span>
          <ChevronRight />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          className="hidden sm:inline-flex"
          disabled={current >= safeLast}
          onClick={() => onPageChange(safeLast)}
          aria-label={t('dataTable.pagination.last')}
        >
          <ChevronsRight />
        </Button>
      </div>
    </div>
  );
}
