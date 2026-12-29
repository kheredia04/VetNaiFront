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
import { formatDateTime } from '@/features/appointments/utils/format';
import { useI18n } from '@/i18n';
import '../i18n';
import type { MedicalRecord } from '../types/medical-record.types';

function DeleteRecordDialog({ record, onDelete }: { record: MedicalRecord; onDelete?: (id: number) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive"
          aria-label={t('medicalRecords.table.deleteAria', { id: record.id })}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('medicalRecords.table.delete.title')}</DialogTitle>
          <DialogDescription>
            {t('medicalRecords.table.delete.description', { id: record.id })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('medicalRecords.common.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onDelete?.(record.id);
            }}
          >
            {t('medicalRecords.common.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface MedicalRecordTableProps {
  records: MedicalRecord[];
  loading?: boolean;
  onDelete?: (id: number) => void;
}

/** Clinical history entries of one pet with row actions. */
export function MedicalRecordTable({ records, loading, onDelete }: MedicalRecordTableProps) {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('medicalRecords.table.date')}</TableHead>
          <TableHead>{t('medicalRecords.table.diagnosis')}</TableHead>
          <TableHead>{t('medicalRecords.table.treatment')}</TableHead>
          <TableHead>{t('medicalRecords.table.notes')}</TableHead>
          <TableHead className="text-right">{t('medicalRecords.table.actions')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading
          ? Array.from({ length: 5 }, (_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={5}>
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              </TableRow>
            ))
          : records.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="whitespace-nowrap">
                  {formatDateTime(record.created_at)}
                </TableCell>
                <TableCell className="max-w-48 truncate">{record.diagnosis ?? '—'}</TableCell>
                <TableCell className="max-w-48 truncate">{record.treatment ?? '—'}</TableCell>
                <TableCell className="max-w-48 truncate">{record.notes ?? '—'}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t('medicalRecords.table.viewAria', { id: record.id })}
                      onClick={() => navigate(`/medical-records/${record.id}`)}
                    >
                      <Eye />
                    </Button>
                    <DeleteRecordDialog record={record} onDelete={onDelete} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}
