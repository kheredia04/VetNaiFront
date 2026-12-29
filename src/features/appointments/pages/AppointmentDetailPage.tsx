import { ArrowLeft, CalendarDays, Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { AppointmentForm } from '../components/AppointmentForm';
import { AppointmentStatusBadge } from '../components/AppointmentStatusBadge';
import '../i18n';
import {
  useAppointment,
  useCancelAppointment,
  useCompleteAppointment,
  useDeleteAppointment,
  useUpdateAppointment,
} from '../hooks/useAppointments';
import type { AppointmentFormValues } from '../schemas/appointment.schema';
import type { Appointment } from '../types/appointment.types';
import { formatDateTime } from '../utils/format';

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm">{value}</dd>
    </div>
  );
}

function AppointmentInfoCard({ appointment }: { appointment: Appointment }) {
  const { t } = useI18n();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('appointments.detail.title', { id: appointment.id })}</CardTitle>
        <CardDescription>{t('appointments.detail.subtitle')}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow
            label={t('appointments.detail.pet')}
            value={appointment.pet?.name ?? `#${appointment.pet_id}`}
          />
          <DetailRow
            label={t('appointments.detail.owner')}
            value={appointment.owner?.name ?? `#${appointment.pet_owner_id}`}
          />
          <DetailRow
            label={t('appointments.detail.specialty')}
            value={
              appointment.clinic_specialty?.specialty?.name ??
              `#${appointment.clinic_specialty_id}`
            }
          />
          <DetailRow label={t('appointments.detail.date')} value={formatDateTime(appointment.date)} />
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t('appointments.detail.status')}
            </dt>
            <dd>
              <AppointmentStatusBadge status={appointment.status} />
            </dd>
          </div>
          <DetailRow label={t('appointments.detail.notes')} value={appointment.notes ?? '—'} />
          <DetailRow
            label={t('appointments.detail.created')}
            value={formatDateTime(appointment.created_at)}
          />
          <DetailRow
            label={t('appointments.detail.updated')}
            value={formatDateTime(appointment.updated_at)}
          />
        </dl>
      </CardContent>
    </Card>
  );
}

function AppointmentDetailSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-24" />
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

interface ConfirmDialogProps {
  triggerLabel: string;
  triggerAriaLabel: string;
  title: string;
  description: string;
  actionLabel: string;
  pending?: boolean;
  onConfirm: () => void;
}

function ConfirmDialog({
  triggerLabel,
  triggerAriaLabel,
  title,
  description,
  actionLabel,
  pending,
  onConfirm,
}: ConfirmDialogProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" aria-label={triggerAriaLabel}>
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('appointments.dialog.keepIt')}
          </Button>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() => {
              setOpen(false);
              onConfirm();
            }}
          >
            {actionLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Single appointment with cancel/complete actions and the edit form. */
export function AppointmentDetailPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { id: idParam } = useParams();
  const appointmentId = Number(idParam);
  const { data: appointment, isPending, error, refetch } = useAppointment(appointmentId);

  const updateAppointment = useUpdateAppointment();
  const cancelAppointment = useCancelAppointment();
  const completeAppointment = useCompleteAppointment();
  const deleteAppointment = useDeleteAppointment();

  const invalidId = !idParam || !Number.isInteger(appointmentId) || appointmentId <= 0;
  const isActive = appointment?.status === 'scheduled' || appointment?.status === 'waiting';

  const handleUpdate = async (values: AppointmentFormValues) => {
    try {
      await updateAppointment.mutateAsync({ id: appointmentId, payload: values });
      toast.success(t('appointments.toast.updated'));
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  const handleCancel = () => {
    cancelAppointment.mutate(appointmentId, {
      onSuccess: () => toast.success(t('appointments.toast.cancelled')),
      onError: (cancelError) => toast.error(getApiError(cancelError).message),
    });
  };

  const handleComplete = () => {
    completeAppointment.mutate(appointmentId, {
      onSuccess: () => toast.success(t('appointments.toast.completed')),
      onError: (completeError) => toast.error(getApiError(completeError).message),
    });
  };

  const handleDelete = () => {
    deleteAppointment.mutate(appointmentId, {
      onSuccess: () => {
        toast.success(t('appointments.toast.deleted'));
        navigate('/appointments');
      },
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message={t('appointments.detail.invalidId')} />
        <Button variant="outline" onClick={() => navigate('/appointments')}>
          <ArrowLeft />
          {t('appointments.detail.backToList')}
        </Button>
      </div>
    );
  } else if (isPending) {
    content = <AppointmentDetailSkeleton />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (!appointment) {
    content = (
      <EmptyState
        icon={CalendarDays}
        mascot="pashu-thinking"
        title={t('appointments.detail.notFoundTitle')}
        description={t('appointments.detail.notFoundDescription')}
      />
    );
  } else {
    content = (
      <>
        <div className="flex flex-wrap items-center gap-2">
          {isActive && (
            <>
              <ConfirmDialog
                triggerLabel={t('appointments.actions.cancel')}
                triggerAriaLabel={t('appointments.actions.cancelAria')}
                title={t('appointments.actions.cancel')}
                description={t('appointments.dialog.cancelDescription')}
                actionLabel={t('appointments.actions.cancel')}
                pending={cancelAppointment.isPending}
                onConfirm={handleCancel}
              />
              <Button
                size="sm"
                className="gap-2"
                disabled={completeAppointment.isPending}
                onClick={handleComplete}
              >
                <Check />
                {t('appointments.actions.complete')}
              </Button>
            </>
          )}
          <ConfirmDialog
            triggerLabel={t('appointments.actions.delete')}
            triggerAriaLabel={t('appointments.actions.deleteAria')}
            title={t('appointments.dialog.deleteTitle')}
            description={t('appointments.dialog.deleteDescription')}
            actionLabel={t('appointments.actions.delete')}
            pending={deleteAppointment.isPending}
            onConfirm={handleDelete}
          />
        </div>

        <AppointmentInfoCard appointment={appointment} />

        <Card>
          <CardHeader>
            <CardTitle>{t('appointments.detail.editTitle')}</CardTitle>
            <CardDescription>{t('appointments.detail.editDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <AppointmentForm
              mode="edit"
              defaultValues={appointment}
              currentPetName={appointment.pet?.name}
              pending={updateAppointment.isPending}
              onSubmit={handleUpdate}
            />
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={
          appointment
            ? t('appointments.detail.pageTitle', { id: `#${appointment.id}` })
            : t('appointments.detail.pageTitleNoId')
        }
        description={t('appointments.detail.pageDescription')}
      >
        <Button variant="outline" onClick={() => navigate('/appointments')}>
          <ArrowLeft />
          {t('appointments.back')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
