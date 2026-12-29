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
import { WEEKDAY_LABELS } from '../schemas/schedule.schema';
import type { Schedule } from '../types/schedule.types';

/** "09:00:00" or "09:00" -> "09:00"; missing -> "—". */
function formatTime(value: string | null | undefined): string {
  return value ? value.slice(0, 5) : '—';
}

function weekdayLabel(weekday: number): string {
  return WEEKDAY_LABELS[weekday] ?? `Day ${weekday}`;
}

function DeleteScheduleDialog({
  schedule,
  onDelete,
}: {
  schedule: Schedule;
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
          aria-label={`Delete schedule ${schedule.id}`}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete schedule</DialogTitle>
          <DialogDescription>
            This will permanently remove this weekly schedule window. Existing appointments
            are not affected.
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
              onDelete?.(schedule.id);
            }}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ScheduleTableProps {
  schedules: Schedule[];
  specialtyNames: Map<number, string>;
  loading?: boolean;
  onDelete?: (id: number) => void;
}

/** Weekly schedule windows with row actions. */
export function ScheduleTable({
  schedules,
  specialtyNames,
  loading,
  onDelete,
}: ScheduleTableProps) {
  const navigate = useNavigate();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Specialty</TableHead>
          <TableHead>Weekday</TableHead>
          <TableHead>Start</TableHead>
          <TableHead>End</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading
          ? Array.from({ length: 5 }, (_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={6}>
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              </TableRow>
            ))
          : schedules.map((schedule) => (
              <TableRow key={schedule.id}>
                <TableCell className="max-w-56 truncate font-medium">
                  {specialtyNames.get(schedule.clinic_specialty_id) ??
                    `Specialty #${schedule.clinic_specialty_id}`}
                </TableCell>
                <TableCell>{weekdayLabel(schedule.weekday)}</TableCell>
                <TableCell className="whitespace-nowrap">{formatTime(schedule.start_time)}</TableCell>
                <TableCell className="whitespace-nowrap">{formatTime(schedule.end_time)}</TableCell>
                <TableCell>
                  <Badge variant={schedule.enabled ? 'success' : 'secondary'}>
                    {schedule.enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`View schedule ${schedule.id}`}
                      onClick={() => navigate(`/schedules/${schedule.id}`)}
                    >
                      <Eye />
                    </Button>
                    <DeleteScheduleDialog schedule={schedule} onDelete={onDelete} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}
