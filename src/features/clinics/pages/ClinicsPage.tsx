import { Building2, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { ClinicTable } from '../components/ClinicTable';
import { useClinics, useDeleteClinic } from '../hooks/useClinics';

/** Clinic list (the /clinics endpoint is not paginated). */
export function ClinicsPage() {
  const navigate = useNavigate();
  const { data: clinics, isPending, error, refetch } = useClinics();
  const deleteClinic = useDeleteClinic();

  const handleDelete = (id: number) => {
    deleteClinic.mutate(id, {
      onSuccess: () => toast.success('Clinic deleted'),
      onError: (deleteError) => toast.error(getApiError(deleteError).message),
    });
  };

  let content: ReactNode;

  if (isPending) {
    content = <ClinicTable clinics={[]} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (clinics.length === 0) {
    content = (
      <EmptyState
        icon={Building2}
        mascot="pashu-thinking"
        title="No clinics yet"
        description="Register the first clinic of the platform to start onboarding businesses."
      >
        <Button onClick={() => navigate('/clinics/new')}>
          <Plus />
          New clinic
        </Button>
      </EmptyState>
    );
  } else {
    content = <ClinicTable clinics={clinics} onDelete={handleDelete} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Clinics"
        description="Manage the clinics of the platform."
      >
        <Button onClick={() => navigate('/clinics/new')}>
          <Plus />
          New clinic
        </Button>
      </PageHeader>
      {content}
    </div>
  );
}
