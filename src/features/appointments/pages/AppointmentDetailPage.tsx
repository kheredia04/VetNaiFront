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
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { AppointmentForm } from '../components/AppointmentForm';
import { AppointmentStatusBadge } from '../components/AppointmentStatusBadge';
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
  return (
    <Card>
      <CardHeader>
        <CardTitle>Appointment #{appointment.id}</CardTitle>
        <CardDescription>Scheduled visit</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label="Pet" value={appointment.pet?.name ?? `#${appointment.pet_id}`} />
          <DetailRow
            label="Owner"
            value={appointment.owner?.name ?? `#${appointment.pet_owner_id}`}
          />
          <DetailRow
            label="Specialty"
            value={
              appointment.clinic_specialty?.specialty?.name ??
              `#${appointment.clinic_specialty_id}`
            }
          />
          <DetailRow label="Date" value={formatDateTime(appointment.date)} />
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Status
            </dt>
            <dd>
              <AppointmentStatusBadge status={appointment.status} />
            </dd>
          </div>
          <DetailRow label="Notes" value={appointment.notes ?? '—'} />
          <DetailRow label="Created" value={formatDateTime(appointment.created_at)} />
          <DetailRow label="Updated" value={formatDateTime(appointment.updated_at)} />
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
            Keep it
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
      toast.success('Appointment updated');
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  const handleCancel = () => {
    cancelAppointment.mutate(appointmentId, {
      onSuccess: () => toast.success('Appointment cancelled'),
      onError: (cancelError) => toast.error(getApiError(cancelError).message),
    });
  };

  const handleComplete = () => {
    completeAppointment.mutate(appointmentId, {
      onSuccess: () => toast.success('Appointment completed'),
      onError: (completeError) => toast.error(getApiError(completeError).message),
    });
  };

  const handleDelete = () => {
    deleteAppointment.mutate(appointmentId, {
      onSuccess: () => {
        toast.success('Appointment deleted');
        navigate('/appointments');
      },
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message="Invalid appointment id." />
        <Button variant="outline" onClick={() => navigate('/appointments')}>
          <ArrowLeft />
          Back to appointments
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
        title="Appointment not found"
        description="This appointment may have been removed."
      />
    );
  } else {
    content = (
      <>
        <div className="flex flex-wrap items-center gap-2">
          {isActive && (
            <>
              <ConfirmDialog
                triggerLabel="Cancel appointment"
                triggerAriaLabel="Cancel this appointment"
                title="Cancel appointment"
                description="The reserved slot is released. This action frees capacity for other appointments."
                actionLabel="Cancel appointment"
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
                Complete
              </Button>
            </>
          )}
          <ConfirmDialog
            triggerLabel="Delete"
            triggerAriaLabel="Delete this appointment"
            title="Delete appointment"
            description="This permanently removes the appointment from the clinic."
            actionLabel="Delete"
            pending={deleteAppointment.isPending}
            onConfirm={handleDelete}
          />
        </div>

        <AppointmentInfoCard appointment={appointment} />

        <Card>
          <CardHeader>
            <CardTitle>Edit appointment</CardTitle>
            <CardDescription>
              Reschedule or update the visit. The date must be now or in the future.
            </CardDescription>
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
        title={`Appointment ${appointment ? `#${appointment.id}` : 'details'}`}
        description="Visit information"
      >
        <Button variant="outline" onClick={() => navigate('/appointments')}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
