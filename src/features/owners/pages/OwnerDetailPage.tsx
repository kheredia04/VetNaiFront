import { ArrowLeft, Briefcase } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { OwnerForm } from '../components/OwnerForm';
import { useOwner, useUpdateOwner } from '../hooks/useOwners';
import type { OwnerFormValues } from '../schemas/owner.schema';
import type { Owner } from '../types/owner.types';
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

function OwnerInfoCard({ owner }: { owner: Owner }) {
  const { t } = useI18n();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{owner.name}</CardTitle>
        <CardDescription>{t('owners.detail.ownerNumber', { id: owner.id })}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label={t('owners.field.email')} value={owner.email} />
          <DetailRow label={t('owners.field.phone')} value={owner.phone || '—'} />
          <DetailRow label={t('owners.field.documentId')} value={owner.document_id ?? '—'} />
          <DetailRow label={t('owners.field.created')} value={formatDate(owner.created_at)} />
          <DetailRow label={t('owners.field.updated')} value={formatDate(owner.updated_at)} />
        </dl>
      </CardContent>
    </Card>
  );
}

function OwnerDetailSkeleton() {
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

/** Single clinic owner profile with info and the edit form. */
export function OwnerDetailPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { id: idParam } = useParams();
  const ownerId = Number(idParam);
  const { data: owner, isPending, error, refetch } = useOwner(ownerId);
  const updateOwner = useUpdateOwner();

  const invalidId = !idParam || !Number.isInteger(ownerId) || ownerId <= 0;

  const handleUpdate = async (values: OwnerFormValues) => {
    try {
      await updateOwner.mutateAsync({ id: ownerId, payload: values });
      toast.success(t('owners.toast.updated'));
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message={t('owners.detail.invalidId')} />
        <Button variant="outline" onClick={() => navigate('/owners')}>
          <ArrowLeft />
          {t('owners.detail.backToOwners')}
        </Button>
      </div>
    );
  } else if (isPending) {
    content = <OwnerDetailSkeleton />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (!owner) {
    content = (
      <EmptyState
        icon={Briefcase}
        mascot="cat-sleeping"
        title={t('owners.detail.notFoundTitle')}
        description={t('owners.detail.notFoundDescription')}
      />
    );
  } else {
    content = (
      <>
        <OwnerInfoCard owner={owner} />
        <Card>
          <CardHeader>
            <CardTitle>{t('owners.detail.editTitle')}</CardTitle>
            <CardDescription>{t('owners.detail.editDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <OwnerForm
              mode="edit"
              defaultValues={owner}
              pending={updateOwner.isPending}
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
        title={owner?.name ?? t('owners.detail.title')}
        description={t('owners.detail.description')}
      >
        <Button variant="outline" onClick={() => navigate('/owners')}>
          <ArrowLeft />
          {t('owners.back')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
