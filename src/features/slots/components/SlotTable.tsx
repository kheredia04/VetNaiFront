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
import type { Slot } from '../types/slot.types';

function formatDate(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : '—';
}

function DeleteSlotDialog({
  slot,
  onDelete,
}: {
  slot: Slot;
  onDelete?: (id: number) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive"
          aria-label={`Delete slot ${slot.id}`}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete slot</DialogTitle>
          <DialogDescription>
            This will permanently remove the capacity slot of {formatDate(slot.date)}.
            Slots with bookings cannot be deleted.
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
              onDelete?.(slot.id);
            }}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface SlotTableProps {
  slots: Slot[];
  specialtyNames: Map<number, string>;
  loading?: boolean;
  onDelete?: (id: number) => void;
}

/** Capacity slots of the clinic with row actions. */
export function SlotTable({ slots, specialtyNames, loading, onDelete }: SlotTableProps) {
  const navigate = useNavigate();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Specialty</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Max</TableHead>
          <TableHead>Booked</TableHead>
          <TableHead>Available</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading
          ? Array.from({ length: 5 }, (_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={7}>
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              </TableRow>
            ))
          : slots.map((slot) => {
              const isAvailable = slot.status === 'available';
              return (
                <TableRow key={slot.id}>
                  <TableCell className="max-w-56 truncate font-medium">
                    {specialtyNames.get(slot.clinic_specialty_id) ??
                      `Specialty #${slot.clinic_specialty_id}`}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{formatDate(slot.date)}</TableCell>
                  <TableCell>{slot.max_appointments}</TableCell>
                  <TableCell>{slot.booked_count}</TableCell>
                  <TableCell>{slot.available}</TableCell>
                  <TableCell>
                    <Badge variant={isAvailable ? 'success' : 'warning'}>
                      {isAvailable ? 'Available' : 'Full'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`View slot ${slot.id}`}
                        onClick={() => navigate(`/slots/${slot.id}`)}
                      >
                        <Eye />
                      </Button>
                      <DeleteSlotDialog slot={slot} onDelete={onDelete} />
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
      </TableBody>
    </Table>
  );
}
