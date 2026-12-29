import { Briefcase, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { useI18n } from '@/i18n';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { OwnerTable } from '../components/OwnerTable';
import { useDeleteOwner, useOwners } from '../hooks/useOwners';
import '../i18n';

/** Clinic owner list (the /owner endpoint is not paginated). */
export function OwnersPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { data: owners, isPending, error, refetch } = useOwners();
  const deleteOwner = useDeleteOwner();

  const handleDelete = (id: number) => {
    deleteOwner.mutate(id, {
      onSuccess: () => toast.success(t('owners.toast.deleted')),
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
        title={t('owners.empty.title')}
        description={t('owners.empty.description')}
      >
        <Button onClick={() => navigate('/owners/new')}>
          <Plus />
          {t('owners.new')}
        </Button>
      </EmptyState>
    );
  } else {
    content = <OwnerTable owners={owners} onDelete={handleDelete} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('owners.title')} description={t('owners.description')}>
        <Button onClick={() => navigate('/owners/new')}>
          <Plus />
          {t('owners.new')}
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
