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
import type { GroomingService } from '../types/grooming.types';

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
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive"
          aria-label={`Delete grooming service ${service.id}`}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete grooming service</DialogTitle>
          <DialogDescription>
            This will permanently remove the grooming service #{service.id} of this pet.
            This action cannot be undone.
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
              onDelete?.(service.id, service.pet_id);
            }}
          >
            Delete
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

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Price</TableHead>
          <TableHead className="text-right">Actions</TableHead>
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
                      aria-label={`View grooming service ${service.id}`}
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
