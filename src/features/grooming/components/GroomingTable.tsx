import { Eye, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useI18n } from '@/i18n';
import type { GroomingService } from '../types/grooming.types';
import '../i18n';

/** "2026-03-10" -> "2026-03-10"; null/undefined -> "—". */
function formatDate(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : '—';
}

/** Decimal price ("25.50" or 25.5) -> "25.50"; missing -> "—". */
function formatPrice(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  const numeric = Number(value);
  return Number.isNaN(numeric) ? String(value) : numeric.toFixed(2);
}

function DeleteGroomingDialog({
  service,
  onDelete,
}: {
  service: GroomingService;
  onDelete?: (serviceId: number, petId: number) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive"
          aria-label={t('grooming.table.deleteAria', { id: service.id })}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('grooming.delete.title')}</DialogTitle>
          <DialogDescription>
            {t('grooming.table.deleteDescription', { id: service.id })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('grooming.delete.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onDelete?.(service.id, service.pet_id);
            }}
          >
            {t('grooming.delete.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface GroomingTableProps {
  services: GroomingService[];
  loading?: boolean;
  onDelete?: (serviceId: number, petId: number) => void;
}

/** Grooming service entries of one pet with row actions. */
export function GroomingTable({ services, loading, onDelete }: GroomingTableProps) {
  const navigate = useNavigate();
  const { t } = useI18n();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('grooming.field.date')}</TableHead>
          <TableHead>{t('grooming.field.type')}</TableHead>
          <TableHead>{t('grooming.field.price')}</TableHead>
          <TableHead className="text-right">{t('grooming.table.actions')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading
          ? Array.from({ length: 5 }, (_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={4}>
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              </TableRow>
            ))
          : services.map((service) => (
              <TableRow key={service.id}>
                <TableCell className="whitespace-nowrap">{formatDate(service.date)}</TableCell>
                <TableCell className="max-w-64 truncate font-medium">{service.type}</TableCell>
                <TableCell className="whitespace-nowrap">{formatPrice(service.price)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t('grooming.table.viewAria', { id: service.id })}
                      onClick={() => navigate(`/grooming/${service.id}/pets/${service.pet_id}`)}
                    >
                      <Eye />
                    </Button>
                    <DeleteGroomingDialog service={service} onDelete={onDelete} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}
