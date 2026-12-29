import { ArrowLeft, Scissors } from 'lucide-react';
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
import { formatDateTime } from '@/features/appointments/utils/format';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { GroomingForm } from '../components/GroomingForm';
import {
  useDeleteGroomingService,
  useGroomingService,
  useGroomingServicePet,
  useUpdateGroomingService,
} from '../hooks/useGrooming';
import { groomingSchema, type GroomingFormValues } from '../schemas/grooming.schema';
import type { GroomingService } from '../types/grooming.types';

function formatDate(value: string | null): string {
  return value ? value.slice(0, 10) : '—';
}

function formatPrice(value: string | number | null): string {
  if (value === null || value === '') {
    return '—';
  }
  const numeric = Number(value);
  return Number.isNaN(numeric) ? String(value) : numeric.toFixed(2);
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

function GroomingInfoCard({
  service,
  petName,
}: {
  service: GroomingService;
  petName?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{service.type}</CardTitle>
        <CardDescription>Grooming service #{service.id}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label="Pet" value={petName ?? `#${service.pet_id}`} />
          <DetailRow label="Date" value={formatDate(service.date)} />
          <DetailRow label="Price" value={formatPrice(service.price)} />
          <DetailRow label="Created" value={formatDateTime(service.created_at)} />
        </dl>
      </CardContent>
    </Card>
  );
}

function GroomingDetailSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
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

/** Single grooming service with the edit form and delete action. */
export function GroomingDetailPage() {
  const navigate = useNavigate();
  const { serviceId: serviceIdParam, petId: petIdParam } = useParams();
  const serviceId = Number(serviceIdParam);
  const petId = Number(petIdParam);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: service, isPending, error, refetch } = useGroomingService(serviceId, petId);
  const { data: pet } = useGroomingServicePet(serviceId);
  const updateService = useUpdateGroomingService();
  const deleteService = useDeleteGroomingService();

  const invalidId =
    !serviceIdParam ||
    !petIdParam ||
    !Number.isInteger(serviceId) ||
    serviceId <= 0 ||
    !Number.isInteger(petId) ||
    petId <= 0;

  const handleUpdate = async (values: GroomingFormValues) => {
    const parsed = groomingSchema.safeParse(values);
    if (!parsed.success) {
      toast.error('Invalid grooming data');
      return;
    }

    try {
      await updateService.mutateAsync({ serviceId, petId, payload: parsed.data });
      toast.success('Grooming service updated');
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  const handleDelete = () => {
    deleteService.mutate(
      { serviceId, petId },
      {
        onSuccess: () => {
          toast.success('Grooming service deleted');
          navigate(`/grooming?petId=${petId}`);
        },
        onError: (deleteError) => toast.error(getApiError(deleteError).message),
      },
    );
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message="Invalid grooming service id." />
        <Button variant="outline" onClick={() => navigate('/grooming')}>
          <ArrowLeft />
          Back to grooming
        </Button>
      </div>
    );
  } else if (isPending) {
    content = <GroomingDetailSkeleton />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (!service) {
    content = (
      <EmptyState
        icon={Scissors}
        mascot="pashu-thinking"
        title="Grooming service not found"
        description="This grooming service may have been removed."
      />
    );
  } else {
    content = (
      <>
        <GroomingInfoCard service={service} petName={pet?.name} />
        <Card>
          <CardHeader>
            <CardTitle>Edit grooming service</CardTitle>
            <CardDescription>Update the type, date or price.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <GroomingForm
              mode="edit"
              defaultValues={service}
              pending={updateService.isPending}
              onSubmit={handleUpdate}
            />
          </CardContent>
        </Card>
        <div>
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="text-destructive">
                Delete service
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete grooming service</DialogTitle>
                <DialogDescription>
                  This will permanently remove this grooming service of the pet. This
                  action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteService.isPending}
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
      <PageHeader title="Grooming service details" description="Grooming service record">
        <Button variant="outline" onClick={() => navigate(`/grooming?petId=${petId}`)}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
