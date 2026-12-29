import { Briefcase, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { OwnerTable } from '../components/OwnerTable';
import { useDeleteOwner, useOwners } from '../hooks/useOwners';

/** Clinic owner list (the /owner endpoint is not paginated). */
export function OwnersPage() {
  const navigate = useNavigate();
  const { data: owners, isPending, error, refetch } = useOwners();
  const deleteOwner = useDeleteOwner();

  const handleDelete = (id: number) => {
    deleteOwner.mutate(id, {
      onSuccess: () => toast.success('Owner deleted'),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (isPending) {
    content = <OwnerTable owners={[]} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (owners.length === 0) {
    content = (
      <EmptyState
        icon={Briefcase}
        mascot="cat-happy"
        title="No owners yet"
        description="Register the first business owner to start creating clinics."
      >
        <Button onClick={() => navigate('/owners/new')}>
          <Plus />
          New owner
        </Button>
      </EmptyState>
    );
  } else {
    content = <OwnerTable owners={owners} onDelete={handleDelete} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Owners" description="Manage the business owners of the platform.">
        <Button onClick={() => navigate('/owners/new')}>
          <Plus />
          New owner
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
