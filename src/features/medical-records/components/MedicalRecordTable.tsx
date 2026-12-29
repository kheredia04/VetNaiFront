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
import type { MedicalRecord } from '../types/medical-record.types';

function DeleteRecordDialog({ record, onDelete }: { record: MedicalRecord; onDelete?: (id: number) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive"
          aria-label={`Delete record ${record.id}`}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete medical record</DialogTitle>
          <DialogDescription>
            This will permanently remove the clinical record #{record.id} of this pet. This
            action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onDelete?.(record.id);
            }}
          >
            Delete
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
  const navigate = useNavigate();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Diagnosis</TableHead>
          <TableHead>Treatment</TableHead>
          <TableHead>Notes</TableHead>
          <TableHead className="text-right">Actions</TableHead>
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
                      aria-label={`View record ${record.id}`}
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
