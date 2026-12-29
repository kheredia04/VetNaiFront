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
import type { PetOwner } from '../types/client.types';
import '../i18n';

interface DeleteClientDialogProps {
  client: PetOwner;
  onDelete?: (id: number) => void;
}

function DeleteClientDialog({ client, onDelete }: DeleteClientDialogProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive"
          aria-label={t('clients.table.deleteAria', { name: client.name })}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('clients.table.deleteTitle')}</DialogTitle>
          <DialogDescription>
            {t('clients.table.deleteDescription', { name: client.name })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('clients.table.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onDelete?.(client.id);
            }}
          >
            {t('clients.table.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ClientTableProps {
  clients: PetOwner[];
  loading?: boolean;
  onDelete?: (id: number) => void;
}

/** Client (pet owner) list table with row actions. */
export function ClientTable({ clients, loading, onDelete }: ClientTableProps) {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('clients.field.name')}</TableHead>
          <TableHead>{t('clients.field.email')}</TableHead>
          <TableHead>{t('clients.field.phone')}</TableHead>
          <TableHead className="text-right">{t('clients.table.actions')}</TableHead>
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
          : clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell className="font-medium">{client.name}</TableCell>
                <TableCell>{client.email ?? '—'}</TableCell>
                <TableCell>{client.phone ?? '—'}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t('clients.table.viewAria', { name: client.name })}
                      onClick={() => navigate(`/clients/${client.id}`)}
                    >
                      <Eye />
                    </Button>
                    <DeleteClientDialog client={client} onDelete={onDelete} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}