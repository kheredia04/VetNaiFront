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
import type { Owner } from '../types/owner.types';
import '../i18n';

interface DeleteOwnerDialogProps {
  owner: Owner;
  onDelete?: (id: number) => void;
}

function DeleteOwnerDialog({ owner, onDelete }: DeleteOwnerDialogProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive"
          aria-label={t('owners.table.deleteAria', { name: owner.name })}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('owners.table.deleteTitle')}</DialogTitle>
          <DialogDescription>
            {t('owners.table.deleteDescription', { name: owner.name, email: owner.email })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('owners.table.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onDelete?.(owner.id);
            }}
          >
            {t('owners.table.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface OwnerTableProps {
  owners: Owner[];
  loading?: boolean;
  onDelete?: (id: number) => void;
}

/** Clinic owner list table with contact columns and row actions. */
export function OwnerTable({ owners, loading, onDelete }: OwnerTableProps) {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('owners.field.name')}</TableHead>
          <TableHead>{t('owners.field.email')}</TableHead>
          <TableHead>{t('owners.field.phone')}</TableHead>
          <TableHead className="text-right">{t('owners.table.actions')}</TableHead>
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
          : owners.map((owner) => (
              <TableRow key={owner.id}>
                <TableCell className="font-medium">{owner.name}</TableCell>
                <TableCell>{owner.email}</TableCell>
                <TableCell>{owner.phone || '—'}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t('owners.table.viewAria', { name: owner.name })}
                      onClick={() => navigate(`/owners/${owner.id}`)}
                    >
                      <Eye />
                    </Button>
                    <DeleteOwnerDialog owner={owner} onDelete={onDelete} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}
