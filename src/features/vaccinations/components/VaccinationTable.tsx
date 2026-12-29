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
import '../i18n';
import type { Vaccination } from '../types/vaccination.types';

/** "2026-01-15" -> "2026-01-15"; null/undefined -> "—". */
function formatDate(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : '—';
}

function DeleteVaccinationDialog({
  vaccination,
  onDelete,
}: {
  vaccination: Vaccination;
  onDelete?: (id: number) => void;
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
          aria-label={t('vaccinations.table.deleteAria', { id: vaccination.id })}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('vaccinations.table.delete.title')}</DialogTitle>
          <DialogDescription>
            {t('vaccinations.table.delete.description', { id: vaccination.id })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('vaccinations.common.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onDelete?.(vaccination.id);
            }}
          >
            {t('vaccinations.common.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface VaccinationTableProps {
  vaccinations: Vaccination[];
  loading?: boolean;
  onDelete?: (id: number) => void;
}

/** Vaccination entries of one pet with row actions. */
export function VaccinationTable({ vaccinations, loading, onDelete }: VaccinationTableProps) {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('vaccinations.table.dateAdministered')}</TableHead>
          <TableHead>{t('vaccinations.table.vaccine')}</TableHead>
          <TableHead>{t('vaccinations.table.nextDueDate')}</TableHead>
          <TableHead className="text-right">{t('vaccinations.table.actions')}</TableHead>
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
          : vaccinations.map((vaccination) => (
              <TableRow key={vaccination.id}>
                <TableCell className="whitespace-nowrap">
                  {formatDate(vaccination.date_administered)}
                </TableCell>
                <TableCell className="max-w-64 truncate font-medium">
                  {vaccination.vaccine_name}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {formatDate(vaccination.next_due_date)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t('vaccinations.table.viewAria', { id: vaccination.id })}
                      onClick={() => navigate(`/vaccinations/${vaccination.id}`)}
                    >
                      <Eye />
                    </Button>
                    <DeleteVaccinationDialog vaccination={vaccination} onDelete={onDelete} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}
