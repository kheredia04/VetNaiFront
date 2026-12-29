import { ArrowLeft, Briefcase } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { OwnerForm } from '../components/OwnerForm';
import { useOwner, useUpdateOwner } from '../hooks/useOwners';
import type { OwnerFormValues } from '../schemas/owner.schema';
import type { Owner } from '../types/owner.types';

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
  return (
    <Card>
      <CardHeader>
        <CardTitle>{owner.name}</CardTitle>
        <CardDescription>Owner #{owner.id}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow label="Email" value={owner.email} />
          <DetailRow label="Phone" value={owner.phone || '—'} />
          <DetailRow label="Document id" value={owner.document_id ?? '—'} />
          <DetailRow label="Created" value={formatDate(owner.created_at)} />
          <DetailRow label="Updated" value={formatDate(owner.updated_at)} />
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
  const navigate = useNavigate();
  const { id: idParam } = useParams();
  const ownerId = Number(idParam);
  const { data: owner, isPending, error, refetch } = useOwner(ownerId);
  const updateOwner = useUpdateOwner();

  const invalidId = !idParam || !Number.isInteger(ownerId) || ownerId <= 0;

  const handleUpdate = async (values: OwnerFormValues) => {
    try {
      await updateOwner.mutateAsync({ id: ownerId, payload: values });
      toast.success('Owner updated');
    } catch (updateError) {
      toast.error(getApiError(updateError).message);
    }
  };

  let content: ReactNode;

  if (invalidId) {
    content = (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message="Invalid owner id." />
        <Button variant="outline" onClick={() => navigate('/owners')}>
          <ArrowLeft />
          Back to owners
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
        title="Owner not found"
        description="This owner may have been removed."
      />
    );
  } else {
    content = (
      <>
        <OwnerInfoCard owner={owner} />
        <Card>
          <CardHeader>
            <CardTitle>Edit owner</CardTitle>
            <CardDescription>Update the contact information.</CardDescription>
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
      <PageHeader title={owner?.name ?? 'Owner details'} description="Business owner information">
        <Button variant="outline" onClick={() => navigate('/owners')}>
          <ArrowLeft />
          Back
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
