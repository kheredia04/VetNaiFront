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
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { SlotForm } from '../components/SlotForm';
import { useDeleteSlot, useSlot, useUpdateSlot } from '../hooks/useSlots';
import { slotSchema, type SlotFormValues } from '../schemas/slot.schema';
import type { Slot } from '../types/slot.types';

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
  const isAvailable = slot.status === 'available';

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {specialtyName} — {formatDate(slot.date)}
        </CardTitle>
        <CardDescription>Slot #{slot.id}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label="Max appointments" value={String(slot.max_appointments)} />
          <DetailRow label="Booked" value={String(slot.booked_count)} />
          <DetailRow label="Available" value={String(slot.available)} />
          <DetailRow label="Created" value={formatDateTime(slot.created_at)} />
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Status
            </dt>
            <dd>
              <Badge variant={isAvailable ? 'success' : 'warning'}>
                {isAvailable ? 'Available' : 'Full'}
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
      `Specialty #${slot.clinic_specialty_id}`)
    : '';

  const handleUpdate = async (values: SlotFormValues) => {
    const parsed = slotSchema.safeParse(values);
    if (!parsed.success) {
      toast.error('Invalid slot data');
      return;
    }

    try {
      await updateSlot.mutateAsync({ id: slotId, payload: parsed.data });
      toast.success('Slot updated');
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  const handleDelete = () => {
    deleteSlot.mutate(slotId, {
      onSuccess: () => {
        toast.success('Slot deleted');
        navigate('/slots');
      },
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message="Invalid slot id." />
        <Button variant="outline" onClick={() => navigate('/slots')}>
          <ArrowLeft />
          Back to slots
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
        title="Slot not found"
        description="This slot may have been removed."
      />
    );
  } else {
    content = (
      <>
        <SlotInfoCard slot={slot} specialtyName={specialtyName} />
        <Card>
          <CardHeader>
            <CardTitle>Edit slot</CardTitle>
            <CardDescription>Update the specialty, date or capacity.</CardDescription>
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
                Delete slot
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete slot</DialogTitle>
                <DialogDescription>
                  This will permanently remove this capacity slot. Slots that already have
                  bookings cannot be deleted.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteSlot.isPending}
                  onClick={() => {
                    setDeleteOpen(false);
                    handleDelete();
                  }}
                >
                  Delete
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
      <PageHeader title="Slot details" description="Daily appointment capacity">
        <Button variant="outline" onClick={() => navigate('/slots')}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
