import { ArrowLeft, Syringe } from 'lucide-react';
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
import { useAuthStore } from '@/features/auth/store/authStore';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { VaccinationForm } from '../components/VaccinationForm';
import {
  useDeleteVaccination,
  useUpdateVaccination,
  useVaccination,
} from '../hooks/useVaccinations';
import '../i18n';
import {
  vaccinationSchema,
  type VaccinationFormInputValues,
} from '../schemas/vaccination.schema';
import type { Vaccination } from '../types/vaccination.types';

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

function VaccinationInfoCard({ vaccination }: { vaccination: Vaccination }) {
  const { t } = useI18n();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{vaccination.vaccine_name}</CardTitle>
        <CardDescription>
          {t('vaccinations.detail.info.description', { id: vaccination.id })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label={t('vaccinations.field.petId')} value={`#${vaccination.pet_id}`} />
          <DetailRow label={t('vaccinations.field.clinicId')} value={`#${vaccination.clinic_id}`} />
          <DetailRow
            label={t('vaccinations.field.dateAdministered')}
            value={formatDate(vaccination.date_administered)}
          />
          <DetailRow
            label={t('vaccinations.field.nextDueDate')}
            value={formatDate(vaccination.next_due_date)}
          />
          <DetailRow
            label={t('vaccinations.field.created')}
            value={formatDateTime(vaccination.created_at)}
          />
        </dl>
      </CardContent>
    </Card>
  );
}

function VaccinationDetailSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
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

/** Single vaccination with the edit form and delete action. */
export function VaccinationDetailPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { id: idParam } = useParams();
  const vaccinationId = Number(idParam);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const clinic = useAuthStore((state) => state.clinic);
  const { data: vaccination, isPending, error, refetch } = useVaccination(vaccinationId);
  const updateVaccination = useUpdateVaccination();
  const deleteVaccination = useDeleteVaccination();

  const invalidId = !idParam || !Number.isInteger(vaccinationId) || vaccinationId <= 0;

  const handleUpdate = async (values: VaccinationFormInputValues) => {
    if (!clinic) {
      toast.error(t('vaccinations.toast.noClinic'));
      return;
    }

    // PUT reuses VaccinationRequest, so clinic_id is required on update.
    const parsed = vaccinationSchema.safeParse({ clinic_id: clinic.id, ...values });
    if (!parsed.success) {
      toast.error(t('vaccinations.toast.invalid'));
      return;
    }

    try {
      await updateVaccination.mutateAsync({ id: vaccinationId, payload: parsed.data });
      toast.success(t('vaccinations.toast.updated'));
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  const handleDelete = () => {
    deleteVaccination.mutate(vaccinationId, {
      onSuccess: () => {
        toast.success(t('vaccinations.toast.deleted'));
        navigate(`/vaccinations?petId=${vaccination?.pet_id ?? ''}`);
      },
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message={t('vaccinations.detail.invalidId')} />
        <Button variant="outline" onClick={() => navigate('/vaccinations')}>
          <ArrowLeft />
          {t('vaccinations.detail.backToList')}
        </Button>
      </div>
    );
  } else if (isPending) {
    content = <VaccinationDetailSkeleton />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (!vaccination) {
    content = (
      <EmptyState
        icon={Syringe}
        mascot="cat-sleeping"
        title={t('vaccinations.detail.notFound.title')}
        description={t('vaccinations.detail.notFound.description')}
      />
    );
  } else {
    content = (
      <>
        <VaccinationInfoCard vaccination={vaccination} />
        <Card>
          <CardHeader>
            <CardTitle>{t('vaccinations.detail.edit.title')}</CardTitle>
            <CardDescription>{t('vaccinations.detail.edit.description')}</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <VaccinationForm
              mode="edit"
              defaultValues={vaccination}
              pending={updateVaccination.isPending}
              onSubmit={handleUpdate}
            />
          </CardContent>
        </Card>
        <div>
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="text-destructive">
                {t('vaccinations.detail.delete.button')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('vaccinations.detail.delete.title')}</DialogTitle>
                <DialogDescription>{t('vaccinations.detail.delete.description')}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  {t('vaccinations.common.cancel')}
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteVaccination.isPending}
                  onClick={() => {
                    setDeleteOpen(false);
                    handleDelete();
                  }}
                >
                  {t('vaccinations.common.delete')}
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
      <PageHeader
        title={t('vaccinations.detail.title')}
        description={t('vaccinations.detail.description')}
      >
        <Button variant="outline" onClick={() => navigate(`/vaccinations?petId=${vaccination?.pet_id ?? ''}`)}>
          <ArrowLeft />
          {t('vaccinations.common.back')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
