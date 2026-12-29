import { ArrowLeft, CalendarClock } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { useClinicSpecialties } from '@/features/appointments/hooks/useAppointments';
import { formatDateTime } from '@/features/appointments/utils/format';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { ScheduleForm } from '../components/ScheduleForm';
import { useDeleteSchedule, useSchedule, useUpdateSchedule } from '../hooks/useSchedules';
import { scheduleSchema, type ScheduleFormValues } from '../schemas/schedule.schema';
import type { Schedule } from '../types/schedule.types';
import '../i18n';

function formatTime(value: string | null): string {
  return value ? value.slice(0, 5) : '—';
}

function weekdayLabel(weekday: number, t: ReturnType<typeof useI18n>['t']): string {
  return weekday >= 0 && weekday <= 6
    ? t(`schedules.weekday.${weekday}`)
    : t('schedules.weekday.fallback', { day: weekday });
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}

function ScheduleInfoCard({
  schedule,
  specialtyName,
}: {
  schedule: Schedule;
  specialtyName: string;
}) {
  const { t } = useI18n();

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {specialtyName} — {weekdayLabel(schedule.weekday, t)}
        </CardTitle>
        <CardDescription>{t('schedules.detail.scheduleId', { id: schedule.id })}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label={t('schedules.field.startTime')} value={formatTime(schedule.start_time)} />
          <DetailRow label={t('schedules.field.endTime')} value={formatTime(schedule.end_time)} />
          <DetailRow label={t('schedules.field.created')} value={formatDateTime(schedule.created_at)} />
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t('schedules.field.status')}
            </dt>
            <dd>
              <Badge variant={schedule.enabled ? 'success' : 'secondary'}>
                {schedule.enabled
                  ? t('schedules.status.enabled')
                  : t('schedules.status.disabled')}
              </Badge>
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

function ScheduleDetailSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-24" />
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

/** Single schedule with the edit form and delete action. */
export function ScheduleDetailPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { id: idParam } = useParams();
  const scheduleId = Number(idParam);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: specialties } = useClinicSpecialties();
  const { data: schedule, isPending, error, refetch } = useSchedule(scheduleId);
  const updateSchedule = useUpdateSchedule();
  const deleteSchedule = useDeleteSchedule();

  const invalidId = !idParam || !Number.isInteger(scheduleId) || scheduleId <= 0;
  const specialtyName = schedule
    ? (specialties?.find((specialty) => specialty.id === schedule.clinic_specialty_id)?.name ??
      t('schedules.specialtyFallback', { id: schedule.clinic_specialty_id }))
    : '';

  const handleUpdate = async (values: ScheduleFormValues) => {
    const parsed = scheduleSchema.safeParse(values);
    if (!parsed.success) {
      toast.error(t('schedules.toast.invalid'));
      return;
    }

    try {
      await updateSchedule.mutateAsync({ id: scheduleId, payload: parsed.data });
      toast.success(t('schedules.toast.updated'));
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  const handleDelete = () => {
    deleteSchedule.mutate(scheduleId, {
      onSuccess: () => {
        toast.success(t('schedules.toast.deleted'));
        navigate('/schedules');
      },
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message={t('schedules.detail.invalidId')} />
        <Button variant="outline" onClick={() => navigate('/schedules')}>
          <ArrowLeft />
          {t('schedules.detail.backToSchedules')}
        </Button>
      </div>
    );
  } else if (isPending) {
    content = <ScheduleDetailSkeleton />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (!schedule) {
    content = (
      <EmptyState
        icon={CalendarClock}
        mascot="pashu-thinking"
        title={t('schedules.detail.notFoundTitle')}
        description={t('schedules.detail.notFoundDescription')}
      />
    );
  } else {
    content = (
      <>
        <ScheduleInfoCard schedule={schedule} specialtyName={specialtyName} />
        <Card>
          <CardHeader>
            <CardTitle>{t('schedules.detail.editTitle')}</CardTitle>
            <CardDescription>{t('schedules.detail.editDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <ScheduleForm
              mode="edit"
              defaultValues={schedule}
              pending={updateSchedule.isPending}
              onSubmit={handleUpdate}
            />
          </CardContent>
        </Card>
        <div>
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="text-destructive">
                {t('schedules.delete.button')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('schedules.delete.title')}</DialogTitle>
                <DialogDescription>{t('schedules.delete.description')}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  {t('schedules.delete.cancel')}
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteSchedule.isPending}
                  onClick={() => {
                    setDeleteOpen(false);
                    handleDelete();
                  }}
                >
                  {t('schedules.delete.confirm')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('schedules.detail.title')} description={t('schedules.detail.description')}>
        <Button variant="outline" onClick={() => navigate('/schedules')}>
          <ArrowLeft />
          {t('schedules.back')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
