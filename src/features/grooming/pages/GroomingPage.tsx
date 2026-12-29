import { ChevronLeft, ChevronRight, Plus, Scissors } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { PetSelect } from '@/components/shared/PetSelect';
import { getApiError } from '@/services/http/errors';
import { toast } from 'sonner';
import { GroomingTable } from '../components/GroomingTable';
import { useDeleteGroomingService, usePetGroomingServices } from '../hooks/useGrooming';

const SERVICES_PER_PAGE = 15;

/** Grooming services of one pet, selected in-page. */
export function GroomingPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);

  const petId = Number(searchParams.get('petId')) || 0;
  const { data, isPending, error, refetch } = usePetGroomingServices(petId, {
    page,
    perPage: SERVICES_PER_PAGE,
  });
  const deleteService = useDeleteGroomingService();

  const services = data?.data ?? [];
  const lastPage = Math.max(data?.last_page ?? 1, 1);

  const selectPet = (nextPetId: number) => {
    setPage(1);
    setSearchParams(nextPetId > 0 ? { petId: String(nextPetId) } : {}, { replace: true });
  };

  const handleDelete = (serviceId: number, servicePetId: number) => {
    deleteService.mutate(
      { serviceId, petId: servicePetId },
      {
        onSuccess: () => toast.success('Grooming service deleted'),
        onError: (deleteError) => toast.error(getApiError(deleteError).message),
      },
    );
  };

  let content: ReactNode;

  if (petId <= 0) {
    content = (
      <EmptyState
        icon={Scissors}
        mascot="pashu-thinking"
        title="Select a pet"
        description="Pick a pet to browse its grooming services."
      />
    );
  } else if (isPending) {
    content = <GroomingTable services={[]} loading />;
  } else if (error) {
    content = <ErrorState message={getApiError(error).message} onRetry={() => void refetch()} />;
  } else if (services.length === 0) {
    content = (
      <EmptyState
        icon={Scissors}
        mascot="pashu-sleeping"
        title="No grooming services for this pet"
        description="Register the first grooming service of this patient."
      >
        <Button onClick={() => navigate(`/grooming/new?petId=${petId}`)}>
          <Plus />
          New service
        </Button>
      </EmptyState>
    );
  } else {
    content = (
      <>
        <GroomingTable services={services} onDelete={handleDelete} />
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {lastPage}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= lastPage}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
              <ChevronRight />
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Grooming" description="Grooming services of your patients.">
        <Button
          disabled={petId <= 0}
          onClick={() => navigate(`/grooming/new?petId=${petId}`)}
        >
          <Plus />
          New service
        </Button>
      </PageHeader>
      <PetSelect value={petId} onChange={selectPet} />
      {content}
    </div>
  );
}
