import { ArrowLeft, Building2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { ClinicForm } from '../components/ClinicForm';
import { useClinic, useUpdateClinic } from '../hooks/useClinics';
import type { Clinic } from '../types/clinic.types';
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

function ClinicInfoCard({ clinic }: { clinic: Clinic }) {
  const { t } = useI18n();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{clinic.name}</CardTitle>
        <CardDescription>{t('clinics.detail.clinicNumber', { id: clinic.id })}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label={t('clinics.field.domain')} value={clinic.domain} />
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t('clinics.field.status')}
            </dt>
            <dd>
              <Badge variant={clinic.status ? 'default' : 'secondary'}>
                {clinic.status ? t('clinics.status.active') : t('clinics.status.inactive')}
              </Badge>
            </dd>
          </div>
          <DetailRow label={t('clinics.field.description')} value={clinic.description} />
          <DetailRow label={t('clinics.field.url')} value={clinic.url ?? '—'} />
          <DetailRow label={t('clinics.field.ownerId')} value={String(clinic.owner_id)} />
          <DetailRow
            label={t('clinics.field.specialtySlots')}
            value={clinic.use_specialty_slots ? t('clinics.yes') : t('clinics.no')}
          />
          <DetailRow label={t('clinics.field.created')} value={formatDate(clinic.created_at)} />
          <DetailRow label={t('clinics.field.updated')} value={formatDate(clinic.updated_at)} />
        </dl>
      </CardContent>
    </Card>
  );
}

function ClinicDetailSkeleton() {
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

/** Single clinic profile with info and the edit form. */
export function ClinicDetailPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { id: idParam } = useParams();
  const clinicId = Number(idParam);
  const { data: clinic, isPending, error, refetch } = useClinic(clinicId);
  const updateClinic = useUpdateClinic();

  const invalidId = !idParam || !Number.isInteger(clinicId) || clinicId <= 0;

  const handleUpdate = async (values: { name: string; description: string; domain: string }) => {
    try {
      await updateClinic.mutateAsync({ id: clinicId, payload: values });
      toast.success(t('clinics.toast.updated'));
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message={t('clinics.detail.invalidId')} />
        <Button variant="outline" onClick={() => navigate('/clinics')}>
          <ArrowLeft />
          {t('clinics.detail.backToClinics')}
        </Button>
      </div>
    );
  } else if (isPending) {
    content = <ClinicDetailSkeleton />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (!clinic) {
    content = (
      <EmptyState
        icon={Building2}
        mascot="pashu-thinking"
        title={t('clinics.detail.notFoundTitle')}
        description={t('clinics.detail.notFoundDescription')}
      />
    );
  } else {
    content = (
      <>
        <ClinicInfoCard clinic={clinic} />
        <Card>
          <CardHeader>
            <CardTitle>{t('clinics.detail.editTitle')}</CardTitle>
            <CardDescription>{t('clinics.detail.editDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <ClinicForm
              mode="edit"
              defaultValues={clinic}
              pending={updateClinic.isPending}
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
        title={clinic?.name ?? t('clinics.detail.title')}
        description={t('clinics.detail.description')}
      >
        <Button variant="outline" onClick={() => navigate('/clinics')}>
          <ArrowLeft />
          {t('clinics.back')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
