import { ArrowLeft, Clock } from 'lucide-react';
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
import { SlotForm } from '../components/SlotForm';
import { useDeleteSlot, useSlot, useUpdateSlot } from '../hooks/useSlots';
import { slotSchema, type SlotFormValues } from '../schemas/slot.schema';
import type { Slot } from '../types/slot.types';
import '../i18n';

function formatDate(value: string | null): string {
  return value ? value.slice(0, 10) : '—';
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

function SlotInfoCard({
  slot,
  specialtyName,
}: {
  slot: Slot;
  specialtyName: string;
}) {
  const { t } = useI18n();
  const isAvailable = slot.status === 'available';

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {specialtyName} — {formatDate(slot.date)}
        </CardTitle>
        <CardDescription>{t('slots.detail.slotId', { id: slot.id })}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label={t('slots.field.maxAppointments')} value={String(slot.max_appointments)} />
          <DetailRow label={t('slots.field.booked')} value={String(slot.booked_count)} />
          <DetailRow label={t('slots.field.available')} value={String(slot.available)} />
          <DetailRow label={t('slots.field.created')} value={formatDateTime(slot.created_at)} />
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t('slots.field.status')}
            </dt>
            <dd>
              <Badge variant={isAvailable ? 'success' : 'warning'}>
                {isAvailable ? t('slots.status.available') : t('slots.status.full')}
              </Badge>
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

function SlotDetailSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-24" />
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

/** Single slot with the edit form and delete action. */
export function SlotDetailPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { id: idParam } = useParams();
  const slotId = Number(idParam);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: specialties } = useClinicSpecialties();
  const { data: slot, isPending, error, refetch } = useSlot(slotId);
  const updateSlot = useUpdateSlot();
  const deleteSlot = useDeleteSlot();

  const invalidId = !idParam || !Number.isInteger(slotId) || slotId <= 0;
  const specialtyName = slot
    ? (specialties?.find((specialty) => specialty.id === slot.clinic_specialty_id)?.name ??
      t('slots.specialtyFallback', { id: slot.clinic_specialty_id }))
    : '';

  const handleUpdate = async (values: SlotFormValues) => {
    const parsed = slotSchema.safeParse(values);
    if (!parsed.success) {
      toast.error(t('slots.toast.invalid'));
      return;
    }

    try {
      await updateSlot.mutateAsync({ id: slotId, payload: parsed.data });
      toast.success(t('slots.toast.updated'));
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  const handleDelete = () => {
    deleteSlot.mutate(slotId, {
      onSuccess: () => {
        toast.success(t('slots.toast.deleted'));
        navigate('/slots');
      },
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message={t('slots.detail.invalidId')} />
        <Button variant="outline" onClick={() => navigate('/slots')}>
          <ArrowLeft />
          {t('slots.detail.backToSlots')}
        </Button>
      </div>
    );
  } else if (isPending) {
    content = <SlotDetailSkeleton />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (!slot) {
    content = (
      <EmptyState
        icon={Clock}
        mascot="cat-sleeping"
        title={t('slots.detail.notFoundTitle')}
        description={t('slots.detail.notFoundDescription')}
      />
    );
  } else {
    content = (
      <>
        <SlotInfoCard slot={slot} specialtyName={specialtyName} />
        <Card>
          <CardHeader>
            <CardTitle>{t('slots.detail.editTitle')}</CardTitle>
            <CardDescription>{t('slots.detail.editDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <SlotForm
              mode="edit"
              defaultValues={slot}
              pending={updateSlot.isPending}
              onSubmit={handleUpdate}
            />
          </CardContent>
        </Card>
        <div>
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="text-destructive">
                {t('slots.delete.button')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('slots.delete.title')}</DialogTitle>
                <DialogDescription>{t('slots.delete.description')}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  {t('slots.delete.cancel')}
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteSlot.isPending}
                  onClick={() => {
                    setDeleteOpen(false);
                    handleDelete();
                  }}
                >
                  {t('slots.delete.confirm')}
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
      <PageHeader title={t('slots.detail.title')} description={t('slots.detail.description')}>
        <Button variant="outline" onClick={() => navigate('/slots')}>
          <ArrowLeft />
          {t('slots.back')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
