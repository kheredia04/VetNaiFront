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
import type { Schedule } from '../types/schedule.types';
import '../i18n';

/** "09:00:00" or "09:00" -> "09:00"; missing -> "—". */
function formatTime(value: string | null | undefined): string {
  return value ? value.slice(0, 5) : '—';
}

function weekdayLabel(weekday: number, t: ReturnType<typeof useI18n>['t']): string {
  return weekday >= 0 && weekday <= 6
    ? t(`schedules.weekday.${weekday}`)
    : t('schedules.weekday.fallback', { day: weekday });
}

function DeleteScheduleDialog({
  schedule,
  onDelete,
}: {
  schedule: Schedule;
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
          aria-label={t('schedules.table.deleteAria', { id: schedule.id })}
        >
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('schedules.delete.title')}</DialogTitle>
          <DialogDescription>{t('schedules.delete.description')}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('schedules.delete.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setOpen(false);
              onDelete?.(schedule.id);
            }}
          >
            {t('schedules.delete.confirm')}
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
  const { t } = useI18n();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('schedules.field.specialty')}</TableHead>
          <TableHead>{t('schedules.field.weekday')}</TableHead>
          <TableHead>{t('schedules.field.start')}</TableHead>
          <TableHead>{t('schedules.field.end')}</TableHead>
          <TableHead>{t('schedules.field.status')}</TableHead>
          <TableHead className="text-right">{t('schedules.table.actions')}</TableHead>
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
                    t('schedules.specialtyFallback', { id: schedule.clinic_specialty_id })}
                </TableCell>
                <TableCell>{weekdayLabel(schedule.weekday, t)}</TableCell>
                <TableCell className="whitespace-nowrap">{formatTime(schedule.start_time)}</TableCell>
                <TableCell className="whitespace-nowrap">{formatTime(schedule.end_time)}</TableCell>
                <TableCell>
                  <Badge variant={schedule.enabled ? 'success' : 'secondary'}>
                    {schedule.enabled
                      ? t('schedules.status.enabled')
                      : t('schedules.status.disabled')}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t('schedules.table.viewAria', { id: schedule.id })}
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
