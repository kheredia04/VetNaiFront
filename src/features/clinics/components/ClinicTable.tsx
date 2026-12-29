import { Eye, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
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
import type { Clinic } from '../types/clinic.types';
import '../i18n';

interface DeleteClinicDialogProps {
  clinic: Clinic;
  onDelete?: (id: number) => void;
}

function DeleteClinicDialog({ clinic, onDelete }: DeleteClinicDialogProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive"
          aria-label={t('clinics.table.deleteAria', { name: clinic.name })}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('clinics.table.deleteTitle')}</DialogTitle>
          <DialogDescription>
            {t('clinics.table.deleteDescription', {
              name: clinic.name,
              domain: clinic.domain,
            })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('clinics.table.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onDelete?.(clinic.id);
            }}
          >
            {t('clinics.table.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ClinicTableProps {
  clinics: Clinic[];
  loading?: boolean;
  onDelete?: (id: number) => void;
}

/** Clinic list table with domain, status badge and row actions. */
export function ClinicTable({ clinics, loading, onDelete }: ClinicTableProps) {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('clinics.field.name')}</TableHead>
          <TableHead>{t('clinics.field.domain')}</TableHead>
          <TableHead>{t('clinics.field.status')}</TableHead>
          <TableHead className="text-right">{t('clinics.table.actions')}</TableHead>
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
          : clinics.map((clinic) => (
              <TableRow key={clinic.id}>
                <TableCell className="font-medium">{clinic.name}</TableCell>
                <TableCell>{clinic.domain}</TableCell>
                <TableCell>
                  <Badge variant={clinic.status ? 'default' : 'secondary'}>
                    {clinic.status ? t('clinics.status.active') : t('clinics.status.inactive')}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t('clinics.table.viewAria', { name: clinic.name })}
                      onClick={() => navigate(`/clinics/${clinic.id}`)}
                    >
                      <Eye />
                    </Button>
                    <DeleteClinicDialog clinic={clinic} onDelete={onDelete} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}
