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
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { GroomingForm } from '../components/GroomingForm';
import '../i18n';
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
  const { t } = useI18n();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{service.type}</CardTitle>
        <CardDescription>{t('grooming.detail.serviceId', { id: service.id })}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label={t('grooming.field.pet')} value={petName ?? `#${service.pet_id}`} />
          <DetailRow label={t('grooming.field.date')} value={formatDate(service.date)} />
          <DetailRow label={t('grooming.field.price')} value={formatPrice(service.price)} />
          <DetailRow label={t('grooming.field.created')} value={formatDateTime(service.created_at)} />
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
  const { t } = useI18n();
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
      toast.error(t('grooming.toast.invalid'));
      return;
    }

    try {
      await updateService.mutateAsync({ serviceId, petId, payload: parsed.data });
      toast.success(t('grooming.toast.updated'));
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  const handleDelete = () => {
    deleteService.mutate(
      { serviceId, petId },
      {
        onSuccess: () => {
          toast.success(t('grooming.toast.deleted'));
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
        <ErrorState message={t('grooming.detail.invalidId')} />
        <Button variant="outline" onClick={() => navigate('/grooming')}>
          <ArrowLeft />
          {t('grooming.detail.backToGrooming')}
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
        title={t('grooming.detail.notFoundTitle')}
        description={t('grooming.detail.notFoundDescription')}
      />
    );
  } else {
    content = (
      <>
        <GroomingInfoCard service={service} petName={pet?.name} />
        <Card>
          <CardHeader>
            <CardTitle>{t('grooming.detail.editTitle')}</CardTitle>
            <CardDescription>{t('grooming.detail.editDescription')}</CardDescription>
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
                {t('grooming.delete.button')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('grooming.delete.title')}</DialogTitle>
                <DialogDescription>{t('grooming.delete.description')}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  {t('grooming.delete.cancel')}
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteService.isPending}
                  onClick={() => {
                    setDeleteOpen(false);
                    handleDelete();
                  }}
                >
                  {t('grooming.delete.confirm')}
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
      <PageHeader title={t('grooming.detail.title')} description={t('grooming.detail.description')}>
        <Button variant="outline" onClick={() => navigate(`/grooming?petId=${petId}`)}>
          <ArrowLeft />
          {t('grooming.back')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
